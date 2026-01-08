from sqlalchemy import Column, Integer, String, Text
from database import Base

class MasterUser(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    full_name = Column(String(255))
    phone = Column(String(50))
    
    # Company Details
    company_name = Column(String(255))
    company_db_name = Column(String(255)) # The tenant DB name
    role = Column(String(50), default="admin")
    
    # Branding Fields
    slogan = Column(String(255))
    description = Column(Text)
    brand_colors = Column(String(255))
    business_type = Column(String(50))
    map_url = Column(Text)
    logo_url = Column(Text)