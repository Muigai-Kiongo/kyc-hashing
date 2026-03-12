import asyncio
import hashlib
from typing import Optional, List
from datetime import datetime
from ninja import NinjaAPI, Router, File, Schema
from ninja.files import UploadedFile
from asgiref.sync import sync_to_async

# Internal imports
from .schemas import KYCSubmissionSchema, KYCResponseSchema
from .models import VerifiedIdentity

# 1. Initialize the Router
router = Router()

@router.post("/verify", response=KYCResponseSchema)
async def verify_human(
    request, 
    data: KYCSubmissionSchema, 
    face_scan: File[UploadedFile]
):
    """
    KYC Verification Endpoint:
    1. Generates a unique 'Nullifier Hash' (Human ID).
    2. Checks the database for existing duplicates.
    3. Saves the identity if unique.
    """
    
    # --- SIMULATE BIOMETRIC PROCESSING ---
    # In a real app, you'd process 'face_scan' here
    await asyncio.sleep(1.5) 

    # --- GENERATE NULLIFIER HASH ---
    # We create a deterministic hash based on the document ID 
    # to ensure one document = one identity.
    raw_identifier = f"human_id_{data.document_id}".lower()
    generated_hash = hashlib.sha256(raw_identifier.encode()).hexdigest()
    
    # --- DATABASE OPERATIONS (Async Safe) ---
    # Check if this hash already exists in our VerifiedIdentity model
    exists = await sync_to_async(
        lambda: VerifiedIdentity.objects.filter(nullifier_hash=generated_hash).exists()
    )()
    
    if exists:
        return 400, {
            "status": "error", 
            "message": "Duplicate identity detected. This human is already verified."
        }
    
    # Create the record in the database
    await sync_to_async(VerifiedIdentity.objects.create)(
        nullifier_hash=generated_hash,
        first_name=data.first_name,
        last_name=data.last_name,
        document_id=data.document_id
    )
    
    return {
        "status": "success",
        "nullifier_hash": f"0x{generated_hash[:32]}", # Return first 32 chars as a 'hex' hash
        "message": "Human identity verified and saved to database."
    }

# --- NEW: DASHBOARD LIST ENDPOINT ---
class IdentityOut(Schema):
    first_name: str
    last_name: str
    document_id: str
    nullifier_hash: str
    verified_at: datetime

@router.get("/list", response=List[IdentityOut])
async def list_identities(request):
    """Fetches all verified humans from the database for the Next.js frontend"""
    # Wrap the synchronous ORM call in sync_to_async
    return await sync_to_async(lambda: list(VerifiedIdentity.objects.all().order_by('-verified_at')))()


# 2. Create the main API instance 
api = NinjaAPI(
    title="KYC API",
    version="1.0.0",
    description="Biometric Identity Verification System"
)

# 3. Add the router to the main API
# This makes the final URL: /api/identity/verify and /api/identity/list
api.add_router("/identity", router)