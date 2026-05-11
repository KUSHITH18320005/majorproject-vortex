from fastapi import FastAPI
import joblib
import numpy as np

app = FastAPI()

# LOAD MODELS
net_model = joblib.load("models/network_model.pkl")
net_enc   = joblib.load("models/network_encoder.pkl")

web_model = joblib.load("models/web_model.pkl")
web_enc   = joblib.load("models/web_encoder.pkl")

# ⚡ PREDICT FUNCTION
def predict_attack(data):
    X = np.array([[
        data["requests"],
        data["failedLogins"],
        data["payloadSize"],
        data["port"],
        data["endpointHits"],
        data["riskLevel"]
    ]])

    # NETWORK MODEL
    net_pred = net_model.predict(X)[0]
    net_label = net_enc.inverse_transform([net_pred])[0]

    # WEB MODEL
    web_pred = web_model.predict(X)[0]
    web_label = web_enc.inverse_transform([web_pred])[0]

    # SIMPLE FUSION LOGIC
    if data["payloadSize"] > 250:
        return web_label
    else:
        return net_label

# 🚀 API
@app.post("/predict")
def predict(data: dict):
    result = predict_attack(data)
    return {"attack": result}