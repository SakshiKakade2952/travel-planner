import { useState } from "react";
import "./ForgotPassword.css";

function ForgotPassword({ onBack }) {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!email.trim()) {
      setMessage("Please enter your registered email.");
      return;
    }

    setMessage(
      "If this email is registered, password reset instructions will be sent."
    );
  };

  return (
    <div className="forgot-page">
      <div className="forgot-container">
        <div className="forgot-icon">🔐</div>

        <h2>Forgot Password?</h2>

        <p>
          Enter your registered email address to reset your password.
        </p>

        <form onSubmit={handleSubmit}>
          <label>Email Address</label>

          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setMessage("");
            }}
            required
          />

          {message && (
            <p className="forgot-message" role="status">
              {message}
            </p>
          )}

          <button type="submit">
            Submit
          </button>
        </form>

        <button
          type="button"
          className="back-login"
          onClick={onBack}
        >
          ← Back to Login
        </button>
      </div>
    </div>
  );
}

export default ForgotPassword;