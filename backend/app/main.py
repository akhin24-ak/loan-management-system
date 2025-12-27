from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.openapi.utils import get_openapi

from app.api.v1.api_router import api_router
from app.db.session import engine
from app.db.base import Base

# -----------------------------------------------------------------------------
# APP INITIALIZATION
# -----------------------------------------------------------------------------
app = FastAPI(
    title="Smart Bank Loan API",
    version="1.0.0"
)

# -----------------------------------------------------------------------------
# CORS CONFIGURATION
# -----------------------------------------------------------------------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# -----------------------------------------------------------------------------
# ROUTERS
# -----------------------------------------------------------------------------
app.include_router(api_router, prefix="/api/v1")


# -----------------------------------------------------------------------------
# DATABASE INIT (CREATES TABLES IF NOT EXISTS)
# -----------------------------------------------------------------------------
@app.on_event("startup")
def on_startup():
    Base.metadata.create_all(bind=engine)

# -----------------------------------------------------------------------------
# ROOT ENDPOINT
# -----------------------------------------------------------------------------
@app.get("/")
def root():
    return {"status": "Smart Bank Loan API is running"}

# -----------------------------------------------------------------------------
# CUSTOM OPENAPI (JWT AUTH FOR SWAGGER)
# -----------------------------------------------------------------------------
def custom_openapi():
    if app.openapi_schema:
        return app.openapi_schema

    openapi_schema = get_openapi(
        title="Smart Bank Loan API",
        version="1.0.0",
        description="API for Smart Bank Loan",
        routes=app.routes,
    )

    openapi_schema["components"]["securitySchemes"] = {
        "BearerAuth": {
            "type": "http",
            "scheme": "bearer",
            "bearerFormat": "JWT"
        }
    }

    for path in openapi_schema["paths"]:
        for method in openapi_schema["paths"][path]:
            openapi_schema["paths"][path][method].setdefault(
                "security", [{"BearerAuth": []}]
            )

    app.openapi_schema = openapi_schema
    return app.openapi_schema

app.openapi = custom_openapi
