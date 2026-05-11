import pandas as pd
import random

data = []

for _ in range(2000):

    attack = random.choice([
        "brute_force", "dos_attack", "sql_injection",
        "xss", "port_scan", "api_abuse", "phishing"
    ])

    if attack == "brute_force":
        row = [attack, random.randint(40,80), random.randint(30,70), 200, 22, 10, "HIGH"]

    elif attack == "dos_attack":
        row = [attack, random.randint(800,1500), random.randint(0,5), 5000, 80, 300, "CRITICAL"]

    elif attack == "sql_injection":
        row = [attack, random.randint(20,60), random.randint(0,5), 300, 80, 15, "HIGH"]

    elif attack == "xss":
        row = [attack, random.randint(10,40), 0, 150, 443, 8, "MEDIUM"]

    elif attack == "port_scan":
        row = [attack, random.randint(150,400), 0, 100, random.choice([21,22,80]), 50, "MEDIUM"]

    elif attack == "api_abuse":
        row = [attack, random.randint(300,800), 0, 200, 443, 200, "HIGH"]

    elif attack == "phishing":
        row = [attack, random.randint(5,20), 0, 50, 80, 3, "LOW"]

    data.append(row)

df = pd.DataFrame(data, columns=[
    "attackType","requests","failedLogins",
    "payloadSize","port","endpointHits","riskLevel"
])

df.to_csv("../data/real_attacks.csv", index=False)

print("✅ Dataset generated with", len(df), "rows")