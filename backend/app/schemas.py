from datetime import date
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class MemberCreate(BaseModel):
    name: str = Field(min_length=2, max_length=150)
    email: EmailStr
    phone: str = Field(min_length=10, max_length=20)
    plan: str
    fee: Decimal = Field(gt=0)
    start_date: date
    renewal_date: date


class MemberResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    email: str
    phone: str
    plan: str
    fee: Decimal
    start_date: date
    renewal_date: date

class PaymentCreate(BaseModel):
    member_id: int = Field(gt=0)
    plan: str
    total_fee: Decimal = Field(gt=0)
    amount_paid: Decimal = Field(ge=0)
    outstanding: Decimal = Field(ge=0)
    payment_date: date
    method: str
    status: str


class PaymentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    member_id: int
    plan: str
    total_fee: Decimal
    amount_paid: Decimal
    outstanding: Decimal
    payment_date: date
    method: str
    status: str
