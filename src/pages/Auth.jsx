
import { useState } from "react";
import { BookOpen } from "lucide-react";
import "./Auth.css";

const API_URL = "http://localhost:4000/api/auth";

function Auth({ onLogin }) {
  const [isRegister, setIsRegister] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setErrorMessage("");

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !password || (isRegister && !cleanName)) {
      setErrorMessage("Please fill in all fields.");
      return;
    }

    if (password.length < 6) {
      setErrorMessage("Password must contain at least 6 characters.");
      return;
    }

    setLoading(true);

    try {
      // Register a new user
      if (isRegister) {
        const registerResponse = await fetch(
          `${API_URL}/register`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              name: cleanName,
              email: cleanEmail,
              password
            })
          }
        );

        const registerData = await registerResponse.json();

        if (!registerResponse.ok) {
          throw new Error(
            registerData.message || "Registration failed."
          );
        }

        // Registration succeeded. Now log in to receive a JWT.
      }

      // Login user
      const loginResponse = await fetch(
        `${API_URL}/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            email: cleanEmail,
            password
          })
        }
      );

      const loginData = await loginResponse.json();

      if (!loginResponse.ok) {
        throw new Error(
          loginData.message || "Login failed."
        );
      }

      // Save JWT token
      localStorage.setItem(
        "aiStudyFlowToken",
        loginData.token
      );

      // Send user details and token to App.jsx
      onLogin({
        ...loginData.user,
        token: loginData.token
      });

    } catch (error) {
      setErrorMessage(
        error.message || "Unable to connect to the server."
      );
    } finally {
      setLoading(false);
    }
  }

  function switchAuthMode() {
    setIsRegister(!isRegister);
    setName("");
    setEmail("");
    setPassword("");
    setErrorMessage("");
  }

  return (
    <div className="auth-container">
      <div className="auth-card">

        <div className="auth-logo">
          <BookOpen size={35} />
          <h2>AI StudyFlow</h2>
        </div>

        <h1>
          {isRegister ? "Create Account" : "Welcome Back!"}
        </h1>

        <p>
          {isRegister
            ? "Create your account and start learning."
            : "Login to continue your learning journey."}
        </p>

        <form onSubmit={handleSubmit}>

          {isRegister && (
            <input
              type="text"
              placeholder="Full Name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
          )}

          <input
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Password (minimum 6 characters)"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
            minLength={6}
          />

          {errorMessage && (
            <p className="auth-error">
              {errorMessage}
            </p>
          )}

          <button type="submit" disabled={loading}>
            {loading
              ? "Please wait..."
              : isRegister
                ? "Register"
                : "Login"}
          </button>

        </form>

        <div className="auth-switch">
          {isRegister
            ? "Already have an account?"
            : "Don't have an account?"}

          <button
            type="button"
            onClick={switchAuthMode}
            disabled={loading}
          >
            {isRegister ? "Login" : "Register"}
          </button>
        </div>

      </div>
    </div>
  );
}

export default Auth;
