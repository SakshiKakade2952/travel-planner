import { useState } from "react";
import "./ChangePassword.css";

function ChangePassword({ onCancel }) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPasswords, setShowPasswords] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    setMessage("");
    setMessageType("");

    if (currentPassword === newPassword) {
      setMessage("New password must be different from current password.");
      setMessageType("error");
      return;
    }

    if (newPassword.length < 8) {
      setMessage("New password must contain at least 8 characters.");
      setMessageType("error");
      return;
    }

    if (newPassword !== confirmPassword) {
      setMessage("New password and confirm password do not match.");
      setMessageType("error");
      return;
    }

    setMessage("Password validation successful! Backend integration is required to save your new password.");
    setMessageType("success");

    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
  };

  return (
    <div className="change-password-page">
      <div className="change-password-container">

        <div className="change-password-icon">🔐</div>

        <h2>Change Password</h2>

        <p className="change-password-description">
          Create a strong password to keep your account secure.
        </p>

        <form onSubmit={handleSubmit}>

          <div className="password-input-group">
            <label>Current Password</label>

            <input
              type={showPasswords ? "text" : "password"}
              placeholder="Enter current password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
            />
          </div>

          <div className="password-input-group">
            <label>New Password</label>

            <input
              type={showPasswords ? "text" : "password"}
              placeholder="Enter new password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
          </div>

          <div className="password-input-group">
            <label>Confirm New Password</label>

            <input
              type={showPasswords ? "text" : "password"}
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>

          <div className="show-password-option">
            <input
              type="checkbox"
              id="showPasswords"
              checked={showPasswords}
              onChange={(e) => setShowPasswords(e.target.checked)}
            />

            <label htmlFor="showPasswords">
              Show Passwords
            </label>
          </div>

          {message && (
            <p className={`password-message ${messageType}`} role="status">
              {message}
            </p>
          )}

          <button type="submit" className="save-password-button">
            Save Changes
          </button>

          <button
            type="button"
            className="cancel-password-button"
            onClick={onCancel}
          >
            Cancel
          </button>

        </form>
      </div>
    </div>
  );
}

export default ChangePassword;