
from pathlib import Path

import chromadb

PROJECT_ROOT = Path(__file__).resolve().parent.parent.parent
CHROMA_DIR = PROJECT_ROOT / "storage" / "chroma_db"

CHROMA_DIR.mkdir(parents=True, exist_ok=True)

client = chromadb.PersistentClient(path=str(CHROMA_DIR))

collection = client.get_or_create_collection(
    name="documind_documents",
    metadata={"hnsw:space": "cosine"},
)


def store_chunks(
    document_id: str,
    chunks: list[str],
    embeddings: list[list[float]],
):
    if len(chunks) != len(embeddings):
        raise ValueError("Chunks and embeddings count must match.")

    if not chunks:
        return 0

    ids = [
        f"{document_id}_{index}"
        for index in range(len(chunks))
    ]

    metadatas = [
        {
            "document_id": document_id,
            "chunk_index": index,
        }
        for index in range(len(chunks))
    ]

    collection.upsert(
        ids=ids,
        documents=chunks,
        embeddings=embeddings,
        metadatas=metadatas,
    )

    return len(chunks)


def search_chunks(
    query_embedding: list[float],
    top_k: int = 5,
    document_id: str | None = None,
):
    if top_k < 1:
        raise ValueError("top_k must be at least 1.")

    if not query_embedding:
        raise ValueError("Query embedding cannot be empty.")

    filters = {"document_id": document_id} if document_id else None

    total_chunks = collection.count()

    if total_chunks == 0:
        return {
            "ids": [[]],
            "documents": [[]],
            "metadatas": [[]],
            "distances": [[]],
        }

    results = collection.query(
        query_embeddings=[query_embedding],
        n_results=min(top_k, total_chunks),
        where=filters,
        include=["documents", "metadatas", "distances"],
    )

    return results


def delete_document_chunks(document_id: str):
    collection.delete(
        where={"document_id": document_id}
    )
