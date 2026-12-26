
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional
import pandas as pd

from ai_module.priority_engine import calculate_priority


app = FastAPI(
    title="Gym Renewal AI Assistant",
    description="AI-powered membership follow-up priority system",
    version="1.0.0"
)


# CORS Configuration for Next.js Frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:3001"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class MembershipInput(BaseModel):
    member_ref: str
    membership_ref: str
    outstanding_paise: int = Field(ge=0)
    overdue_days: Optional[int] = Field(default=None, ge=0)
    days_to_expiry: Optional[int] = None
    outstanding_percentage: float = Field(ge=0)
    is_frozen: bool = False
    data_review_required: bool = False
    email_opt_out: bool = False
    sms_opt_out: bool = False


@app.get("/")
def home():
    return {
        "message": "Gym Renewal AI Assistant API is running",
        "status": "success"
    }


@app.post("/api/priority")
def get_priority(data: MembershipInput):

    try:
        row = pd.Series({
            "outstanding_paise": data.outstanding_paise,
            "overdue_days": data.overdue_days,
            "days_to_expiry": data.days_to_expiry,
            "outstanding_percentage": data.outstanding_percentage,
            "is_frozen": data.is_frozen,
            "data_review_required": data.data_review_required,
            "email_opt_out": data.email_opt_out,
            "sms_opt_out": data.sms_opt_out
        })

        # Calculate priority using AI priority engine
        result = calculate_priority(row)

        # Handle Pandas NaN safely
        priority_score = result["priority_score"]

        if pd.isna(priority_score):
            priority_score = None
        else:
            priority_score = int(priority_score)

        # API Response
        return {
            "member_ref": data.member_ref,
            "membership_ref": data.membership_ref,

            "priority_score": priority_score,
            "priority_level": result["priority_level"],
            "status": result["status"],

            "reasons": result["reasons"],

            # Newly added explanation fields
            "score_breakdown": result["score_breakdown"],
            "priority_explanation": result["priority_explanation"],

            "recommended_action": result["recommended_action"]
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )
