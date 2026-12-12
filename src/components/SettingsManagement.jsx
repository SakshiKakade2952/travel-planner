import { useState } from "react";
import "./SettingsManagement.css";

function SettingsManagement() {
  const [settings, setSettings] = useState({
    adminName: "Admin",
    email: "admin123@gmail.com",
    websiteName: "Travel Planner AI",
    phone: "9876543210",
    address: "Pune, Maharashtra",
  });

  const [password, setPassword] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showPasswords, setShowPasswords] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const handleSettingsChange = (e) => {
    setSettings({
      ...settings,
      [e.target.name]: e.target.value,
    });
  };

  const handlePasswordChange = (e) => {
    setPassword({
      ...password,
      [e.target.name]: e.target.value,
    });

    setPasswordMessage("");
  };

  const handleSaveSettings = (e) => {
    e.preventDefault();
    alert("Settings saved successfully!");
  };

  const handleChangePassword = (e) => {
    e.preventDefault();

    setPasswordMessage("");
    setMessageType("");

    // Check current password
    if (password.currentPassword !== "admin@123") {
      setPasswordMessage("Current password is incorrect.");
      setMessageType("error");
      return;
    }

    // Check new password
    if (password.newPassword.length < 8) {
      setPasswordMessage(
        "New password must contain at least 8 characters."
      );
      setMessageType("error");
      return;
    }

    // Check different password
    if (password.currentPassword === password.newPassword) {
      setPasswordMessage(
        "New password must be different from current password."
      );
      setMessageType("error");
      return;
    }

    // Check confirmation
    if (password.newPassword !== password.confirmPassword) {
      setPasswordMessage(
        "New password and confirm password do not match."
      );
      setMessageType("error");
      return;
    }

    setPasswordMessage(
      "Password validation successful! Backend integration is required to save the new password."
    );
    setMessageType("success");

    setPassword({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
  };

  return (
    <div className="settings-management">

      <div className="settings-header">
        <h2>Settings Management</h2>
        <p>Manage your admin profile and website settings</p>
      </div>

      {/* Admin Profile */}
      <form
        className="settings-card"
        onSubmit={handleSaveSettings}
      >
        <h3>Admin Profile</h3>

        <div className="settings-grid">

          <div className="settings-field">
            <label>Admin Name</label>
            <input
              type="text"
              name="adminName"
              value={settings.adminName}
              onChange={handleSettingsChange}
              required
            />
          </div>

          <div className="settings-field">
            <label>Email Address</label>
            <input
              type="email"
              name="email"
              value={settings.email}
              onChange={handleSettingsChange}
              required
            />
          </div>

          <div className="settings-field">
            <label>Website Name</label>
            <input
              type="text"
              name="websiteName"
              value={settings.websiteName}
              onChange={handleSettingsChange}
              required
            />
          </div>

          <div className="settings-field">
            <label>Phone Number</label>
            <input
              type="tel"
              name="phone"
              value={settings.phone}
              onChange={handleSettingsChange}
              required
            />
          </div>

          <div className="settings-field full-width">
            <label>Address</label>
            <textarea
              name="address"
              value={settings.address}
              onChange={handleSettingsChange}
              required
            />
          </div>

        </div>

        <button
          type="submit"
          className="settings-save-btn"
        >
          Save Settings
        </button>
      </form>

      {/* Change Password */}
      <form
        className="settings-card"
        onSubmit={handleChangePassword}
      >
        <h3>Change Password</h3>

        <div className="settings-grid">

          <div className="settings-field full-width">
            <label>Current Password</label>
            <input
              type={showPasswords ? "text" : "password"}
              name="currentPassword"
              value={password.currentPassword}
              onChange={handlePasswordChange}
              placeholder="Enter current password"
              required
            />
          </div>

          <div className="settings-field">
            <label>New Password</label>
            <input
              type={showPasswords ? "text" : "password"}
              name="newPassword"
              value={password.newPassword}
              onChange={handlePasswordChange}
              placeholder="Enter new password"
              required
            />
          </div>

          <div className="settings-field">
            <label>Confirm Password</label>
            <input
              type={showPasswords ? "text" : "password"}
              name="confirmPassword"
              value={password.confirmPassword}
              onChange={handlePasswordChange}
              placeholder="Confirm new password"
              required
            />
          </div>

        </div>

        {/* Show Password */}
        <div className="admin-show-password">
          <input
            type="checkbox"
            id="adminShowPassword"
            checked={showPasswords}
            onChange={(e) => setShowPasswords(e.target.checked)}
          />

          <label htmlFor="adminShowPassword">
            Show Passwords
          </label>
        </div>

        {/* Messages */}
        {passwordMessage && (
          <p
            className={`admin-password-message ${messageType}`}
            role="status"
          >
            {passwordMessage}
          </p>
        )}

        <button
          type="submit"
          className="settings-password-btn"
        >
          Update Password
        </button>

      </form>
    </div>
  );
}

export default SettingsManagement;