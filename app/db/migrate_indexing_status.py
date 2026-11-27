from sqlalchemy import inspect, text
from app.db.database import engine


def migrate():
    columns = [
        column["name"]
        for column in inspect(engine).get_columns("documents")
    ]

    if "indexing_status" in columns:
        print("Column already exists. No migration needed.")
        return

    with engine.begin() as connection:
        connection.execute(
            text(
                "ALTER TABLE documents "
                "ADD COLUMN indexing_status VARCHAR(20) "
                "NOT NULL DEFAULT 'pending'"
            )
        )

    print("Database migration successful!")


if __name__ == "__main__":
    migrate()