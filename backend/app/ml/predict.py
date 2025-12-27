import os
import pandas as pd
import joblib
from functools import lru_cache
from pathlib import Path

# =========================
# MODEL PATH (SAFE)
# =========================
BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "model.pkl"


# =========================
# LOAD MODEL ONCE
# =========================
@lru_cache(maxsize=1)
def get_model():
    """
    Load ML model only once and cache it.
    Prevents blocking / slow API responses.
    """
    if not MODEL_PATH.exists():
        raise FileNotFoundError(f"Model file not found at {MODEL_PATH}")

    return joblib.load(MODEL_PATH)


# =========================
# PREDICT FUNCTION
# =========================
def predict_loan_risk(input_data: dict) -> float:
    """
    Predict loan default risk percentage (0–100)
    """
    model = get_model()  # cached model

    df = pd.DataFrame([input_data])

    # Probability of default
    prob = model.predict_proba(df)[0][1]

    # Convert to percentage
    risk_score = prob * 100

    # Clamp value for UI sanity
    risk_score = max(1.0, min(risk_score, 95.0))

    return float(round(risk_score, 2))