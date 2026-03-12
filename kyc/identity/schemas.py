from ninja import Schema
from pydantic import Field
from typing import Optional

class KYCSubmissionSchema(Schema):
    # Required fields for the Identity model
    first_name: str = Field(..., example="Sam")
    last_name: str = Field(..., example="User")
    document_id: str = Field(..., example="ABC12345")
    
    # Technical metadata (from your previous draft)
    device_id: Optional[str] = Field(None, example="uuid-1234-5678")
    session_id: Optional[str] = None

class KYCResponseSchema(Schema):
    status: str
    nullifier_hash: Optional[str] = None
    message: str