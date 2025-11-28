# model_training.py
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import classification_report, roc_auc_score
import joblib
import os

DATA_PATH = "pima-indians-diabetes.csv"

if not os.path.exists(DATA_PATH):
    raise FileNotFoundError(f"Dataset not found: {DATA_PATH}. Place the CSV in the backend folder.")

# Load dataset
df = pd.read_csv(DATA_PATH)

expected = [
    "Pregnancies","Glucose","BloodPressure","SkinThickness",
    "Insulin","BMI","DiabetesPedigreeFunction","Age","Outcome"
]

missing = [c for c in expected if c not in df.columns]
if missing:
    raise ValueError("Missing columns: " + ", ".join(missing))

X = df.drop(columns=["Outcome"])
y = df["Outcome"]

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)

scaler = StandardScaler()
X_train_scaled = scaler.fit_transform(X_train)
X_test_scaled = scaler.transform(X_test)

model = RandomForestClassifier(n_estimators=120, random_state=42)
model.fit(X_train_scaled, y_train)

pred = model.predict(X_test_scaled)
proba = model.predict_proba(X_test_scaled)[:, 1]

print("=== Classification Report ===")
print(classification_report(y_test, pred))
print("ROC-AUC:", roc_auc_score(y_test, proba))

os.makedirs("model", exist_ok=True)
joblib.dump(model, "model/model.joblib")
joblib.dump(scaler, "model/scaler.joblib")

print("Model saved in ./model/")
