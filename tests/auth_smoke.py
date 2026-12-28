
import json
import secrets
from urllib.request import Request, urlopen
from urllib.error import HTTPError

BASE = "http://127.0.0.1:5173/api/auth"

email = f"qa-{secrets.token_hex(5)}@example.com"
password = secrets.token_urlsafe(24)


def request(path, body=None, token=None):
    headers = {"Content-Type": "application/json"}

    if token:
        headers["Authorization"] = f"Bearer {token}"

    data = json.dumps(body).encode() if body else None

    req = Request(BASE + path, data=data, headers=headers)

    try:
        with urlopen(req, timeout=10) as response:
            return response.status, json.loads(response.read())
    except HTTPError as error:
        try:
            body = json.loads(error.read())
        except ValueError:
            body = {}
        return error.code, body


def check(name, actual, expected):
    if actual != expected:
        raise RuntimeError(
            f"FAIL: {name} - Expected {expected}, got {actual}"
        )

    print(f"PASS: {name}")


status, data = request("/health")
check("Backend health", status, 200)

status, data = request("/ready")
check("Database connectivity", status, 200)

user = {
    "name": "Automated QA User",
    "email": email,
    "password": password
}

status, data = request("/register", user)
check("New registration", status, 201)

status, data = request("/register", user)
check("Duplicate registration", status, 409)

status, data = request("/login", {
    "email": email,
    "password": "IncorrectPassword"
})
check("Wrong password rejection", status, 401)

status, data = request("/login", {
    "email": email,
    "password": password
})
check("Successful login", status, 200)

token = data["access_token"]

status, data = request("/me", token=token)
check("Valid JWT token", status, 200)
check("Correct user identity", data["email"], email)

status, data = request("/me")
check("Missing token rejection", status, 401)

status, data = request("/me", token="invalid-token")
check("Invalid token rejection", status, 401)

print("\nAll 10 authentication tests passed.")
