import joblib
import numpy as np

net_model = joblib.load("../models/network_model.pkl")
net_enc   = joblib.load("../models/network_encoder.pkl")

web_model = joblib.load("../models/web_model.pkl")
web_enc   = joblib.load("../models/web_encoder.pkl")

def predict_attack(data):
    X = np.array([list(data.values())])

    # Try network model
    net_pred = net_model.predict(X)[0]
    net_label = net_enc.inverse_transform([net_pred])[0]

    # Try web model
    web_pred = web_model.predict(X)[0]
    web_label = web_enc.inverse_transform([web_pred])[0]

    # RULE LOGIC (simple fusion)
    if data["payloadSize"] > 250:
        return web_label
    else:
        return net_label