import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import LabelEncoder
import joblib, os

df = pd.read_csv("../data/real_attacks.csv")

# FILTER WEB ATTACKS
df = df[df["attackType"].isin(["sql_injection", "xss"])]

le = LabelEncoder()
df["attackType"] = le.fit_transform(df["attackType"])
df["riskLevel"] = LabelEncoder().fit_transform(df["riskLevel"])

X = df.drop(columns=["attackType"])
y = df["attackType"]

model = RandomForestClassifier()
model.fit(X, y)

os.makedirs("../models", exist_ok=True)
joblib.dump(model, "../models/web_model.pkl")
joblib.dump(le, "../models/web_encoder.pkl")

print("✅ Web model ready")