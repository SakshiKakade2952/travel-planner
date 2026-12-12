import { useState } from "react";
import "./AgentManagement.css";

const STORAGE_KEY = "travelAgents";
const BOOKINGS_KEY = "travelBookings";

const defaultAgents = [
  {
    id: 1,
    name: "Rohit Patil",
    email: "rohit@gmail.com",
    phone: "9876543213",
    destination: "Goa",
  },
  {
    id: 2,
    name: "Sneha Sharma",
    email: "sneha@gmail.com",
    phone: "9876543214",
    destination: "Manali",
  },
  {
    id: 3,
    name: "Amit Deshmukh",
    email: "amit@gmail.com",
    phone: "9876543215",
    destination: "Kerala",
  },
];

function getSavedAgents() {
  try {
    const savedAgents = localStorage.getItem(STORAGE_KEY);

    if (savedAgents !== null) {
      const parsedAgents = JSON.parse(savedAgents);
      return Array.isArray(parsedAgents) ? parsedAgents : [];
    }

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(defaultAgents)
    );

    return defaultAgents;
  } catch {
    return [];
  }
}

function AgentManagement() {
  const [agents, setAgents] = useState(getSavedAgents);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editAgentId, setEditAgentId] = useState(null);

  const [newAgent, setNewAgent] = useState({
    name: "",
    email: "",
    phone: "",
    destination: "",
  });

  // Save agents and notify other components
  const updateAgents = (updatedAgents) => {
    setAgents(updatedAgents);

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(updatedAgents)
    );

    window.dispatchEvent(new Event("travelAgentsUpdated"));
  };

  // Save updated bookings
  const updateBookings = (updatedBookings) => {
    localStorage.setItem(
      BOOKINGS_KEY,
      JSON.stringify(updatedBookings)
    );

    window.dispatchEvent(new Event("travelBookingsUpdated"));
  };

  // Search agents
  const filteredAgents = agents.filter((agent) => {
    const searchText = search.toLowerCase();

    return (
      String(agent.name || "").toLowerCase().includes(searchText) ||
      String(agent.email || "").toLowerCase().includes(searchText) ||
      String(agent.destination || "").toLowerCase().includes(searchText)
    );
  });

  // Reset form
  const resetForm = () => {
    setNewAgent({
      name: "",
      email: "",
      phone: "",
      destination: "",
    });

    setEditAgentId(null);
    setShowForm(false);
  };

  // Validate agent details
  const validateAgent = () => {
    const email = newAgent.email.trim().toLowerCase();
    const phone = newAgent.phone.trim();

    if (!newAgent.name.trim()) {
      alert("Please enter agent name.");
      return false;
    }

    if (!email) {
      alert("Please enter agent email.");
      return false;
    }

    if (!/^[0-9]{10}$/.test(phone)) {
      alert("Please enter a valid 10-digit phone number.");
      return false;
    }

    const emailExists = agents.some(
      (agent) =>
        agent.email.toLowerCase() === email &&
        String(agent.id) !== String(editAgentId)
    );

    if (emailExists) {
      alert("This agent email already exists.");
      return false;
    }

    return true;
  };

  // Add agent
  const handleAddAgent = (e) => {
    e.preventDefault();

    if (!validateAgent()) return;

    const newId = agents.length
      ? Math.max(...agents.map((agent) => Number(agent.id) || 0)) + 1
      : 1;

    const agent = {
      id: newId,
      name: newAgent.name.trim(),
      email: newAgent.email.trim().toLowerCase(),
      phone: newAgent.phone.trim(),
      destination: newAgent.destination.trim(),
    };

    updateAgents([...agents, agent]);

    alert("Agent added successfully!");
    resetForm();
  };

  // Edit agent
  const handleEditAgent = (e) => {
    e.preventDefault();

    if (!validateAgent()) return;

    const oldAgent = agents.find(
      (agent) => String(agent.id) === String(editAgentId)
    );

    if (!oldAgent) {
      alert("Agent not found.");
      return;
    }

    const updatedAgent = {
      ...oldAgent,
      name: newAgent.name.trim(),
      email: newAgent.email.trim().toLowerCase(),
      phone: newAgent.phone.trim(),
      destination: newAgent.destination.trim(),
    };

    const updatedAgents = agents.map((agent) =>
      String(agent.id) === String(editAgentId)
        ? updatedAgent
        : agent
    );

    updateAgents(updatedAgents);

    // Update this agent's existing assigned bookings
    const savedBookings = JSON.parse(
      localStorage.getItem(BOOKINGS_KEY) || "[]"
    );

    if (Array.isArray(savedBookings)) {
      const updatedBookings = savedBookings.map((booking) => {
        const isAssignedAgent =
          String(booking.agentId) === String(oldAgent.id) ||
          booking.agentEmail === oldAgent.email ||
          booking.assignedAgentEmail === oldAgent.email;

        if (!isAssignedAgent) return booking;

        return {
          ...booking,
          agentId: updatedAgent.id,
          agentName: updatedAgent.name,
          agentEmail: updatedAgent.email,
          assignedAgentEmail: updatedAgent.email,
        };
      });

      updateBookings(updatedBookings);
    }

    alert("Agent updated successfully!");
    resetForm();
  };

  // Open edit form
  const openEditForm = (agent) => {
    setEditAgentId(agent.id);

    setNewAgent({
      name: agent.name || "",
      email: agent.email || "",
      phone: agent.phone || "",
      destination: agent.destination || "",
    });

    setShowForm(true);
  };

  // Delete agent
  const handleDeleteAgent = (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this agent?"
    );

    if (!confirmed) return;

    const deletedAgent = agents.find(
      (agent) => String(agent.id) === String(id)
    );

    const updatedAgents = agents.filter(
      (agent) => String(agent.id) !== String(id)
    );

    updateAgents(updatedAgents);

    // Remove this agent from assigned bookings
    if (deletedAgent) {
      const savedBookings = JSON.parse(
        localStorage.getItem(BOOKINGS_KEY) || "[]"
      );

      if (Array.isArray(savedBookings)) {
        const updatedBookings = savedBookings.map((booking) => {
          const isAssignedAgent =
            String(booking.agentId) === String(deletedAgent.id) ||
            booking.agentEmail === deletedAgent.email ||
            booking.assignedAgentEmail === deletedAgent.email;

          if (!isAssignedAgent) return booking;

          return {
            ...booking,
            agentId: "",
            agentName: "",
            agentEmail: "",
            assignedAgentEmail: "",
          };
        });

        updateBookings(updatedBookings);
      }
    }

    alert("Agent deleted successfully!");
  };

  return (
    <div className="agent-page">
      <div className="agent-header">
        <div>
          <h2>Agent Management</h2>
          <p>Manage your travel agents</p>
        </div>

        <button
          className="agent-add-btn"
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
        >
          + Add Agent
        </button>
      </div>

      {showForm && (
        <form
          className="agent-form"
          onSubmit={
            editAgentId !== null
              ? handleEditAgent
              : handleAddAgent
          }
        >
          <h3>
            {editAgentId !== null ? "Edit Agent" : "Add New Agent"}
          </h3>

          <input
            type="text"
            placeholder="Enter agent name"
            value={newAgent.name}
            onChange={(e) =>
              setNewAgent({
                ...newAgent,
                name: e.target.value,
              })
            }
            required
          />

          <input
            type="email"
            placeholder="Enter email"
            value={newAgent.email}
            onChange={(e) =>
              setNewAgent({
                ...newAgent,
                email: e.target.value,
              })
            }
            required
          />

          <input
            type="tel"
            placeholder="Enter 10-digit phone number"
            value={newAgent.phone}
            onChange={(e) =>
              setNewAgent({
                ...newAgent,
                phone: e.target.value.replace(/\D/g, "").slice(0, 10),
              })
            }
            required
          />

          <input
            type="text"
            placeholder="Enter destination"
            value={newAgent.destination}
            onChange={(e) =>
              setNewAgent({
                ...newAgent,
                destination: e.target.value,
              })
            }
            required
          />

          <div className="agent-form-actions">
            <button type="submit" className="agent-save-btn">
              {editAgentId !== null ? "Update Agent" : "Save Agent"}
            </button>

            <button
              type="button"
              className="agent-cancel-btn"
              onClick={resetForm}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="agent-table-section">
        <input
          type="text"
          className="agent-search"
          placeholder="Search by name, email or destination..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className="agent-table-wrapper">
          <table className="agent-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Destination</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredAgents.length > 0 ? (
                filteredAgents.map((agent) => (
                  <tr key={agent.id}>
                    <td>{agent.id}</td>
                    <td>{agent.name}</td>
                    <td>{agent.email}</td>
                    <td>{agent.phone}</td>
                    <td>{agent.destination}</td>

                    <td>
                      <button
                        type="button"
                        className="agent-edit-btn"
                        onClick={() => openEditForm(agent)}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        className="agent-delete-btn"
                        onClick={() => handleDeleteAgent(agent.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6">No agents found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default AgentManagement;