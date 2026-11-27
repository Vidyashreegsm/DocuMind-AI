from app.api.search import router as search_router
from pathlib import Path
from uuid import uuid4
from fastapi.middleware.cors import CORSMiddleware

from fastapi import FastAPI, UploadFile, File, HTTPException

from app.api.documents import router as documents_router
from app.services.document_processor import (
    extract_text,
    DocumentProcessingError,
)
from app.services.document_indexer import index_document
from app.db.database import SessionLocal
from app.db.models import Document


app = FastAPI(
    title="DocuMind AI",
    description="AI-powered document intelligence platform",
    version="1.0.0",
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(documents_router)
app.include_router(search_router)

PROJECT_ROOT = Path(__file__).resolve().parent.parent
UPLOAD_DIR = PROJECT_ROOT / "storage" / "uploads"

UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

MAX_FILE_SIZE = 25 * 1024 * 1024
SUPPORTED_EXTENSIONS = {".pdf", ".docx", ".txt"}


@app.get("/")
def root():
    return {
        "message": "Welcome to DocuMind AI",
        "status": "running",
    }


@app.get("/health")
def health():
    return {"status": "healthy"}


@app.get("/api/v1/documents")
def list_documents():
    db = SessionLocal()

    try:
        documents = (
            db.query(Document)
            .order_by(Document.id.desc())
            .all()
        )

        return {
            "total": len(documents),
            "documents": [
                {
                    "document_id": document.document_id,
                    "filename": document.filename,
                    "word_count": document.word_count,
                    "indexing_status": document.indexing_status,
                    "created_at": document.created_at,
                }
                for document in documents
            ],
        }

    finally:
        db.close()


@app.get("/api/v1/documents/{document_id}")
def get_document(document_id: str):
    db = SessionLocal()

    try:
        document = (
            db.query(Document)
            .filter(Document.document_id == document_id)
            .first()
        )

        if document is None:
            raise HTTPException(
                status_code=404,
                detail="Document not found.",
            )

        return {
            "document_id": document.document_id,
            "filename": document.filename,
            "word_count": document.word_count,
            "character_count": len(document.extracted_text),
            "indexing_status": document.indexing_status,
            "extracted_text": document.extracted_text,
            "created_at": document.created_at,
        }

    finally:
        db.close()


@app.post("/api/v1/documents/upload")
async def upload_document(file: UploadFile = File(...)):

    filename = Path(file.filename or "").name
    extension = Path(filename).suffix.lower()

    if not filename or extension not in SUPPORTED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail="Only PDF, DOCX and TXT files are supported.",
        )

    content = await file.read()

    if not content:
        raise HTTPException(
            status_code=422,
            detail="Uploaded file is empty.",
        )

    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="File exceeds the 25 MB upload limit.",
        )

    saved_path = None
    db = SessionLocal()

    try:
        extracted_text = extract_text(content, filename)

        document_id = str(uuid4())

        stored_filename = f"{document_id}{extension}"
        saved_path = UPLOAD_DIR / stored_filename

        # Save original document
        saved_path.write_bytes(content)

        # Save document metadata in SQLite
        document = Document(
            document_id=document_id,
            filename=filename,
            file_path=str(saved_path),
            word_count=len(extracted_text.split()),
            extracted_text=extracted_text,
            indexing_status="pending",
        )

        db.add(document)
        db.commit()

        # Automatically index the document
        indexing_result = None

        try:
            indexing_result = index_document(
                document_id=document_id,
                text=extracted_text,
            )

            document.indexing_status = indexing_result["status"]
            db.commit()

        except Exception as indexing_error:
            # Keep the uploaded document even if indexing fails
            db.rollback()

            document = (
                db.query(Document)
                .filter(Document.document_id == document_id)
                .first()
            )

            if document:
                document.indexing_status = "failed"
                db.commit()

            print(f"Document indexing failed: {indexing_error}")

        return {
            "document_id": document_id,
            "filename": filename,
            "status": "processed",
            "storage_status": "saved",
            "indexing_status": document.indexing_status,
            "chunks_created": (
                indexing_result["chunks_created"]
                if indexing_result else 0
            ),
            "word_count": document.word_count,
            "character_count": len(extracted_text),
            "extracted_text": extracted_text,
        }

    except DocumentProcessingError as exc:
        db.rollback()
        if saved_path and saved_path.exists():
            saved_path.unlink()

        raise HTTPException(
            status_code=422,
            detail=str(exc),
        ) from exc

    except Exception as exc:
        db.rollback()

        if saved_path and saved_path.exists():
            saved_path.unlink()

        raise HTTPException(
            status_code=500,
            detail="Document could not be saved. Please try again.",
        ) from exc

    finally:
        db.close()
        await file.close()
