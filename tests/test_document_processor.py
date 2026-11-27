
from io import BytesIO

import pytest
from docx import Document

from app.services.document_processor import (
    extract_text,
    DocumentProcessingError,
)


def test_extract_txt():
    content = b"DocuMind AI document processing test."

    result = extract_text(content, "sample.txt")

    assert "document processing test" in result


def test_extract_docx():
    document = Document()
    document.add_paragraph("DocuMind AI DOCX test.")

    buffer = BytesIO()
    document.save(buffer)

    result = extract_text(buffer.getvalue(), "sample.docx")

    assert "DOCX test" in result


def test_empty_file():
    with pytest.raises(DocumentProcessingError):
        extract_text(b"", "empty.txt")


def test_unsupported_file():
    with pytest.raises(DocumentProcessingError):
        extract_text(b"sample", "sample.exe")


def test_empty_text_file():
    with pytest.raises(DocumentProcessingError):
        extract_text(b"   ", "empty.txt")
