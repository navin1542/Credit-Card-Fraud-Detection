# AKATSUKI Credit Card Fraud Detection

A professional multi-page credit card fraud detection website with a real Python backend, SQLite database, transaction scoring, saved fraud records, CSV export, and WhatsApp customer support flow.

## Pages

- Home: corporate fraud prevention website with live metrics
- Live Detection: transaction form, risk score, decision status, and saved result
- Database: searchable records table, filters, dashboard stats, and CSV export
- Resources: explanation of fraud signals, backend architecture, and production path
- Support: customer support form saved to SQLite plus WhatsApp chat link
- Real-time fraud alert popup with blinking animation and alert sound
- Dark mode and light mode toggle
- Live graph dashboard with fraud breakdown, monthly trend, and confidence chart

## Backend

The backend uses only the Python standard library.

- `GET /api/stats` returns dashboard metrics
- `GET /api/analytics` returns live chart data
- `GET /api/transactions` returns saved transaction records
- `POST /api/transactions` scores and saves a transaction
- `GET /api/export` downloads records as CSV
- `GET /api/config` returns site and WhatsApp support config
- `POST /api/support` saves a support request and returns a WhatsApp URL

## Database

SQLite is created automatically at:

```text
data/fraud_records.sqlite
```

Tables:

- `transactions`
- `support_requests`

## Run

```powershell
python src/server.py
```

Open:

```text
http://localhost:8000
```

## WhatsApp Support Number

Update this constant in `src/server.py` with your real WhatsApp number in international format:

```python
SUPPORT_WHATSAPP_NUMBER = "8294929601"
```

Example for India:

```python
SUPPORT_WHATSAPP_NUMBER = "919876543210"
```

## Logo and Animation

The intro animation appears once per browser tab session. Page-to-page navigation will not replay it.

Replace this file with your final AKATSUKI logo whenever ready:

```text
src/static/assets/akatsuki-logo.svg
```

## Note

This project uses an explainable rule-based fraud score for demo, college, and portfolio use. For production banking systems, add authentication, encryption, audit logs, compliance controls, and a trained model.
