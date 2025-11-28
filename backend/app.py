from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import numpy as np
import sqlite3
import os
from datetime import datetime
from functools import lru_cache
from sklearn.inspection import permutation_importance
import pandas as pd
import traceback


app = Flask(__name__)
CORS(app)

# ------------------------------
# Load Model + Scaler
# ------------------------------
MODEL_PATH = os.path.join("model", "model.joblib")
SCALER_PATH = os.path.join("model", "scaler.joblib")

model = joblib.load(MODEL_PATH)
scaler = joblib.load(SCALER_PATH)

# ------------------------------
# SQLite DB Init
# ------------------------------
DB_PATH = "database.db"

def init_db():
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute('''
    CREATE TABLE IF NOT EXISTS history (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        input_json TEXT,
        prob REAL,
        label INTEGER,
        created_at TEXT
    )
    ''')
    conn.commit()
    conn.close()

init_db()

# Feature order (must match training)
FEATURES = [
    "Pregnancies", "Glucose", "BloodPressure", "SkinThickness",
    "Insulin", "BMI", "DiabetesPedigreeFunction", "Age"
]

# ------------------------------
#  PREDICT ENDPOINT
# ------------------------------
@app.route("/predict", methods=["POST"])
def predict():
    data = request.json  

    try:
        values = [float(data.get(k, 0)) for k in FEATURES]
    except Exception as e:
        return jsonify({"error": "Invalid input", "detail": str(e)}), 400

    arr = np.array(values).reshape(1, -1)
    arr_scaled = scaler.transform(arr)

    prob = float(model.predict_proba(arr_scaled)[0, 1])
    label = int(model.predict(arr_scaled)[0])

    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute(
        "INSERT INTO history (input_json, prob, label, created_at) VALUES (?, ?, ?, ?)",
        (str(data), prob, label, datetime.utcnow().isoformat())
    )
    conn.commit()
    conn.close()

    return jsonify({"probability": prob, "label": label})


# ------------------------------
# HISTORY ENDPOINT
# ------------------------------
@app.route("/history", methods=["GET"])
def history():
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute("SELECT id, input_json, prob, label, created_at FROM history ORDER BY id DESC LIMIT 100")
    rows = c.fetchall()
    conn.close()

    results = []
    for r in rows:
        results.append({
            "id": r[0],
            "input": r[1],
            "prob": r[2],
            "label": r[3],
            "created_at": r[4]
        })

    return jsonify(results)


# ------------------------------
# FEATURE IMPORTANCE (CREATIVE)
# ------------------------------
@app.route("/feature_importance", methods=["GET"])
def feature_importance():

    example_chart_url = "/mnt/data/A_screenshot_of_an_AI_Health_Risk_Predictor_web_ap.png"

    method = request.args.get("method", "tree").lower()
    top = request.args.get("top", None)
    if top:
        try:
            top = int(top)
        except:
            top = None

    if method not in ("tree", "perm"):
        return jsonify({"error": "Invalid method. Use tree or perm"}), 400

    @lru_cache(maxsize=8)
    def compute_importance(method):

        try:
            if method == "tree":
                imps = np.array(model.feature_importances_, dtype=float)

            else:  
                csv_path = "pima-indians-diabetes.csv"
                if not os.path.exists(csv_path):
                    return {"error": "CSV not found for permutation importance"}

                df = pd.read_csv(csv_path)
                X = df[FEATURES]
                y = df["Outcome"]

                X_scaled = scaler.transform(X)

                res = permutation_importance(
                    model, X_scaled, y,
                    n_repeats=10,
                    random_state=42
                )
                imps = res.importances_mean.astype(float)

            # Normalize
            total = float(np.sum(imps))
            if total == 0:
                total = 1
            normalized = (imps / total).tolist()

            pairs = []
            for f, raw, norm in zip(FEATURES, imps.tolist(), normalized):
                pairs.append({
                    "feature": f,
                    "importance": float(raw),
                    "normalized": float(norm)
                })

            # Sort
            pairs = sorted(pairs, key=lambda x: x["normalized"], reverse=True)

            # Add rank + cumulative
            cumulative = 0
            for i, p in enumerate(pairs, start=1):
                cumulative += p["normalized"]
                p["rank"] = i
                p["cumulative"] = float(round(cumulative, 6))

            return {"pairs": pairs}

        except Exception as e:
            return {"error": str(e), "trace": traceback.format_exc()}

    result = compute_importance(method)

    if "error" in result:
        return jsonify(result), 500

    pairs = result["pairs"]

    if top:
        pairs = pairs[:top]

    return jsonify({
        "method": method,
        "features_count": len(FEATURES),
        "top": top or len(pairs),
        "importances": pairs,
        "example_chart_url": example_chart_url
    })


# ------------------------------
# RUN SERVER
# ------------------------------
if __name__ == "__main__":
    app.run(debug=True, port=5000)
