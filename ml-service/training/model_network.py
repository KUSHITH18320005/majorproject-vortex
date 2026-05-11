import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import LabelEncoder
import joblib, os

df = pd.read_csv("../data/real_attacks.csv")

# FILTER NETWORK ATTACKS
df = df[df["attackType"].isin([
    "brute_force", "dos_attack", "port_scan", "api_abuse"
])]

# ENCODE
le = LabelEncoder()
df["attackType"] = le.fit_transform(df["attackType"])
df["riskLevel"] = LabelEncoder().fit_transform(df["riskLevel"])

X = df.drop(columns=["attackType"])
y = df["attackType"]

model = RandomForestClassifier()
model.fit(X, y)

os.makedirs("../models", exist_ok=True)
joblib.dump(model, "../models/network_model.pkl")
joblib.dump(le, "../models/network_encoder.pkl")

print("✅ Network model ready")