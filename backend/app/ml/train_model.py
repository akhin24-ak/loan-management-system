import os
import pandas as pd
import joblib

from sklearn.model_selection import train_test_split
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.pipeline import Pipeline
from xgboost import XGBClassifier

BASE_DIR = os.path.dirname(__file__)
csv_path = os.path.join(BASE_DIR, "loan.csv")

df = pd.read_csv(csv_path)
df = df.dropna(subset=["loan_status"])

df["loan_amnt"] = df["loan_amnt"].astype(float)
df["annual_inc"] = df["annual_inc"].astype(float)
df["dti"] = df["dti"].astype(float)
df["delinq_2yrs"] = df["delinq_2yrs"].astype(int)
df["inq_last_6mths"] = df["inq_last_6mths"].astype(int)

df["emp_length"] = df["emp_length"].fillna("unknown")
df["purpose"] = df["purpose"].fillna("other")
df["grade"] = df["grade"].fillna("C")

y = df["loan_status"].astype(int)

numeric_features = [
    "loan_amnt",
    "annual_inc",
    "dti",
    "delinq_2yrs",
    "inq_last_6mths",
]

categorical_features = [
    "emp_length",
    "purpose",
    "grade",
]

X = df[numeric_features + categorical_features]

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)

preprocessor = ColumnTransformer(
    transformers=[
        ("num", StandardScaler(), numeric_features),
        ("cat", OneHotEncoder(handle_unknown="ignore"), categorical_features),
    ]
)

model = Pipeline(
    steps=[
        ("preprocessor", preprocessor),
        (
            "classifier",
            XGBClassifier(
                n_estimators=200,
                max_depth=4,
                learning_rate=0.05,
                subsample=0.8,
                colsample_bytree=0.8,
                eval_metric="logloss",
                random_state=42,
            ),
        ),
    ]
)

model.fit(X_train, y_train)
print("Accuracy:", round(model.score(X_test, y_test), 2))

joblib.dump(model, os.path.join(BASE_DIR, "model.pkl"))
print("Model saved")
