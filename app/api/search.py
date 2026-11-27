
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.services.search_service import semantic_search

router = APIRouter(
    prefix="/api/v1/search",
    tags=["Semantic Search"],
)


class SearchRequest(BaseModel):
    query: str = Field(min_length=1, max_length=2000)
    top_k: int = Field(default=5, ge=1, le=20)
    document_id: str | None = None


@router.post("/")
def search_documents(request: SearchRequest):

    try:
        results = semantic_search(
            query=request.query,
            top_k=request.top_k,
            document_id=request.document_id,
        )

        return {
            "query": request.query,
            "total_results": len(results),
            "results": results,
        }

    except ValueError as exc:
        raise HTTPException(
            status_code=400,
            detail=str(exc),
        ) from exc

    except Exception as exc:
        print(f"Search error: {exc}")

        raise HTTPException(
            status_code=500,
            detail="Search failed. Please try again.",
        ) from exc
