"""Sentinel — Autonomous Finance Security Platform.

Main FastAPI application with all routes, middleware, and startup configuration.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import engine, Base
from app.api.auth import router as auth_router
from app.api.agents import router as agents_router
from app.api.transactions import router as transactions_router
from app.api.dashboard import router as dashboard_router
from app.api.counterparties import router as counterparties_router
from app.api.other_routes import policy_router, audit_router, security_router
from app.api.simulation import router as simulation_router

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Sentinel",
    description="Autonomous Finance Security — Security gateway for AI financial agents",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(auth_router)
app.include_router(agents_router)
app.include_router(transactions_router)
app.include_router(dashboard_router)
app.include_router(counterparties_router)
app.include_router(policy_router)
app.include_router(audit_router)
app.include_router(security_router)
app.include_router(simulation_router)


@app.get("/", tags=["Health"])
def root():
    return {
        "name": "Sentinel",
        "subtitle": "Autonomous Finance Security",
        "version": "1.0.0",
        "status": "operational",
    }


@app.get("/health", tags=["Health"])
def health():
    return {"status": "healthy"}
