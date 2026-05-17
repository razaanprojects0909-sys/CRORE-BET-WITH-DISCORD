from flask import Flask, request, jsonify
from flask_cors import CORS
import requests
import os

app = Flask(__name__)
# 👇 Apni actual frontend Render URL yahan paste karo
CORS(app, origins=["https://crorebet-frontend.onrender.com", "http://localhost:5500"])

WEBHOOK_URL = os.getenv("DISCORD_WEBHOOK_URL")

@app.route('/send', methods=['POST'])
def send_to_discord():
    if not WEBHOOK_URL:
        return jsonify({"error": "Webhook missing"}), 500
        
    data = request.json
    if not data:
        return jsonify({"error": "No data"}), 400

    embed = {
        "title": "📥 New Request | CROREBET GAME",
        "color": 0xFF3B30,
        "fields": [
            {"name": "🔹 Type", "value": data.get("type"), "inline": True},
            {"name": "🔹 Email", "value": data.get("email"), "inline": True},
            {"name": "🔹 Mobile", "value": data.get("mobile"), "inline": True},
            {"name": "💰 Amount", "value": f"₹{data.get('amount')}", "inline": True},
            {"name": "🆔 Ref/UTR", "value": data.get("utr") or data.get("reference") or "N/A", "inline": True},
            {"name": "⏰ Time", "value": data.get("timestamp"), "inline": False}
        ]
    }

    try:
        res = requests.post(WEBHOOK_URL, json={"embeds": [embed]}, timeout=10)
        return jsonify({"status": "ok"}), 200 if res.status_code == 204 else jsonify({"status": "fail"}), 500
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    app.run(port=5000)
