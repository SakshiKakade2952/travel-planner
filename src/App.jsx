import { useState } from "react";
import "./App.css";
import AdminDashboard from "./components/AdminDashboard";
import AgentDashboard from "./components/AgentDashboard";
import UserDashboard from "./components/UserDashboard";
import ForgotPassword from "./components/ForgotPassword";

function App() {
  const [role, setRole] = useState("user");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [showAdminDashboard, setShowAdminDashboard] = useState(false);
  const [showAgentDashboard, setShowAgentDashboard] = useState(false);
  const [showUserDashboard, setShowUserDashboard] = useState(false);

  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [loginError, setLoginError] = useState("");

  const [currentUserEmail, setCurrentUserEmail] = useState("");

  // Login Function
  const handleLogin = (e) => {
    e.preventDefault();

    const enteredEmail = email.trim().toLowerCase();

    const credentials = {
      admin: {
        email: "admin123@gmail.com",
        password: "admin@123",
      },

      agent: {
        email: "agent123@gmail.com",
        password: "agent@123",
      },

      user: {
        email: "user123@gmail.com",
        password: "user@123",
      },
    };

    // ADMIN LOGIN
    if (role === "admin") {
      if (
        enteredEmail === credentials.admin.email &&
        password === credentials.admin.password
      ) {
        setLoginError("");
        setShowAdminDashboard(true);
        setEmail("");
        setPassword("");
      } else {
        setLoginError(
          "Invalid email or password. Please enter correct details.",
        );
      }

      return;
    }

    // USER LOGIN
    if (role === "user") {
      if (
        enteredEmail === credentials.user.email &&
        password === credentials.user.password
      ) {
        setLoginError("");
        setCurrentUserEmail(enteredEmail);
        setShowUserDashboard(true);
        setEmail("");
        setPassword("");
      } else {
        setLoginError(
          "Invalid email or password. Please enter correct details.",
        );
      }

      return;
    }

    // AGENT LOGIN
    if (role === "agent") {
      let savedAgents;

      try {
        const savedData = localStorage.getItem("travelAgents");
        const parsedData = savedData ? JSON.parse(savedData) : [];

        savedAgents = Array.isArray(parsedData) ? parsedData : [];
      } catch {
        savedAgents = [];
      }

      // Find registered agent by email
      const selectedAgent = savedAgents.find(
        (agent) =>
          String(agent.email || "")
            .trim()
            .toLowerCase() === enteredEmail,
      );

      // Default demo agent login
      const isDefaultAgent =
        enteredEmail === "agent123@gmail.com" && password === "agent@123";

      // Registered agent login
      const isRegisteredAgent =
        selectedAgent &&
        (selectedAgent.password
          ? password === selectedAgent.password
          : password === "agent@123");

      if (isDefaultAgent || isRegisteredAgent) {
        setLoginError("");
        setCurrentUserEmail(enteredEmail);
        setShowAgentDashboard(true);
        setEmail("");
        setPassword("");
      } else {
        setLoginError(
          "Invalid Agent email or password. Please check your details.",
        );
      }
    }
  };

  // Logout Function
  const handleLogout = () => {
    setShowAdminDashboard(false);
    setShowAgentDashboard(false);
    setShowUserDashboard(false);

    setCurrentUserEmail("");
    setEmail("");
    setPassword("");
    setLoginError("");
    setShowPassword(false);

    setRole("user");
  };

  // Forgot Password Page
  if (showForgotPassword) {
    return (
      <ForgotPassword
        onBack={() => {
          setShowForgotPassword(false);
          setLoginError("");
        }}
      />
    );
  }

  // Admin Dashboard
  if (showAdminDashboard) {
    return <AdminDashboard onLogout={handleLogout} />;
  }

  // Agent Dashboard
  if (showAgentDashboard) {
    return (
      <AgentDashboard onLogout={handleLogout} agentEmail={currentUserEmail} />
    );
  }

  // User Dashboard
  if (showUserDashboard) {
    return (
      <UserDashboard userEmail={currentUserEmail} onLogout={handleLogout} />
    );
  }

  return (
    <div className="login-page">
      <div className="login-container">
        {/* LEFT SIDE */}
        <div className="login-left">
          <div className="brand">
            <span className="brand-icon">✈</span>
            TravelMate
          </div>

          <div className="welcome-content">
            <p className="welcome-tag">EXPLORE THE WORLD</p>

            <h1>
              Your Journey
              <br />
              Begins Here.
            </h1>

            <p>
              Discover beautiful destinations, plan amazing trips and create
              unforgettable memories with us.
            </p>
          </div>

          <div className="travel-footer">Explore More. Travel Better.</div>
        </div>

        {/* RIGHT SIDE */}
        <div className="login-right">
          <div className="login-heading">
            <h2>Welcome Back!</h2>
            <p>Please select your role and sign in.</p>
          </div>

          {/* ROLE SELECTION */}
          <div className="role-container">
            <button
              type="button"
              className={`role-card ${role === "admin" ? "active" : ""}`}
              onClick={() => {
                setRole("admin");
                setLoginError("");
              }}
            >
              <span>⚙</span>
              <p>Admin</p>
            </button>

            <button
              type="button"
              className={`role-card ${role === "agent" ? "active" : ""}`}
              onClick={() => {
                setRole("agent");
                setLoginError("");
              }}
            >
              <span>💼</span>
              <p>Agent</p>
            </button>

            <button
              type="button"
              className={`role-card ${role === "user" ? "active" : ""}`}
              onClick={() => {
                setRole("user");
                setLoginError("");
              }}
            >
              <span>👤</span>
              <p>User</p>
            </button>
          </div>

          {/* LOGIN FORM */}
          <form onSubmit={handleLogin}>
            <div className="selected-role">
              {role.charAt(0).toUpperCase() + role.slice(1)} Login
            </div>

            {/* EMAIL */}
            <div className="form-group">
              <label>Email Address</label>

              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setLoginError("");
                }}
                autoComplete="off"
                required
              />
            </div>

            {/* PASSWORD */}
            <div className="form-group">
              <label>Password</label>

              <div className="password-field">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setLoginError("");
                  }}
                  autoComplete="new-password"
                  required
                />

                <button
                  type="button"
                  className="show-password"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {/* LOGIN ERROR */}
            {loginError && (
              <p className="login-error" role="alert">
                ⚠ {loginError}
              </p>
            )}

            {/* FORGOT PASSWORD */}
            <div className="forgot-password">
              <button
                type="button"
                className="forgot-link"
                onClick={() => {
                  setLoginError("");
                  setShowForgotPassword(true);
                }}
              >
                Forgot Password?
              </button>
            </div>

            {/* LOGIN BUTTON */}
            <button type="submit" className="login-button">
              Login as {role.charAt(0).toUpperCase() + role.slice(1)}
            </button>
          </form>

          <p className="login-bottom">Secure Login | TravelMate</p>
        </div>
      </div>
    </div>
  );
}

export default App;
