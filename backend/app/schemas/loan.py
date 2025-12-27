from pydantic import BaseModel
from typing import Optional

# =========================
# BASE SCHEMA
# =========================
class LoanBase(BaseModel):
    amount: float
    term: str
    annual_inc: float
    purpose: str
    grade: str
    dti: float
    emp_length: str
    home_ownership: str
    delinq_2yrs: int
    inq_last_6mths: int
    int_rate: float
    installment: float


# =========================
# CREATE LOAN
# =========================
class LoanCreate(LoanBase):
    pass


# =========================
# RESPONSE MODEL
# =========================
class Loan(LoanBase):
    id: int
    user_id: int
    status: str
    default_risk_score: float
    admin_message: Optional[str] = None

    class Config:
        from_attributes = True


# =========================
# 🔥 WHAT-IF SIMULATION
# =========================
class LoanSimulation(BaseModel):
    amount: float
    annual_inc: float
    dti: float
    delinq_2yrs: int
    inq_last_6mths: int
    emp_length: str
    purpose: str
    grade: str
