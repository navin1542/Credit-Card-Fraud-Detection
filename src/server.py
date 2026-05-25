from __future__ import annotations

import csv
import json
import sqlite3
from dataclasses import dataclass
from datetime import datetime, timezone
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any
from urllib.parse import parse_qs, quote, urlparse

ROOT = Path(__file__).resolve().parent
PROJECT_ROOT = ROOT.parent
STATIC_DIR = ROOT / "static"
DATA_DIR = PROJECT_ROOT / "data"
DB_PATH = DATA_DIR / "fraud_records.sqlite"

HOST = "localhost"
PORT = 8000

SITE_NAME = "Credit Card Fraud Detection"
SUPPORT_WHATSAPP_NUMBER = "8294929601"


@dataclass(frozen=True)
class ScoreResult:
    score: int
    status: str
    reasons: list[str]


def connect() -> sqlite3.Connection:
    DATA_DIR.mkdir(parents=True, exist_ok=True)

    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    with connect() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS transactions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                created_at TEXT NOT NULL,
                cardholder TEXT NOT NULL,
                card_last4 TEXT NOT NULL,
                amount REAL NOT NULL,
                merchant TEXT NOT NULL,
                category TEXT NOT NULL,
                country TEXT NOT NULL,
                city TEXT NOT NULL,
                channel TEXT NOT NULL,
                device_trust TEXT NOT NULL,
                txn_count_24h INTEGER NOT NULL,
                avg_amount REAL NOT NULL,
                distance_km REAL NOT NULL,
                has_chargeback INTEGER NOT NULL,
                risk_score INTEGER NOT NULL,
                status TEXT NOT NULL,
                reasons TEXT NOT NULL
            )
            """
        )

        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS support_requests (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                created_at TEXT NOT NULL,
                name TEXT NOT NULL,
                email TEXT NOT NULL,
                phone TEXT NOT NULL,
                topic TEXT NOT NULL,
                message TEXT NOT NULL,
                status TEXT NOT NULL
            )
            """
        )

        existing = conn.execute(
            "SELECT COUNT(*) AS total FROM transactions"
        ).fetchone()["total"]

        if existing == 0:
            seed_records(conn)


def seed_records(conn: sqlite3.Connection) -> None:
    samples = [
        {
            "cardholder": "Aarav Sharma",
            "card_last4": "1842",
            "amount": 2450,
            "merchant": "Metro Electronics",
            "category": "Electronics",
            "country": "India",
            "city": "Delhi",
            "channel": "Online",
            "device_trust": "New device",
            "txn_count_24h": 8,
            "avg_amount": 320,
            "distance_km": 1460,
            "has_chargeback": 1,
        },
        {
            "cardholder": "Maya Kapoor",
            "card_last4": "9021",
            "amount": 86,
            "merchant": "Fresh Basket",
            "category": "Groceries",
            "country": "India",
            "city": "Mumbai",
            "channel": "Card present",
            "device_trust": "Trusted device",
            "txn_count_24h": 2,
            "avg_amount": 110,
            "distance_km": 8,
            "has_chargeback": 0,
        },
    ]

    for item in samples:
        save_transaction(conn, item)


def calculate_risk(payload: dict[str, Any]) -> ScoreResult:
    amount = as_float(payload.get("amount"), 0)
    avg_amount = max(as_float(payload.get("avg_amount"), 1), 1)

    txn_count = as_int(payload.get("txn_count_24h"), 0)
    distance = as_float(payload.get("distance_km"), 0)

    channel = str(payload.get("channel", "")).lower()
    device_trust = str(payload.get("device_trust", "")).lower()
    category = str(payload.get("category", "")).lower()

    has_chargeback = bool(as_int(payload.get("has_chargeback"), 0))

    score = 8
    reasons: list[str] = []

    ratio = amount / avg_amount

    if amount >= 2000:
        score += 24
        reasons.append("High value transaction")

    elif amount >= 800:
        score += 14
        reasons.append("Transaction amount above normal")

    if ratio >= 5:
        score += 22
        reasons.append("Amount much higher than average")

    elif ratio >= 3:
        score += 12
        reasons.append("Amount higher than average")

    if txn_count >= 8:
        score += 20
        reasons.append("High transaction velocity")

    elif txn_count >= 5:
        score += 12
        reasons.append("Multiple recent transactions")

    if distance >= 1500:
        score += 18
        reasons.append("Very unusual location")

    elif distance >= 500:
        score += 10
        reasons.append("Unusual location")

    if "online" in channel:
        score += 8
        reasons.append("Online payment")

    if "new" in device_trust or "unknown" in device_trust:
        score += 16
        reasons.append("Untrusted device")

    if category in {"travel", "electronics", "jewelry", "gift cards"}:
        score += 8
        reasons.append("High risk merchant category")

    if has_chargeback:
        score += 18
        reasons.append("Previous chargeback history")

    score = min(score, 100)

    if score >= 70:
        status = "Fraud Alert"

    elif score >= 40:
        status = "Review"

    else:
        status = "Safe"

    if not reasons:
        reasons.append("Normal customer activity")

    return ScoreResult(
        score=score,
        status=status,
        reasons=reasons
    )


def save_transaction(
    conn: sqlite3.Connection,
    payload: dict[str, Any]
) -> sqlite3.Row:

    result = calculate_risk(payload)

    values = {
        "created_at": datetime.now(
            timezone.utc
        ).isoformat(timespec="seconds"),

        "cardholder": clean_text(
            payload.get("cardholder"),
            "Unknown customer"
        ),

        "card_last4": clean_last4(
            payload.get("card_last4")
        ),

        "amount": as_float(
            payload.get("amount"),
            0
        ),

        "merchant": clean_text(
            payload.get("merchant"),
            "Unknown merchant"
        ),

        "category": clean_text(
            payload.get("category"),
            "Other"
        ),

        "country": clean_text(
            payload.get("country"),
            "Unknown"
        ),

        "city": clean_text(
            payload.get("city"),
            "Unknown"
        ),

        "channel": clean_text(
            payload.get("channel"),
            "Online"
        ),

        "device_trust": clean_text(
            payload.get("device_trust"),
            "Unknown device"
        ),

        "txn_count_24h": as_int(
            payload.get("txn_count_24h"),
            0
        ),

        "avg_amount": as_float(
            payload.get("avg_amount"),
            0
        ),

        "distance_km": as_float(
            payload.get("distance_km"),
            0
        ),

        "has_chargeback": 1 if as_int(
            payload.get("has_chargeback"),
            0
        ) else 0,

        "risk_score": result.score,
        "status": result.status,
        "reasons": json.dumps(result.reasons),
    }

    cursor = conn.execute(
        """
        INSERT INTO transactions (
            created_at,
            cardholder,
            card_last4,
            amount,
            merchant,
            category,
            country,
            city,
            channel,
            device_trust,
            txn_count_24h,
            avg_amount,
            distance_km,
            has_chargeback,
            risk_score,
            status,
            reasons
        )
        VALUES (
            :created_at,
            :cardholder,
            :card_last4,
            :amount,
            :merchant,
            :category,
            :country,
            :city,
            :channel,
            :device_trust,
            :txn_count_24h,
            :avg_amount,
            :distance_km,
            :has_chargeback,
            :risk_score,
            :status,
            :reasons
        )
        """,
        values,
    )

    conn.commit()

    return get_transaction(conn, cursor.lastrowid)


def get_transaction(
    conn: sqlite3.Connection,
    transaction_id: int
) -> sqlite3.Row:

    row = conn.execute(
        "SELECT * FROM transactions WHERE id = ?",
        (transaction_id,),
    ).fetchone()

    if row is None:
        raise ValueError("Transaction not found")

    return row


def transaction_to_dict(
    row: sqlite3.Row
) -> dict[str, Any]:

    item = dict(row)

    item["reasons"] = json.loads(item["reasons"])

    item["has_chargeback"] = bool(
        item["has_chargeback"]
    )

    return item


def list_transactions() -> list[dict[str, Any]]:
    with connect() as conn:
        rows = conn.execute(
            "SELECT * FROM transactions ORDER BY id DESC"
        ).fetchall()

    return [transaction_to_dict(row) for row in rows]


def get_stats() -> dict[str, Any]:
    with connect() as conn:
        row = conn.execute(
            """
            SELECT
                COUNT(*) AS total,
                COALESCE(SUM(amount), 0) AS volume,
                COALESCE(AVG(risk_score), 0) AS avg_risk
            FROM transactions
            """
        ).fetchone()

    return {
        "total": row["total"],
        "volume": round(row["volume"], 2),
        "avg_risk": round(row["avg_risk"], 1),
    }


def get_geo_fraud_data() -> list[dict[str, Any]]:
    return [
        {"lat": 28.6139, "lng": 77.2090, "risk": 95},
        {"lat": 19.0760, "lng": 72.8777, "risk": 88},
        {"lat": 25.5941, "lng": 85.1376, "risk": 91},
        {"lat": 40.7128, "lng": -74.0060, "risk": 97},
    ]


def save_support_request(
    payload: dict[str, Any]
) -> dict[str, Any]:

    values = {
        "created_at": datetime.now(
            timezone.utc
        ).isoformat(timespec="seconds"),

        "name": clean_text(
            payload.get("name"),
            "Website visitor"
        ),

        "email": clean_text(
            payload.get("email"),
            "not-provided"
        ),

        "phone": clean_text(
            payload.get("phone"),
            "not-provided"
        ),

        "topic": clean_text(
            payload.get("topic"),
            "General support"
        ),

        "message": clean_message(
            payload.get("message"),
            "Needs help"
        ),

        "status": "Open",
    }

    with connect() as conn:
        cursor = conn.execute(
            """
            INSERT INTO support_requests (
                created_at,
                name,
                email,
                phone,
                topic,
                message,
                status
            )
            VALUES (
                :created_at,
                :name,
                :email,
                :phone,
                :topic,
                :message,
                :status
            )
            """,
            values,
        )

        conn.commit()

        row = conn.execute(
            "SELECT * FROM support_requests WHERE id = ?",
            (cursor.lastrowid,),
        ).fetchone()

    return dict(row)


def list_support_requests() -> list[dict[str, Any]]:
    with connect() as conn:
        rows = conn.execute(
            "SELECT * FROM support_requests ORDER BY id DESC"
        ).fetchall()

    return [dict(row) for row in rows]


def whatsapp_url(message: str) -> str:
    return (
        f"https://wa.me/"
        f"{SUPPORT_WHATSAPP_NUMBER}"
        f"?text={quote(message)}"
    )


def get_config() -> dict[str, str]:
    return {
        "site_name": SITE_NAME,
        "support_whatsapp": SUPPORT_WHATSAPP_NUMBER,
        "whatsapp_url": f"https://wa.me/{SUPPORT_WHATSAPP_NUMBER}"
    }


def clean_text(value: Any, fallback: str) -> str:
    text = str(value or "").strip()

    return text[:120] if text else fallback


def clean_message(value: Any, fallback: str) -> str:
    text = str(value or "").strip()

    return text[:1000] if text else fallback


def clean_last4(value: Any) -> str:
    digits = "".join(
        ch for ch in str(value or "")
        if ch.isdigit()
    )

    return digits[-4:].zfill(4)


def as_float(value: Any, fallback: float) -> float:
    try:
        return float(value)

    except (TypeError, ValueError):
        return fallback


def as_int(value: Any, fallback: int) -> int:
    try:
        return int(value)

    except (TypeError, ValueError):
        return fallback


class FraudHandler(SimpleHTTPRequestHandler):

    def __init__(
        self,
        *args: Any,
        **kwargs: Any
    ) -> None:

        super().__init__(
            *args,
            directory=str(STATIC_DIR),
            **kwargs
        )
    
    def do_GET(self) -> None:
        
        parsed = urlparse(self.path)

        if parsed.path in {"", "/"}:
            self.redirect("/index.html")
            return

        if parsed.path == "/api/transactions":
            self.send_json({
                "records": list_transactions()
            })
            return

        if parsed.path == "/api/stats":
            self.send_json(get_stats())
            return

        if parsed.path == "/api/config":
            self.send_json(get_config())
            return

        if parsed.path == "/api/support":
            self.send_json({
                "requests": list_support_requests()
            })
            return

        if parsed.path == "/api/fraud-map":
            self.send_json({
                "records": get_geo_fraud_data()
            })
            return

        super().do_GET()

    def do_POST(self) -> None:
        parsed = urlparse(self.path)

        try:
            payload = self.read_json_body()

            if parsed.path == "/api/support":
                support = save_support_request(payload)

                self.send_json(
                    {"request": support},
                    HTTPStatus.CREATED,
                )

                return

            if parsed.path == "/api/transactions":
                validate_payload(payload)

                with connect() as conn:
                    record = transaction_to_dict(
                        save_transaction(conn, payload)
                    )

                self.send_json(
                    {"record": record},
                    HTTPStatus.CREATED,
                )

                return

            self.send_error(
                HTTPStatus.NOT_FOUND,
                "Not found"
            )

        except ValueError as exc:
            self.send_json(
                {"error": str(exc)},
                HTTPStatus.BAD_REQUEST,
            )

        except json.JSONDecodeError:
            self.send_json(
                {"error": "Invalid JSON payload"},
                HTTPStatus.BAD_REQUEST,
            )

    def send_json(
        self,
        payload: dict[str, Any],
        status: HTTPStatus = HTTPStatus.OK,
    ) -> None:

        body = json.dumps(payload).encode("utf-8")

        self.send_response(status)

        self.send_header(
            "Content-Type",
            "application/json; charset=utf-8"
        )

        self.send_header(
            "Content-Length",
            str(len(body))
        )

        self.end_headers()

        self.wfile.write(body)

    def read_json_body(self) -> dict[str, Any]:
        length = int(
            self.headers.get("Content-Length", "0")
        )

        return json.loads(
            self.rfile.read(length).decode("utf-8")
        )

    def redirect(self, location: str) -> None:
        self.send_response(HTTPStatus.FOUND)

        self.send_header(
            "Location",
            location
        )

        self.end_headers()


def validate_payload(
    payload: dict[str, Any]
) -> None:

    required = [
        "cardholder",
        "card_last4",
        "amount",
        "merchant",
        "category",
        "country",
        "city",
    ]

    missing = [
        field
        for field in required
        if not str(payload.get(field, "")).strip()
    ]

    if missing:
        raise ValueError(
            f"Missing required field: {', '.join(missing)}"
        )

    if as_float(payload.get("amount"), -1) <= 0:
        raise ValueError(
            "Amount must be greater than zero"
        )


def run() -> None:
    init_db()

    server = ThreadingHTTPServer(
        (HOST, PORT),
        FraudHandler
    )

    print(
        f"Credit Card Fraud Detection running at "
        f"http://{HOST}:{PORT}"
    )

    server.serve_forever()


if __name__ == "__main__":
    run() 