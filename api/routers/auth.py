from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models.user import MasterUser
from schemas.auth import LoginSchema, RegisterSchema, ResetSchema
from utils import hash_password, verify_password, create_tenant_database, sanitize_db_name

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/register")
def register_user(data: RegisterSchema, db: Session = Depends(get_db)):
    if db.query(MasterUser).filter(MasterUser.email == data.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")

    tenant_db_name = sanitize_db_name(data.companyName)

    default_pass = hash_password(data.password) 

    new_user = MasterUser(
        email=data.email,
        hashed_password=default_pass,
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
        print(f"Error creating tenant DB: {e}")
        
    return {"message": "Registration successful", "company_db": tenant_db_name}

@router.post("/login")
def login_user(data: LoginSchema, db: Session = Depends(get_db)):
    user = db.query(MasterUser).filter(MasterUser.email == data.email).first()
    
    if not user or not verify_password(data.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    return {
        "status": "success",
        "user": {
            "email": user.email,
            "name": user.full_name,
            "role": user.role,
            "company": user.company_name,
            "tenant_db": user.company_db_name,
            "colors": user.brand_colors.split(",")
        }
    }

@router.post("/reset-password")
def reset_password(data: ResetSchema, db: Session = Depends(get_db)):
    user = db.query(MasterUser).filter(MasterUser.email == data.email).first()
    if not user:
        raise HTTPException(status_code=404, detail="You are not registered, please Register first")
    
    user.hashed_password = hash_password(data.newPassword)
    db.commit()
    
    return {"status": "success", "message": "Password updated"}