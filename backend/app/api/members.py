from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Member
from app.schemas import MemberCreate, MemberResponse

router = APIRouter(prefix="/members", tags=["Members"])


@router.post("/", response_model=MemberResponse, status_code=201)
def create_member(
    member_data: MemberCreate,
    db: Session = Depends(get_db)
):
    member = Member(
        name=member_data.name,
        email=member_data.email,
        phone=member_data.phone,
        plan=member_data.plan,
        fee=member_data.fee,
        start_date=member_data.start_date,
        renewal_date=member_data.renewal_date
    )

    db.add(member)
    db.commit()
    db.refresh(member)

    return member


@router.get("/", response_model=list[MemberResponse])
def get_members(db: Session = Depends(get_db)):
    return db.query(Member).all()


@router.get("/{member_id}", response_model=MemberResponse)
def get_member(member_id: int, db: Session = Depends(get_db)):
    member = db.query(Member).filter(Member.id == member_id).first()

    if not member:
        raise HTTPException(status_code=404, detail="Member not found")

    return member


@router.delete("/{member_id}")
def delete_member(member_id: int, db: Session = Depends(get_db)):
    member = db.query(Member).filter(Member.id == member_id).first()

    if not member:
        raise HTTPException(status_code=404, detail="Member not found")

    db.delete(member)
    db.commit()

    return {"message": "Member deleted successfully"}