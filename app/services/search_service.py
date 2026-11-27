
from app.services.embedding_service import generate_query_embedding
from app.services.vector_store import search_chunks


def semantic_search(
    query: str,
    top_k: int = 5,
    document_id: str | None = None,
) -> list[dict]:

    if not query or not query.strip():
        raise ValueError("Search query cannot be empty.")

    query_embedding = generate_query_embedding(query)

    results = search_chunks(
        query_embedding=query_embedding,
        top_k=top_k,
        document_id=document_id,
    )

    matches = []

    for index, document in enumerate(results["documents"][0]):
        metadata = results["metadatas"][0][index]
        distance = results["distances"][0][index]

        matches.append({
            "document_id": metadata["document_id"],
            "chunk_index": metadata["chunk_index"],
            "content": document,
            "similarity_score": round(1 - distance, 4),
        })

    return matches
