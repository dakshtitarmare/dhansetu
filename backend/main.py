"""
DhanSetu API — Main Entry Point
─────────────────────────────────
Run with:
    cd /path/to/files
    pip install -r requirements.txt
    uvicorn main:app --reload --port 8000

API Docs will be at: http://localhost:8000/docs
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import transactions, fraud, subscriptions, family, voice, budget, udhaar, tax
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse

app = FastAPI(
    title="DhanSetu API",
    description="🌉 The Wealth Bridge Between Generations — India's First AI-powered Family Financial Protection System",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)
# Mount the static directory
app.mount("/static", StaticFiles(directory="static"), name="static")

# Serve the HTML file
@app.get("/ui")
async def serve_html():
    return FileResponse("static/dhansetu.html")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],       # Restrict to your domain in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routers ───────────────────────────────────────────────────────────────────
app.include_router(transactions.router,  prefix="/api/transactions",  tags=["💳 Transactions"])
app.include_router(fraud.router,         prefix="/api/fraud",          tags=["🛡️ Fraud Detection (Vitt-Rakshak)"])
app.include_router(subscriptions.router, prefix="/api/subscriptions",  tags=["📺 Subscription Hunter"])
app.include_router(family.router,        prefix="/api/family",         tags=["👨‍👩‍👧 Parivar-Sync"])
app.include_router(voice.router,         prefix="/api/voice",          tags=["🎙️ Voice Accountant"])
app.include_router(budget.router,        prefix="/api/budget",         tags=["📊 Budget & Predictions"])
app.include_router(udhaar.router,        prefix="/api/udhaar",         tags=["🤝 Udhaar Tracker"])
app.include_router(tax.router,           prefix="/api/tax",            tags=["📋 Tax Insights"])


@app.get("/", tags=["Health"])
def root():
    return {
        "app": "DhanSetu — धन-सेतु",
        "tagline": "India's First Family Financial Protection System",
        "version": "1.0.0",
        "status": "running",
        "team": "RuntimeTerror",
        "hackathon": "AWS AI for Bharat",
        "docs": "/docs",
    }


@app.get("/health", tags=["Health"])
def health():
    return {"status": "healthy", "timestamp": __import__("datetime").datetime.now().isoformat()}
