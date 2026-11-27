
from app.services.text_chunker import chunk_text
from app.services.embedding_service import generate_embeddings
from app.services.vector_store import store_chunks


def index_document(document_id: str, text: str) -> dict:
    """Split, embed and store a document in ChromaDB."""

    chunks = chunk_text(text)

    if not chunks:
        return {
            "document_id": document_id,
            "chunks_created": 0,
            "status": "skipped",
        }

    embeddings = generate_embeddings(chunks)

    stored_count = store_chunks(
        document_id=document_id,
        chunks=chunks,
        embeddings=embeddings,
    )

    return {
        "document_id": document_id,
        "chunks_created": len(chunks),
        "chunks_stored": stored_count,
        "status": "indexed",
    }
