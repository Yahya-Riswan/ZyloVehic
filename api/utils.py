from passlib.context import CryptContext
from sqlalchemy import create_engine, MetaData, Table, Column, Integer, String, text
import re
from config import DATABASE_URL
from database import ssl_args as SSL_ARGS

pwd_context = CryptContext(schemes=["argon2"], deprecated="auto")

def hash_password(password: str):
    return pwd_context.hash(password)

def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def sanitize_db_name(company_name: str) -> str:
    clean_name = re.sub(r'[^a-zA-Z0-9]', '_', company_name.lower())
    return clean_name

def create_tenant_database(db_name: str, business_type: str):
    root_db_url = f"{DATABASE_URL}/mysql"  
    
    root_engine = create_engine(
        root_db_url, 
        connect_args=SSL_ARGS
    )
    
    with root_engine.connect() as conn:
        conn.execute(text(f"CREATE DATABASE IF NOT EXISTS {db_name}"))

    tenant_engine = create_engine(
        f"{DATABASE_URL}/{db_name}", 
        connect_args=SSL_ARGS
    )
    metadata = MetaData()

    columns = [
        Column('id', Integer, primary_key=True),
        Column('make', String(100)),
        Column('model', String(100)),
        Column('year', Integer),
        Column('price', Integer),
        Column('status', String(50), default="available"),
        Column('image_url', String(255)),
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
    print(f"Created Tenant DB: {db_name}")