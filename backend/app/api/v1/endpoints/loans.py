from fastapi import APIRouter, Depends, HTTPException, Body
from sqlalchemy.orm import Session
from typing import List
from pydantic import BaseModel
from app.schemas.loan import LoanCreate, Loan, LoanSimulation




from app.schemas.loan import LoanCreate, Loan
from app.crud.crud_loan import (
    create_loan,
    get_user_loans,
    get_pending_loans_for_admin,
    update_loan_status,
    get_loan_analytics,
)
from app.core.security import get_current_user, get_current_admin
from app.db.session import get_db
from app.ml.predict import predict_loan_risk

router = APIRouter()


class AdminDecision(BaseModel):
    message: str


@router.post("/apply")
def apply_loan(
    loan: LoanCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    input_data = {
        "loan_amnt": loan.amount,
        "annual_inc": loan.annual_inc,
        "dti": loan.dti,
        "delinq_2yrs": loan.delinq_2yrs,
        "inq_last_6mths": loan.inq_last_6mths,
        "emp_length": loan.emp_length,
        "purpose": loan.purpose,
        "grade": loan.grade,
    }

    risk_score = predict_loan_risk(input_data)
    return create_loan(db, loan, current_user.id, risk_score)

@router.post("/simulate")
def simulate_loan_risk(
    data: LoanSimulation,
    current_user=Depends(get_current_user),
):
    input_data = {
        "loan_amnt": data.amount,
        "annual_inc": data.annual_inc,
        "dti": data.dti,
        "delinq_2yrs": data.delinq_2yrs,
        "inq_last_6mths": data.inq_last_6mths,
        "emp_length": data.emp_length,
        "purpose": data.purpose,
        "grade": data.grade,
    }

    risk_score = predict_loan_risk(input_data)

    return {"risk_score": round(risk_score, 2)}



@router.get("/my-loans", response_model=List[Loan])
def my_loans(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return get_user_loans(db, current_user.id)


@router.get("/review")
def admin_review_loans(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_admin),
):
    return get_pending_loans_for_admin(db)


@router.put("/approve/{loan_id}")
def approve_loan(
    loan_id: int,
    decision: AdminDecision = Body(...),  # ✅ FIX
    db: Session = Depends(get_db),
    current_user=Depends(get_current_admin),
):
    loan = update_loan_status(db, loan_id, "approved", decision.message)
    if not loan:
        raise HTTPException(400, "Loan not reviewable")
    return loan


@router.put("/reject/{loan_id}")
def reject_loan(
    loan_id: int,
    decision: AdminDecision = Body(...),  # ✅ FIX
    db: Session = Depends(get_db),
    current_user=Depends(get_current_admin),
):
    loan = update_loan_status(db, loan_id, "rejected", decision.message)
    if not loan:
        raise HTTPException(400, "Loan not reviewable")
    return loan


@router.get("/analytics")
def loan_analytics(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_admin),
):
    return get_loan_analytics(db)
