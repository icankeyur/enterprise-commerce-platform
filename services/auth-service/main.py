
import os
from pathlib import Path
from datetime import datetime, timedelta, timezone
from uuid import uuid4

import jwt
import psycopg
from psycopg.rows import dict_row
from psycopg.errors import UniqueViolation
from dotenv import load_dotenv
from pwdlib import PasswordHash
from pydantic import BaseModel, EmailStr, Field
from fastapi import FastAPI, HTTPException


load_dotenv(Path(__file__).with_name(".env"))

app = FastAPI(
    title="MapleCart Authentication Service",
    version="1.1.0"
)

hasher = PasswordHash.recommended()

DUMMY_HASH = hasher.hash(
    "maplecart-nonexistent-user"
)

JWT_SECRET = os.environ["JWT_SECRET"]


def connect_db():
    return psycopg.connect(
        host=os.environ["DB_HOST"],
        port=os.environ["DB_PORT"],
        dbname=os.environ["DB_NAME"],
        user=os.environ["DB_USER"],
        password=os.environ["DB_PASSWORD"],
        connect_timeout=5,
        row_factory=dict_row
    )


class RegisterRequest(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    email: EmailStr
    password: str = Field(min_length=12, max_length=128)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(max_length=128)


@app.get("/")
def home():
    return {
        "service": "maplecart-auth-service",
        "version": "1.1.0"
    }


@app.get("/health")
def health():
    return {"status": "healthy"}


@app.get("/ready")
def readiness():
    try:
        with connect_db() as conn:
            conn.execute(
                "SELECT id FROM auth.users LIMIT 1"
            )
        return {
            "status": "ready",
            "database": "connected"
        }
    except psycopg.Error:
        raise HTTPException(
            status_code=503,
            detail="Database unavailable"
        )


@app.post("/register", status_code=201)
def register(data: RegisterRequest):
    user_id = uuid4()
    email = str(data.email).lower()
    password_hash = hasher.hash(data.password)

    try:
        with connect_db() as conn:
            conn.execute(
                """
                INSERT INTO auth.users
                (id, name, email, password_hash)
                VALUES (%s, %s, %s, %s)
                """,
                (
                    user_id,
                    data.name,
                    email,
                    password_hash
                )
            )
    except UniqueViolation:
        raise HTTPException(
            status_code=409,
            detail="Account already exists"
        )
    except psycopg.Error:
        raise HTTPException(
            status_code=503,
            detail="Database unavailable"
        )

    return {
        "message": "Registration successful",
        "user_id": str(user_id)
    }


@app.post("/login")
def login(data: LoginRequest):
    try:
        with connect_db() as conn:
            user = conn.execute(
                """
                SELECT id, email, password_hash
                FROM auth.users
                WHERE email = %s
                """,
                (str(data.email).lower(),)
            ).fetchone()
    except psycopg.Error:
        raise HTTPException(
            status_code=503,
            detail="Database unavailable"
        )

    stored_hash = (
        user["password_hash"] if user else DUMMY_HASH
    )

    valid_password = hasher.verify(
        data.password,
        stored_hash
    )

    if not user or not valid_password:
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    now = datetime.now(timezone.utc)

    token = jwt.encode(
        {
            "sub": str(user["id"]),
            "iss": "maplecart-auth",
            "iat": now,
            "exp": now + timedelta(minutes=30)
        },
        JWT_SECRET,
        algorithm="HS256"
    )

    return {
        "message": "Login successful",
        "access_token": token,
        "token_type": "bearer"
    }
