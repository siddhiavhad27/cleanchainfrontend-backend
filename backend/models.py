from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime

# ---------------------------------------------------------------------------
# USERS
# ---------------------------------------------------------------------------

class UserCreate(BaseModel):
    name: str = Field(..., description="Name of the user or organization")
    email: EmailStr = Field(..., description="Email address")
    password: str = Field(..., description="Password for authentication")
    role: str = Field(..., description="'ngo', 'corporate', or 'admin'")
    verified: bool = Field(default=False, description="Whether an admin has verified the account")


class UserLogin(BaseModel):
    email: EmailStr
    password: str
    role: Optional[str] = None  # Expected role for login validation


class UserResponse(BaseModel):
    id: str = Field(alias="_id")
    name: str
    email: EmailStr
    role: str
    verified: bool

    class Config:
        populate_by_name = True


# ---------------------------------------------------------------------------
# CAMPAIGNS
# ---------------------------------------------------------------------------

class CampaignCreate(BaseModel):
    ngo_id: str
    ngo_name: str
    title: str
    location: str
    date: str
    volunteers: int
    waste_type: str
    description: str
    funding_goal: float = Field(..., description="Total funding goal in INR")


class CampaignResponse(BaseModel):
    campaign_id: str
    ngo_id: str
    ngo_name: str
    title: str
    location: str
    date: str
    volunteers: int
    waste_type: str
    description: str
    funding_goal: float
    created_at: datetime
    approved_by_admin: bool
    accepted_by_corporate: bool


# ---------------------------------------------------------------------------
# FUNDING (Escrow mapping)
# ---------------------------------------------------------------------------

class FundingLock(BaseModel):
    campaign_id: str
    corporate_id: str
    amount_inr: float = Field(..., description="Amount to lock in INR")


class FundingRelease(BaseModel):
    campaign_id: str


class FundingStatus(BaseModel):
    campaign_id: str
    corporate_id: Optional[str] = None
    locked_amount_inr: float = 0
    released_amount_inr: float = 0
    escrow_tx_hash: Optional[str] = None
    status: str = "Pending"   # Pending, Locked, Released


# ---------------------------------------------------------------------------
# IMPACT REPORTS
# ---------------------------------------------------------------------------

class ImpactReportCreate(BaseModel):
    campaign_id: str
    ngo_id: str
    before_image_url: Optional[str] = None
    after_image_url: Optional[str] = None
    analysis: Optional[str] = None
    before_objects: Optional[int] = None
    after_objects: Optional[int] = None
    cleanup_score: Optional[float] = None


class ImpactReportResponse(BaseModel):
    campaign_id: str
    ngo_id: str
    before_image_url: Optional[str] = None
    after_image_url: Optional[str] = None
    analysis: Optional[str] = None
    before_objects: Optional[int] = None
    after_objects: Optional[int] = None
    cleanup_score: Optional[float] = None
    submitted_at: datetime