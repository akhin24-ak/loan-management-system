from sqlalchemy.orm import Session
from app.db.models.loan import Loan
from app.db.models.user import User
from app.schemas.loan import LoanCreate


# =====================================================
# AUTO DECISION BASED ON RISK SCORE
# =====================================================
def auto_decide_status(risk_score: float) -> str:
    """
    System decision:
    < 30%  -> rejected
    30–70% -> pending (admin review)
    > 70%  -> approved
    """
    if risk_score < 30:
        return "rejected"
    elif risk_score > 70:
        return "approved"
    return "pending"


# =====================================================
# CREATE LOAN
# =====================================================
def create_loan(db: Session, loan: LoanCreate, user_id: int, risk_score: float):
    status = auto_decide_status(risk_score)

    db_loan = Loan(
        **loan.dict(),
        user_id=user_id,
        default_risk_score=risk_score,
        status=status,
    )
    db.add(db_loan)
    db.commit()
    db.refresh(db_loan)
    return db_loan


# =====================================================
# USER – VIEW OWN LOANS
# =====================================================
def get_user_loans(db: Session, user_id: int):
    return db.query(Loan).filter(Loan.user_id == user_id).all()


# =====================================================
# ADMIN – PENDING LOANS (FOR REVIEW PAGE)
# =====================================================
def get_pending_loans_for_admin(db: Session):
    query = (
        db.query(
            Loan.id,
            Loan.amount,
            Loan.annual_inc,
            Loan.dti,
            Loan.delinq_2yrs,
            Loan.inq_last_6mths,
            Loan.emp_length,
            Loan.purpose,
            Loan.grade,
            Loan.default_risk_score,
            User.email.label("user_email"),
            User.name.label("user_name"),
        )
        .join(User, Loan.user_id == User.id)
        .filter(Loan.status == "pending")
    )

    return [
        {
            "id": id,
            "user_name": user_name,
            "user_email": user_email,
            "amount": amount,
            "annual_inc": annual_inc,
            "dti": dti,
            "delinq_2yrs": delinq_2yrs,
            "inq_last_6mths": inq_last_6mths,
            "emp_length": emp_length,
            "purpose": purpose,
            "grade": grade,
            "risk_score": risk_score,
        }
        for (
            id,
            amount,
            annual_inc,
            dti,
            delinq_2yrs,
            inq_last_6mths,
            emp_length,
            purpose,
            grade,
            risk_score,
            user_email,
            user_name,
        ) in query.all()
    ]


# =====================================================
# ✅ ADMIN – APPROVE / REJECT (FIXED)
# =====================================================
def update_loan_status(
    db: Session,
    loan_id: int,
    status: str,
    admin_message: str,
):
    # 🔴 REMOVED status == "pending" CONDITION
    loan = db.query(Loan).filter(Loan.id == loan_id).first()

    if not loan:
        return None

    loan.status = status
    loan.admin_message = admin_message

    db.commit()
    db.refresh(loan)
    return loan


# =====================================================
# ADMIN – ANALYTICS
# =====================================================
def get_loan_analytics(db: Session):
    query = (
        db.query(
            Loan.id,
            Loan.amount,
            Loan.status,
            User.name.label("user_name"),
            User.email.label("user_email"),
        )
        .join(User, Loan.user_id == User.id)
    )

    return [
        {
            "id": id,
            "user_name": user_name,
            "user_email": user_email,
            "amount": amount,
            "status": status,
        }
        for id, amount, status, user_name, user_email in query.all()
    ]
