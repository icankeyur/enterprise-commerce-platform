import React, { useState } from "react";
import "./AuthPanel.css";

export default function AuthPanel() {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [token, setToken] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();

    setLoading(true);
    setMessage("");
    setError("");

    const payload =
      mode === "register"
        ? { name, email, password }
        : { email, password };

    try {
      const response = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        const detail = Array.isArray(data.detail)
          ? data.detail.map(item => item.msg).join(", ")
          : data.detail;

        throw new Error(detail || "Authentication failed");
      }

      if (mode === "register") {
        setMessage("Registration successful. Please log in.");
        setMode("login");
      } else {
        if (!data.access_token) {
          throw new Error("Access token missing");
        }

        setToken(data.access_token);
        setMessage("Login successful!");
      }

      setPassword("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleLogout() {
    setToken("");
    setPassword("");
    setMessage("Logged out successfully.");
    setError("");
  }

  function switchMode() {
    setMode(mode === "login" ? "register" : "login");
    setMessage("");
    setError("");
    setPassword("");
  }

  return (
    <section id="account" className="auth-section">
      <div className="auth-card">

        <h2>
          {token
            ? "My Account"
            : mode === "login"
              ? "Customer Login"
              : "Create Account"}
        </h2>

        {message && (
          <p role="status" style={{ color: "green" }}>
            {message}
          </p>
        )}

        {error && (
          <p role="alert" style={{ color: "red" }}>
            {error}
          </p>
        )}

        {token ? (
          <>
            <p>Welcome, {email}</p>

            <button onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <>
            <form onSubmit={handleSubmit}>

              {mode === "register" && (
                <input
                  type="text"
                  aria-label="Full name"
                  placeholder="Full Name"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  required
                />
              )}

              <input
                type="email"
                aria-label="Email address"
                placeholder="Email Address"
                autoComplete="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />

              <input
                type="password"
                aria-label="Password"
                placeholder="Password"
                autoComplete={
                  mode === "register"
                    ? "new-password"
                    : "current-password"
                }
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
              />

              <button type="submit" disabled={loading}>
                {loading
                  ? "Please wait..."
                  : mode === "login"
                    ? "Login"
                    : "Register"}
              </button>

            </form>

            <button
              type="button"
              className="auth-switch"
              onClick={switchMode}
            >
              {mode === "login"
                ? "New customer? Create an account"
                : "Already registered? Login"}
            </button>
          </>
        )}
      </div>
    </section>
  );
}