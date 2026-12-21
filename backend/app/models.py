from sqlalchemy import Column, Integer, String, Date, ForeignKey, Numeric
from sqlalchemy.orm import relationship

from app.database import Base


class Member(Base):
    __tablename__ = "members"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(150), nullable=False)
    email = Column(String(150), nullable=False)
    phone = Column(String(20), nullable=False)
    plan = Column(String(30), nullable=False)
    fee = Column(Numeric(10, 2), nullable=False)
    start_date = Column(Date, nullable=False)
    renewal_date = Column(Date, nullable=False)

    payments = relationship("Payment", back_populates="member")
    reminders = relationship("Reminder", back_populates="member")


class Payment(Base):
    __tablename__ = "payments"

    id = Column(Integer, primary_key=True, index=True)
    member_id = Column(Integer, ForeignKey("members.id"), nullable=False)
    plan = Column(String(30), nullable=False)
    total_fee = Column(Numeric(10, 2), nullable=False)
    amount_paid = Column(Numeric(10, 2), nullable=False)
    outstanding = Column(Numeric(10, 2), nullable=False)
    payment_date = Column(Date, nullable=False)
    method = Column(String(30), nullable=False)
    status = Column(String(20), nullable=False)

    member = relationship("Member", back_populates="payments")


class Reminder(Base):
    __tablename__ = "reminders"

    id = Column(Integer, primary_key=True, index=True)
    member_id = Column(Integer, ForeignKey("members.id"), nullable=False)
    message = Column(String(500), nullable=False)
    date = Column(Date, nullable=False)
    status = Column(String(20), default="Pending", nullable=False)

    member = relationship("Member", back_populates="reminders")