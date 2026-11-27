
from app.services.text_chunker import chunk_text


def test_empty_text():
    assert chunk_text("") == []


def test_small_text():
    result = chunk_text("This is a simple document.")

    assert len(result) == 1
    assert "simple document" in result[0]


def test_large_text():
    text = " ".join(["word"] * 2000)

    result = chunk_text(text)

    assert len(result) == 4


def test_chunk_overlap():
    words = [f"word{i}" for i in range(1000)]
    text = " ".join(words)

    result = chunk_text(text)

    first_words = result[0].split()
    second_words = result[1].split()

    assert first_words[-150:] == second_words[:150]


def test_invalid_chunk_size():
    try:
        chunk_text("Hello world", chunk_size=0)
        assert False
    except ValueError:
        assert True
