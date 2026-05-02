import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.core.config import settings
from backend.routers import auth, chat, profile, tax, report

def create_app() -> FastAPI:
    app = FastAPI(
        title=settings.APP_NAME,
        debug=settings.DEBUG,
        version="0.1.0",
    )

    # Configure CORS
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.CORS_ORIGINS,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # Register Routers
    app.include_router(auth.router)
    app.include_router(chat.router, prefix="/chat", tags=["Chat"])
    app.include_router(tax.router, prefix="/tax", tags=["Tax"])
    app.include_router(profile.router, prefix="/profile", tags=["Profile"])
    app.include_router(report.router, prefix="/report", tags=["Report"])

    @app.get("/health")
    async def health_check():
        return {"status": "healthy", "app": settings.APP_NAME}

    @app.get("/")
    async def root():
        return {"message": f"Welcome to {settings.APP_NAME} API"}

    return app

app = create_app()

if __name__ == "__main__":
    uvicorn.run(
        "backend.main:app",
        host="0.0.0.0",
        port=8000,
        reload=True if settings.ENVIRONMENT == "development" else False
    )
