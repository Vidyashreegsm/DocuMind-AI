
from fastapi import APIRouter, HTTPException
from sqlalchemy.exc import SQLAlchemyError

from app.db.database import SessionLocal
from app.db.models import Document


router = APIRouter(
    prefix="/api/v1/documents",
    tags=["Documents"],
)


@router.get("/")
def list_documents():
    db = SessionLocal()

    try:
        documents = (
            db.query(Document)
            .order_by(Document.created_at.desc())
            .all()
        )

        return {
            "total": len(documents),
            "documents": [
                {
                    "document_id": document.document_id,
                    "filename": document.filename,
                    "word_count": document.word_count,
                    "created_at": (
                        document.created_at.isoformat()
                        if document.created_at
                        else None
                    ),
                }
                for document in documents
            ],
        }

    except SQLAlchemyError as exc:
        raise HTTPException(
            status_code=500,
            detail="Could not retrieve documents.",
        ) from exc

    finally:
        db.close()
