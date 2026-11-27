
from pathlib import Path
from io import BytesIO

from docx import Document
from pypdf import PdfReader


SUPPORTED_EXTENSIONS = {".pdf", ".docx", ".txt"}


class DocumentProcessingError(Exception):
    """Raised when a document cannot be processed."""


def extract_text(file_bytes: bytes, filename: str) -> str:
    extension = Path(filename).suffix.lower()

    if extension not in SUPPORTED_EXTENSIONS:
        raise DocumentProcessingError(
            f"Unsupported file format: {extension}"
        )

    if not file_bytes:
        raise DocumentProcessingError("The uploaded file is empty.")

    try:
        if extension == ".pdf":
            reader = PdfReader(BytesIO(file_bytes))

            if reader.is_encrypted:
                raise DocumentProcessingError(
                    "Password-protected PDFs are not supported."
                )

            pages = [
                page.extract_text() or ""
                for page in reader.pages
            ]

            text = "\n".join(pages)

        elif extension == ".docx":
            document = Document(BytesIO(file_bytes))

            paragraphs = [
                paragraph.text
                for paragraph in document.paragraphs
                if paragraph.text.strip()
            ]

            text = "\n".join(paragraphs)

        else:
            text = file_bytes.decode("utf-8-sig")

    except DocumentProcessingError:
        raise

    except Exception as exc:
        raise DocumentProcessingError(
            f"Could not process document: {exc}"
        ) from exc

    text = text.strip()

    if not text:
        raise DocumentProcessingError(
            "No extractable text found in this document. "
            "Scanned PDFs require OCR."
        )

    return text
