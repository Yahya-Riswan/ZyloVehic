from fastapi import FastAPI, HTTPException, Depends, status
from pydantic import BaseModel, EmailStr
from typing import List, Optional
from sqlalchemy import create_engine, Column, Integer, String, Boolean, Text, MetaData, Table, inspect
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, Session
from passlib.context import CryptContext
import re


DATABASE_URL = "mysql+pymysql://root:YOUR_PASSWORD@gateway01.ap-southeast-1.prod.aws.tidbcloud.com:4000"

MASTER_DB_NAME = "zylo_master"

engine_master = create_engine(f"{DATABASE_URL}/{MASTER_DB_NAME}?charset=utf8mb4")
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine_master)
Base = declarative_base()

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

app = FastAPI()


class MasterUser(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    full_name = Column(String(255))
    phone = Column(String(50))
    
    company_name = Column(String(255))
    company_db_name = Column(String(255))
    role = Column(String(50), default="admin")
    
    slogan = Column(String(255))
    description = Column(Text)
    brand_colors = Column(String(255))
    business_type = Column(String(50))
    map_url = Column(Text)
    logo_url = Column(Text)

def init_master_db():
    root_engine = create_engine(f"{DATABASE_URL}/mysql")
    with root_engine.connect() as conn:
        conn.execute(f"CREATE DATABASE IF NOT EXISTS {MASTER_DB_NAME}")
    
    Base.metadata.create_all(bind=engine_master)

init_master_db()


class LoginSchema(BaseModel):
    email: EmailStr
    password: str

class RegisterSchema(BaseModel):
    fullName: str
    email: EmailStr
    phone: str
    companyName: str
    slogan: Optional[str] = None
    description: Optional[str] = None
    logoPreview: Optional[str] = None
    brandColors: List[str]
    businessType: str
    mapUrl: Optional[str] = None

class ResetSchema(BaseModel):
    email: EmailStr
    newPassword: str


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def sanitize_db_name(company_name: str) -> str:

    clean_name = re.sub(r'[^a-zA-Z0-9]', '_', company_name.lower())
    return f"zylo_tenant_{clean_name}"

def create_tenant_database(db_name: str, business_type: str):

    root_engine = create_engine(f"{DATABASE_URL}/mysql")
    with root_engine.connect() as conn:
        conn.execute(f"CREATE DATABASE IF NOT EXISTS {db_name}")

    tenant_engine = create_engine(f"{DATABASE_URL}/{db_name}")
    metadata = MetaData()

    columns = [
        Column('id', Integer, primary_key=True),
        Column('make', String(100)),
        Column('model', String(100)),
        Column('year', Integer),
        Column('price', Integer),
        Column('status', String(50), default="available"),
    ]

    if business_type.lower() in ['car', 'both']:
        car_cols = columns + [
            Column('transmission', String(50)),
            Column('fuel_type', String(50)),
            Column('km_driven', Integer)
        ]
        Table('inventory_cars', metadata, *car_cols)

    if business_type.lower() in ['bike', 'both']:
        bike_cols = columns + [
            Column('engine_cc', Integer),
            Column('brake_type', String(50)),
        ]
        Table('inventory_bikes', metadata, *bike_cols)

    metadata.create_all(tenant_engine)
    print(f"Created Database {db_name} with tables for {business_type}")


@app.post("/register")
def register_user(data: RegisterSchema, db: Session = Depends(get_db)):
    existing_user = db.query(MasterUser).filter(MasterUser.email == data.email).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")

    tenant_db_name = sanitize_db_name(data.companyName)

    default_password = pwd_context.hash("123456") 

    new_user = MasterUser(
        email=data.email,
        hashed_password=default_password,
        full_name=data.fullName,
        phone=data.phone,
        company_name=data.companyName,
        company_db_name=tenant_db_name,
        role="admin",
        slogan=data.slogan,
        description=data.description,
        brand_colors=",".join(data.brandColors),
        business_type=data.businessType,
        map_url=data.mapUrl,
        logo_url=data.logoPreview
    )
    
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    try:
        create_tenant_database(tenant_db_name, data.businessType)
    except Exception as e:
        print(f"DB Creation Error: {e}")
        
    return {"message": "Registration successful", "db_name": tenant_db_name}

@app.post("/login")
def login_user(data: LoginSchema, db: Session = Depends(get_db)):
    user = db.query(MasterUser).filter(MasterUser.email == data.email).first()
    
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    if not pwd_context.verify(data.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid password")

    return {
        "status": "success",
        "user": {
            "email": user.email,
            "name": user.full_name,
            "role": user.role,
            "company": user.company_name,
            "brandColors": user.brand_colors.split(","),
            "tenant_db": user.company_db_name
        }
    }

@app.post("/reset-password")
def reset_password(data: ResetSchema, db: Session = Depends(get_db)):
    user = db.query(MasterUser).filter(MasterUser.email == data.email).first()
    
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    user.hashed_password = pwd_context.hash(data.newPassword)
    db.commit()
    
    return {"status": "success", "message": "Password updated successfully"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)