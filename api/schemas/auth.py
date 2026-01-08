from pydantic import BaseModel, EmailStr
from typing import List, Optional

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
    password: str
    brandColors: List[str]
    businessType: str
    mapUrl: Optional[str] = None

class ResetSchema(BaseModel):
    email: EmailStr
    newPassword: str