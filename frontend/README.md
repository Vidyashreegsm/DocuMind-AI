@'
# DocuMind AI

**AI-Powered Document Intelligence and Semantic Search Platform**

DocuMind AI is a full-stack application that extracts text from documents, converts the content into vector embeddings, and enables users to retrieve relevant information using semantic search.

## Features

- **Document Upload:** Supports PDF, DOCX, and TXT files.
- **Text Extraction:** Extracts readable text from uploaded documents.
- **Document Storage:** Stores document metadata and extracted text using SQLite.
- **Text Chunking:** Splits extracted content into smaller overlapping chunks.
- **AI Embeddings:** Generates semantic embeddings using Sentence Transformers (`all-MiniLM-L6-v2`).
- **Vector Database:** Stores and retrieves document embeddings using ChromaDB.
- **Semantic Search:** Finds relevant document sections based on meaning rather than exact keyword matches.
- **REST API:** Backend APIs built with FastAPI.
- **Dashboard:** React-based frontend with backend health and document information.

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, Tailwind CSS |
| Backend | Python, FastAPI |
| Database | SQLite, SQLAlchemy |
| Embeddings | Sentence Transformers |
| Vector Database | ChromaDB |
| Document Processing | PyPDF, python-docx |
| API Testing | Swagger UI |

## Project Structure

```text
DocuMind-AI/
├── app/
│   ├── api/
│   ├── core/
│   ├── db/
│   ├── schemas/
│   └── services/
├── frontend/
│   ├── src/
│   └── public/
├── storage/
│   ├── uploads/
│   └── chroma_db/
├── tests/
├── main.py
├── pyproject.toml
├── uv.lock
└── README.md