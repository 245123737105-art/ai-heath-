# utils.py
import joblib
import pandas as pd

def show_feature_importance():
    model = joblib.load("model/model.joblib")
    df = pd.read_csv("pima-indians-diabetes.csv")
    features = df.drop(columns=["Outcome"]).columns
    importances = model.feature_importances_

    for f, imp in zip(features, importances):
        print(f"{f}: {round(imp, 4)}")
