from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import os
from config import DATABASE_URL, MASTER_DB_NAME

ssl_args = {
    "ssl": {
        "ca": "./key/isrgrootx1 (1).pem"
    }
}

engine_master = create_engine(
    f"{DATABASE_URL}/{MASTER_DB_NAME}",
    connect_args=ssl_args
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine_master)

Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()