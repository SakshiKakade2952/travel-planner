import { useEffect, useState } from "react";
import "./AgentProfile.css";
import ChangePassword from "./ChangePassword";

const AGENTS_KEY = "travelAgents";
const PROFILES_KEY = "travelAgentProfiles";

const normalizeEmail = (email = "") =>
  email.trim().toLowerCase();

function getAgents() {
  try {
    return JSON.parse(localStorage.getItem(AGENTS_KEY)) || [];
  } catch {
    return [];
  }
}

function getProfiles() {
  try {
    return JSON.parse(localStorage.getItem(PROFILES_KEY)) || {};
  } catch {
    return {};
  }
}

function AgentProfile({ agentEmail = "" }) {
  const [isEditing, setIsEditing] = useState(false);
  const [showChangePassword, setShowChangePassword] =
    useState(false);

  const [profile, setProfile] = useState({
    id: null,
    name: "Travel Agent",
    email: agentEmail,
    phone: "",
    address: "Pune, Maharashtra",
    experience: "2 Years",
    designation: "Travel Agent",
    destination: "",
  });

  const [originalProfile, setOriginalProfile] = useState(null);

  // Load Agent Profile
  useEffect(() => {
    const loadProfile = () => {
      const agents = getAgents();

      const currentAgent = agents.find(
        (agent) =>
          normalizeEmail(agent.email) ===
          normalizeEmail(agentEmail)
      );

      if (!currentAgent) return;

      const savedProfiles = getProfiles();

      const extraProfile =
        savedProfiles[normalizeEmail(currentAgent.email)] || {};

      const updatedProfile = {
        id: currentAgent.id,
        name: currentAgent.name || "Travel Agent",
        email: currentAgent.email || "",
        phone: currentAgent.phone || "",
        address: extraProfile.address || "Pune, Maharashtra",
        experience: extraProfile.experience || "2 Years",
        designation: extraProfile.designation || "Travel Agent",
        destination: currentAgent.destination || "",
      };

      setProfile(updatedProfile);
      setOriginalProfile(updatedProfile);
    };

    loadProfile();

    const handleStorageChange = (event) => {
      if (
        event.key === AGENTS_KEY ||
        event.key === PROFILES_KEY
      ) {
        loadProfile();
      }
    };

    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("travelAgentsUpdated", loadProfile);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener(
        "travelAgentsUpdated",
        loadProfile
      );
    };
  }, [agentEmail]);

  // Handle Input Changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setProfile((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Save Profile
  const handleSave = (e) => {
    e.preventDefault();

    const agents = getAgents();

    const agentIndex = agents.findIndex(
      (agent) =>
        normalizeEmail(agent.email) ===
        normalizeEmail(agentEmail)
    );

    if (agentIndex === -1) {
      alert("Agent account not found. Please contact Admin.");
      return;
    }

    if (!/^[0-9]{10}$/.test(profile.phone.trim())) {
      alert("Please enter a valid 10-digit phone number.");
      return;
    }

    const duplicatePhone = agents.some(
      (agent, index) =>
        index !== agentIndex &&
        agent.phone === profile.phone.trim()
    );

    if (duplicatePhone) {
      alert("This phone number is already used by another agent.");
      return;
    }

    // Update Agent Management details
    agents[agentIndex] = {
      ...agents[agentIndex],
      name: profile.name.trim(),
      phone: profile.phone.trim(),
    };

    localStorage.setItem(
      AGENTS_KEY,
      JSON.stringify(agents)
    );

    // Save additional profile details
    const savedProfiles = getProfiles();

    savedProfiles[normalizeEmail(agentEmail)] = {
      address: profile.address,
      experience: profile.experience,
      designation: profile.designation,
    };

    localStorage.setItem(
      PROFILES_KEY,
      JSON.stringify(savedProfiles)
    );

    // Update assigned booking agent names
    const bookings = (() => {
      try {
        return JSON.parse(
          localStorage.getItem("travelBookings")
        ) || [];
      } catch {
        return [];
      }
    })();

    const updatedBookings = bookings.map((booking) => {
      const assignedEmail =
        booking.agentEmail || booking.assignedAgentEmail;

      if (
        normalizeEmail(assignedEmail) ===
        normalizeEmail(agentEmail)
      ) {
        return {
          ...booking,
          agentName: profile.name.trim(),
        };
      }

      return booking;
    });

    localStorage.setItem(
      "travelBookings",
      JSON.stringify(updatedBookings)
    );

    window.dispatchEvent(new Event("travelAgentsUpdated"));
    window.dispatchEvent(new Event("travelBookingsUpdated"));

    const updatedProfile = {
      ...profile,
      name: profile.name.trim(),
      phone: profile.phone.trim(),
    };

    setProfile(updatedProfile);
    setOriginalProfile(updatedProfile);
    setIsEditing(false);

    alert("Profile updated successfully!");
  };

  // Cancel Editing
  const handleCancel = () => {
    if (originalProfile) {
      setProfile(originalProfile);
    }

    setIsEditing(false);
  };

  // Change Password Page
  if (showChangePassword) {
    return (
      <ChangePassword
        onCancel={() => setShowChangePassword(false)}
      />
    );
  }

  return (
    <div className="agent-profile">

      <div className="agent-profile-header">
        <h2>My Profile</h2>
        <p>View and manage your personal information.</p>
      </div>

      <div className="agent-profile-container">

        {/* Profile Card */}
        <div className="agent-profile-card">
          <div className="agent-profile-avatar">
            {profile.name.charAt(0).toUpperCase()}
          </div>

          <h3>{profile.name}</h3>
          <p>{profile.designation}</p>
          <span>Agent Account</span>
        </div>

        {/* Profile Form */}
        <div className="agent-profile-form-container">

          <div className="agent-profile-form-header">
            <h3>Personal Information</h3>

            {!isEditing && (
              <button
                type="button"
                className="agent-edit-button"
                onClick={() => setIsEditing(true)}
              >
                Edit Profile
              </button>
            )}
          </div>

          <form onSubmit={handleSave}>

            <div className="agent-profile-form-grid">

              <div className="agent-form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  name="name"
                  value={profile.name}
                  onChange={handleChange}
                  disabled={!isEditing}
                  required
                />
              </div>

              <div className="agent-form-group">
                <label>Email Address</label>
                <input
                  type="email"
                  value={profile.email}
                  disabled
                />
              </div>

              <div className="agent-form-group">
                <label>Phone Number</label>
                <input
                  type="tel"
                  name="phone"
                  value={profile.phone}
                  onChange={handleChange}
                  disabled={!isEditing}
                  maxLength="10"
                  required
                />
              </div>

              <div className="agent-form-group">
                <label>Designation</label>
                <input
                  type="text"
                  name="designation"
                  value={profile.designation}
                  onChange={handleChange}
                  disabled={!isEditing}
                  required
                />
              </div>

              <div className="agent-form-group">
                <label>Experience</label>
                <input
                  type="text"
                  name="experience"
                  value={profile.experience}
                  onChange={handleChange}
                  disabled={!isEditing}
                  required
                />
              </div>

              <div className="agent-form-group">
                <label>Address</label>
                <input
                  type="text"
                  name="address"
                  value={profile.address}
                  onChange={handleChange}
                  disabled={!isEditing}
                  required
                />
              </div>

              <div className="agent-form-group">
                <label>Assigned Destination</label>
                <input
                  type="text"
                  value={profile.destination || "Not Assigned"}
                  disabled
                />
              </div>

            </div>

            {isEditing && (
              <div className="agent-profile-actions">

                <button
                  type="submit"
                  className="agent-save-button"
                >
                  Save Profile
                </button>

                <button
                  type="button"
                  className="agent-cancel-button"
                  onClick={handleCancel}
                >
                  Cancel
                </button>

              </div>
            )}

          </form>

          {/* Account Security */}
          {!isEditing && (
            <div className="agent-password-section">

              <h3>Account Security</h3>

              <p>
                Keep your account secure by changing your password.
              </p>

              <button
                type="button"
                className="agent-change-password-button"
                onClick={() => setShowChangePassword(true)}
              >
                🔐 Change Password
              </button>

            </div>
          )}

        </div>
      </div>
    </div>
  );
}

export default AgentProfile;