from fastapi import FastAPI, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from contextlib import asynccontextmanager

from app.database import client, db
from app.routes import users, routes_api, trips
from app.config import settings

@asynccontextmanager
async def lifespan(app: FastAPI):
    print(f"🔌 MongoDB: {settings.mongodb_url}")
    yield
    client.close()
    print("🔌 MongoDB disconnected")

app = FastAPI(
    title="🚗 Carpool API",
    description="Сервис поиска попутчиков — ДЗ №4, Вариант 7",
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/docs"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(users.router)
app.include_router(routes_api.router)
app.include_router(trips.router)

@app.get("/health", tags=["System"])
async def health():
    try:
        await db.command("ping")
        return {"status": "healthy", "database": "connected"}
    except Exception as e:
        return JSONResponse(status_code=503, content={"status": "unhealthy", "error": str(e)})

@app.get("/", tags=["System"])
async def root():
    return {"message": "Carpool API v1.0", "docs": "/docs", "health": "/health"}