from app.db.database import engine, Base
from app.db import models


def create_tables():
    Base.metadata.create_all(bind=engine)
    print("DocuMind AI database tables created successfully!")


if __name__ == "__main__":
    create_tables()