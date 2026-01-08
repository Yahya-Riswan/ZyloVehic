from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine_master, Base, ssl_args as SSL_ARGS
from sqlalchemy import create_engine, text
from config import MASTER_DB_NAME, DATABASE_URL
from routers import auth
import models.user

app = FastAPI(title="Zylovehic Backend")

origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def startup_db():
    root_db_url = f"{DATABASE_URL}/mysql"  

    root_engine = create_engine(
        root_db_url, 
        connect_args=SSL_ARGS
    )

    with root_engine.connect() as conn:
        conn.execute(text(f"CREATE DATABASE IF NOT EXISTS {MASTER_DB_NAME}"))
    
    Base.metadata.create_all(bind=engine_master)
    print("Master Database & Tables Initialized")

app.include_router(auth.router)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)