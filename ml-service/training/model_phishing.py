import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import LabelEncoder
import joblib, os

df = pd.read_csv("../data/real_attacks.csv")

# FILTER PHISHING
df = df[df["attackType"] == "phishing"]

# 🔴 FIX 1: ENCODE riskLevel
risk_encoder = LabelEncoder()
df["riskLevel"] = risk_encoder.fit_transform(df["riskLevel"])

# 🔴 FIX 2: DROP attackType (not needed)
df = df.drop(columns=["attackType"])

# CREATE TARGET (all phishing = 1)
df["label"] = 1

X = df.drop(columns=["label"])
y = df["label"]

# MODEL
model = RandomForestClassifier()
model.fit(X, y)

# SAVE
os.makedirs("../models", exist_ok=True)
joblib.dump(model, "../models/phishing_model.pkl")

print("✅ Phishing model fixed & ready")