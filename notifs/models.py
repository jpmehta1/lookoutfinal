"""
Pydantic models for request/response validation.
Defines data structures for API endpoints.
"""
from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


class EmergencyEvent(BaseModel):
    """Model for emergency event (used in polling endpoint)."""
    id: int = Field(..., description="Emergency ID")
    user_id: int = Field(..., description="User ID who triggered the emergency")
    latitude: float = Field(..., description="Latitude coordinate")
    longitude: float = Field(..., description="Longitude coordinate")
    created_at: str = Field(..., description="Emergency creation timestamp (ISO format)")
    
    class Config:
        json_schema_extra = {
            "example": {
                "id": 1,
                "user_id": 2,
                "latitude": 40.7128,
                "longitude": -74.0060,
                "created_at": "2024-01-01T12:00:00"
            }
        }
