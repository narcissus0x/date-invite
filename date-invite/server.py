"""
Date invite server — serves the static site and sends email/SMS reminders.
Run: python server.py
"""

import os
import smtplib
from email.mime.text import MIMEText
from pathlib import Path

from dotenv import load_dotenv
from flask import Flask, jsonify, request, send_from_directory

load_dotenv()

app = Flask(__name__, static_folder=".")
ROOT = Path(__file__).parent


def send_email(to: str, subject: str, body: str) -> tuple[bool, str]:
    host = os.getenv("SMTP_HOST", "")
    port = int(os.getenv("SMTP_PORT", "587"))
    user = os.getenv("SMTP_USER", "")
    password = os.getenv("SMTP_PASS", "")
    from_addr = os.getenv("SMTP_FROM", user)

    if not all([host, user, password, to]):
        return False, "SMTP not configured"

    msg = MIMEText(body, "plain", "utf-8")
    msg["Subject"] = subject
    msg["From"] = from_addr
    msg["To"] = to

    try:
        with smtplib.SMTP(host, port) as server:
            server.starttls()
            server.login(user, password)
            server.sendmail(from_addr, [to], msg.as_string())
        return True, f"Email sent to {to}"
    except Exception as e:
        return False, f"Email failed: {e}"


def send_sms(to: str, body: str) -> tuple[bool, str]:
    sid = os.getenv("TWILIO_ACCOUNT_SID", "")
    token = os.getenv("TWILIO_AUTH_TOKEN", "")
    from_num = os.getenv("TWILIO_FROM_NUMBER", "")

    if not all([sid, token, from_num, to]):
        return False, "Twilio not configured"

    try:
        from twilio.rest import Client

        client = Client(sid, token)
        client.messages.create(body=body, from_=from_num, to=to)
        return True, f"SMS sent to {to}"
    except Exception as e:
        return False, f"SMS failed: {e}"


@app.route("/")
def index():
    return send_from_directory(ROOT, "index.html")


@app.route("/<path:filename>")
def static_files(filename):
    return send_from_directory(ROOT, filename)


@app.route("/api/notify", methods=["POST"])
def notify():
    data = request.get_json(silent=True) or {}
    plan = data.get("plan_text", "You have a date! 💌")
    subject = "It's a date! 💌 Your plan is ready"

    results = []
    for field, sender in [
        ("email", lambda v: send_email(v, subject, plan)),
        ("partner_email", lambda v: send_email(v, subject, plan)),
        ("phone", lambda v: send_sms(v, plan)),
        ("partner_phone", lambda v: send_sms(v, plan)),
    ]:
        value = (data.get(field) or "").strip()
        if value:
            ok, msg = sender(value)
            results.append({"field": field, "ok": ok, "message": msg})

    if not results:
        return jsonify({"ok": False, "message": "No contact info provided"})

    all_ok = all(r["ok"] for r in results)
    messages = "; ".join(r["message"] for r in results)
    return jsonify({"ok": all_ok, "message": messages, "details": results})


if __name__ == "__main__":
    port = int(os.getenv("PORT", "5000"))
    print(f"💌 Date invite running at http://localhost:{port}")
    app.run(host="0.0.0.0", port=port, debug=True)
