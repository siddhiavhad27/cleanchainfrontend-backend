from fastapi import FastAPI, HTTPException, Request, File, UploadFile
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
import shutil
import os
from fastapi.middleware.cors import CORSMiddleware
import logging
from typing import List
from datetime import datetime
from bson import ObjectId

from .database import users_collection, campaigns_collection, funding_collection, impact_reports_collection
from .models import UserCreate, UserLogin, UserResponse, CampaignCreate, CampaignResponse, FundingLock, FundingRelease, FundingStatus, ImpactReportCreate, ImpactReportResponse
from .database import check_db_connection

from .database import (
    users_collection,
    campaigns_collection,
    funding_collection,
    impact_reports_collection,
    check_db_connection
)

# Create FastAPI app FIRST
app = FastAPI(title="CleanChain Backend")
_BACKEND_DIR = os.path.dirname(os.path.abspath(__file__))  # cleanchain-ui/backend/

# Mount StaticFiles for YOLO results
VERIFICATION_DIR = os.path.join(_BACKEND_DIR, "..", "verification_results")
os.makedirs(VERIFICATION_DIR, exist_ok=True)
app.mount("/static_results", StaticFiles(directory=VERIFICATION_DIR), name="static_results")

@app.on_event("startup")
async def startup_event():
    await check_db_connection()


# Enable CORS for Streamlit
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled error on {request.url}: {exc}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal Server Error"}
    )

def format_id(doc):
    if doc and "_id" in doc:
        doc["_id"] = str(doc["_id"])
    return doc

# ---------------------------------------------------------------------------
# USERS
# ---------------------------------------------------------------------------

@app.post("/users/register", response_model=UserResponse)
async def register_user(user: UserCreate):
    existing_user = await users_collection.find_one({"email": user.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user_dict = user.dict()
    user_dict["created_at"] = datetime.now()
    user_dict["verified"] = False  # NGOs must be approved by admin
    result = await users_collection.insert_one(user_dict)
    user_dict["_id"] = result.inserted_id
    return format_id(user_dict)

@app.post("/users/login", response_model=UserResponse)
async def login_user(user: UserLogin):
    db_user = await users_collection.find_one({"email": user.email, "password": user.password})
    if not db_user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    # Strict role validation: selected login role must match registered role
    if user.role and db_user.get("role") != user.role:
        raise HTTPException(
            status_code=409,
            detail="Role mismatch. Please login using the role you registered with."
        )
    
    # Check verification for NGOs
    if db_user.get("role") == "ngo" and not db_user.get("verified"):
        raise HTTPException(status_code=403, detail="NGO account pending admin verification")
        
    return format_id(db_user)

@app.get("/users/pending_ngos", response_model=List[UserResponse])
async def get_pending_ngos():
    cursor = users_collection.find({"role": "ngo", "verified": False})
    ngos = await cursor.to_list(length=100)
    return [format_id(ngo) for ngo in ngos]

@app.get("/users/verified_ngos", response_model=List[UserResponse])
async def get_verified_ngos():
    cursor = users_collection.find({"role": "ngo", "verified": True})
    ngos = await cursor.to_list(length=100)
    return [format_id(ngo) for ngo in ngos]

@app.post("/users/verify/{user_id}")
async def verify_user(user_id: str, action: str):
    if action == "approve":
        result = await users_collection.update_one({"_id": ObjectId(user_id)}, {"$set": {"verified": True}})
        if result.modified_count == 0:
            raise HTTPException(status_code=404, detail="User not found")
        return {"status": "User verified"}
    elif action == "reject":
        await users_collection.delete_one({"_id": ObjectId(user_id)})
        return {"status": "User rejected"}

@app.post("/users/blockchain-register")
async def register_blockchain(payload: dict):
    user_id = payload.get("user_id")
    wallet = payload.get("wallet")
    ngo_name = payload.get("ngo_name")
    
    if not user_id or not wallet:
        raise HTTPException(status_code=400, detail="Missing user_id or wallet")
    
    await users_collection.update_one(
        {"_id": ObjectId(user_id)},
        {"$set": {"wallet_address": wallet, "blockchain_registered_at": datetime.now()}}
    )
    return {"status": "Blockchain registration successful", "wallet": wallet}
# ---------------------------------------------------------------------------

@app.post("/campaigns/create")
async def create_campaign(campaign: CampaignCreate):
    # Generate unique campaign ID
    count = await campaigns_collection.count_documents({})
    year = datetime.now().year
    campaign_id = f"CMP-{year}-{count + 1:03d}"
    
    campaign_dict = campaign.dict()
    campaign_dict["campaign_id"] = campaign_id
    campaign_dict["created_at"] = datetime.now()
    campaign_dict["approved_by_admin"] = False
    campaign_dict["accepted_by_corporate"] = False
    
    await campaigns_collection.insert_one(campaign_dict)
    
    # Initialize funding status
    funding_init = FundingStatus(campaign_id=campaign_id).dict()
    await funding_collection.insert_one(funding_init)
    
    return {"status": "Campaign proposal submitted", "campaign_id": campaign_id}

@app.get("/campaigns/ngo/{ngo_id}", response_model=List[CampaignResponse])
async def get_ngo_campaigns(ngo_id: str):
    cursor = campaigns_collection.find({"ngo_id": ngo_id})
    campaigns = await cursor.to_list(length=100)
    for c in campaigns: format_id(c)
    return campaigns

@app.get("/campaigns/approved", response_model=List[CampaignResponse])
async def get_approved_campaigns():
    cursor = campaigns_collection.find({"approved_by_admin": True})
    campaigns = await cursor.to_list(length=100)
    for c in campaigns: format_id(c)
    return campaigns
    
@app.get("/campaigns/pending", response_model=List[CampaignResponse])
async def get_pending_campaigns():
    cursor = campaigns_collection.find({"approved_by_admin": False})
    campaigns = await cursor.to_list(length=100)
    for c in campaigns: format_id(c)
    return campaigns

@app.post("/campaigns/verify/{campaign_id}")
async def verify_campaign(campaign_id: str, action: str):
    if action == "approve":
        await campaigns_collection.update_one({"campaign_id": campaign_id}, {"$set": {"approved_by_admin": True}})
        return {"status": "Campaign approved"}
    elif action == "reject":
        await campaigns_collection.delete_one({"campaign_id": campaign_id})
        return {"status": "Campaign rejected"}

# ---------------------------------------------------------------------------
# FUNDING (Escrow mapping)
# ---------------------------------------------------------------------------

@app.get("/funding/status/{campaign_id}", response_model=FundingStatus)
async def get_funding_status(campaign_id: str):
    funding = await funding_collection.find_one({"campaign_id": campaign_id})
    if not funding:
        raise HTTPException(status_code=404, detail="Funding record not found")
    return format_id(funding)

@app.post("/funding/lock")
async def lock_funding(funding: FundingLock):
    result = await funding_collection.update_one(
        {"campaign_id": funding.campaign_id},
        {"$set": {
            "locked_amount_inr": funding.amount_inr,
            "corporate_id": funding.corporate_id,
            "status": "Locked"
        }}
    )
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Campaign not found")
        
    await campaigns_collection.update_one(
        {"campaign_id": funding.campaign_id},
        {"$set": {"accepted_by_corporate": True}}
    )
        
    return {"status": "Funds locked successfully"}

@app.post("/funding/release")
async def release_funding(funding: FundingRelease):
    db_funding = await funding_collection.find_one({"campaign_id": funding.campaign_id})
    if not db_funding:
         raise HTTPException(status_code=404, detail="Campaign funding not found")
         
    await funding_collection.update_one(
        {"campaign_id": funding.campaign_id},
        {"$set": {
            "released_amount_inr": db_funding.get("locked_amount_inr", 0),
            "status": "Released"
        }}
    )
    return {"status": "Funds released to NGO"}

# ---------------------------------------------------------------------------
# IMPACT REPORTS & CSR ANALYTICS
# ---------------------------------------------------------------------------

@app.post("/impact-reports/create")
async def create_impact_report(report: ImpactReportCreate):
    report_dict = report.dict()
    report_dict["submitted_at"] = datetime.now()
    report_dict["created_at"] = report_dict["submitted_at"] # Use created_at for ledger consistency
    await impact_reports_collection.insert_one(report_dict)
    return {"status": "Impact report recorded"}

import mimetypes
from datetime import datetime as _dt

UPLOADS_DIR = os.path.join(_BACKEND_DIR, "..", "uploads")
os.makedirs(UPLOADS_DIR, exist_ok=True)

def _safe_ext(upload: UploadFile) -> str:
    """Return a guaranteed image extension from filename or content-type."""
    ext = os.path.splitext(upload.filename or "")[1].lower()
    if not ext and upload.content_type:
        ext = mimetypes.guess_extension(upload.content_type) or ".jpg"
        if ext == ".jpe":   # mimetypes quirk
            ext = ".jpg"
    return ext if ext else ".jpg"

@app.post("/verify-cleanup")
async def api_verify_cleanup(
    before_image: UploadFile = File(...),
    after_image: UploadFile = File(...),
):
    ts = _dt.now().strftime("%Y%m%d_%H%M%S_%f")
    before_path = os.path.join(UPLOADS_DIR, f"before_{ts}{_safe_ext(before_image)}")
    after_path  = os.path.join(UPLOADS_DIR, f"after_{ts}{_safe_ext(after_image)}")

    with open(before_path, "wb") as f:
        shutil.copyfileobj(before_image.file, f)
    with open(after_path, "wb") as f:
        shutil.copyfileobj(after_image.file, f)

    try:
        # Lazy import so the model only loads when first needed
        from backend.ai.cleanchain_verify import verify_cleanup
        result = verify_cleanup(before_path, after_path)
        before_name = os.path.basename(result["before_annotated_path"])
        after_name = os.path.basename(result["after_annotated_path"])
        backend_url = os.getenv("BACKEND_URL", "http://localhost:8000")
        result["before_image_url"] = f"{backend_url}/static_results/{before_name}"
        result["after_image_url"] = f"{backend_url}/static_results/{after_name}"
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/impact-reports/{campaign_id}")
async def get_impact_report(campaign_id: str):
    report = await impact_reports_collection.find_one({"campaign_id": campaign_id})
    if not report:
        raise HTTPException(status_code=404, detail="Impact report not found")
    return format_id(report)

@app.get("/corporate/csr-impact/{corp_id}")
async def get_csr_impact(corp_id: str):
    # Retrieve all funding assignments for this specific corporate
    cursor = funding_collection.find({"corporate_id": corp_id})
    fundings = await cursor.to_list(length=100)
    
    total_campaigns = len(fundings)
    total_released = sum(f.get("released_amount_inr", 0) for f in fundings if f.get("status") == "Released")
    
    campaign_ids = [f["campaign_id"] for f in fundings if "campaign_id" in f]
    
    # Get how many distinct campaigns have at least one impact report submitted
    reports_cursor = impact_reports_collection.find({"campaign_id": {"$in": campaign_ids}})
    reports = await reports_cursor.to_list(length=1000)
    unique_reports = len(set(r["campaign_id"] for r in reports if "campaign_id" in r))
    
    return [{
        "metrics": {
            "Total Campaigns Funded": total_campaigns,
            "Total Funds Released": f"₹{total_released:,.0f}",
            "Communities Impacted": total_campaigns * 150, # Estimation based on campaigns
            "Reports Submitted": unique_reports
        }
    }]

@app.get("/admin/ledger")
async def get_admin_ledger():
    """Aggregate real blockchain-style events from MongoDB collections."""
    events = []

    # NGO registrations
    async for u in users_collection.find({"role": "ngo"}, {"name": 1, "email": 1, "created_at": 1, "verified": 1}):
        events.append({
            "type": "NGO_REGISTERED",
            "timestamp": str(u.get("created_at", "")),
            "details": f"NGO '{u.get('name', u.get('email', 'Unknown'))}' registered. Verified: {u.get('verified', False)}"
        })

    # Campaign submissions
    async for c in campaigns_collection.find({}, {"title": 1, "ngo_name": 1, "campaign_id": 1, "created_at": 1, "approved_by_admin": 1}):
        events.append({
            "type": "CAMPAIGN_SUBMITTED",
            "timestamp": str(c.get("created_at", "")),
            "details": f"Campaign '{c.get('title')}' by {c.get('ngo_name')} [{c.get('campaign_id')}]. Admin approved: {c.get('approved_by_admin', False)}"
        })

    # Funding locked
    async for f in funding_collection.find({}, {"campaign_id": 1, "locked_amount_inr": 1, "corporate_id": 1, "created_at": 1, "status": 1}):
        events.append({
            "type": "FUNDS_LOCKED" if f.get("status") != "Released" else "FUNDS_RELEASED",
            "timestamp": str(f.get("created_at", "")),
            "details": f"₹{f.get('locked_amount_inr', 0):,} for campaign {f.get('campaign_id')} by corporate {f.get('corporate_id', 'N/A')}. Status: {f.get('status')}"
        })

    # Impact reports
    async for r in impact_reports_collection.find({}, {"campaign_id": 1, "cleanup_score": 1, "created_at": 1}):
        events.append({
            "type": "IMPACT_VERIFIED",
            "timestamp": str(r.get("created_at", "")),
            "details": f"Impact report submitted for campaign {r.get('campaign_id')}. Cleanup score: {r.get('cleanup_score', 'N/A')}%"
        })

    # NGO blockchain registrations
    async for u in users_collection.find({"wallet_address": {"$exists": True}}, {"name": 1, "email": 1, "blockchain_registered_at": 1, "wallet_address": 1}):
        events.append({
            "type": "NGO_BLOCKCHAIN_REGISTERED",
            "timestamp": str(u.get("blockchain_registered_at", "")),
            "details": f"NGO '{u.get('name', u.get('email', 'Unknown'))}' linked wallet {u.get('wallet_address')[:10]}..."
        })

    # Sort by timestamp desc (most recent first), put empty timestamps at end
    events.sort(key=lambda e: e["timestamp"] or "0", reverse=True)
    return events

# ---------------------------------------------------------------------------
# AI ASSISTANT AGENT
# ---------------------------------------------------------------------------

from backend.ai_agent import handle_query

@app.post("/ai-agent")
async def ai_agent_endpoint(payload: dict):
    """
    Natural-language AI assistant endpoint.
    Accepts a query string and returns a formatted response.
    """
    query = payload.get("query", "")
    response = await handle_query(query)
    return {"response": response}