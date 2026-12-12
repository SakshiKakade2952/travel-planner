import { useEffect, useState } from "react";
import "./AgentTravelRequests.css";

const STORAGE_KEY = "travelRequests";

const defaultRequests = [
  {
    id: 1,
    customer: "Rahul Sharma",
    customerEmail: "rahul@gmail.com",
    destination: "Goa",
    date: "2026-11-20",
    budget: 15000,
    travellers: 2,
    agentEmail: "agent123@gmail.com",
    status: "Pending",
  },
  {
    id: 2,
    customer: "Priya Patel",
    customerEmail: "priya@gmail.com",
    destination: "Manali",
    date: "2026-11-21",
    budget: 22000,
    travellers: 4,
    agentEmail: "agent123@gmail.com",
    status: "Accepted",
  },
  {
    id: 3,
    customer: "Amit Kumar",
    customerEmail: "amit@gmail.com",
    destination: "Kerala",
    date: "2026-11-22",
    budget: 18000,
    travellers: 2,
    agentEmail: "agent123@gmail.com",
    status: "Pending",
  },
  {
    id: 4,
    customer: "Sneha Joshi",
    customerEmail: "sneha@gmail.com",
    destination: "Jaipur",
    date: "2026-11-25",
    budget: 12000,
    travellers: 2,
    agentEmail: "agent123@gmail.com",
    status: "Rejected",
  },
];

function normalizeEmail(value) {
  return String(value || "").trim().toLowerCase();
}

function getInitialRequests() {
  try {
    const savedRequests = localStorage.getItem(STORAGE_KEY);

    if (savedRequests !== null) {
      const parsedRequests = JSON.parse(savedRequests);
      return Array.isArray(parsedRequests) ? parsedRequests : [];
    }

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(defaultRequests)
    );

    return defaultRequests;
  } catch {
    return [];
  }
}

function AgentTravelRequests({ agentEmail = "" }) {
  const [requests, setRequests] = useState(getInitialRequests);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const email = normalizeEmail(agentEmail);

  // Synchronize requests
  useEffect(() => {
    const syncRequests = () => {
      try {
        const savedRequests = localStorage.getItem(STORAGE_KEY);

        if (savedRequests !== null) {
          const parsedRequests = JSON.parse(savedRequests);

          setRequests(
            Array.isArray(parsedRequests) ? parsedRequests : []
          );
        }
      } catch (error) {
        console.error("Unable to load travel requests:", error);
      }
    };

    window.addEventListener("storage", syncRequests);
    window.addEventListener("travelRequestsUpdated", syncRequests);

    return () => {
      window.removeEventListener("storage", syncRequests);
      window.removeEventListener(
        "travelRequestsUpdated",
        syncRequests
      );
    };
  }, []);

  // Requests assigned to logged-in agent
  const myRequests = requests.filter((request) => {
    const assignedEmail = normalizeEmail(
      request.agentEmail || request.assignedAgentEmail
    );

    return email !== "" && assignedEmail === email;
  });

  // Update request status
  const updateStatus = (id, newStatus) => {
    const updatedRequests = requests.map((request) =>
      String(request.id) === String(id)
        ? { ...request, status: newStatus }
        : request
    );

    setRequests(updatedRequests);

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(updatedRequests)
    );

    window.dispatchEvent(
      new Event("travelRequestsUpdated")
    );
  };

  // Search and filter
  const filteredRequests = myRequests
    .filter((request) => {
      const searchValue = search.toLowerCase();

      return (
        String(request.customer || "").toLowerCase().includes(searchValue) ||
        String(request.customerEmail || "").toLowerCase().includes(searchValue) ||
        String(request.destination || "").toLowerCase().includes(searchValue)
      );
    })
    .filter((request) =>
      statusFilter === "All"
        ? true
        : (request.status || "Pending") === statusFilter
    )
    .sort((a, b) => {
      return String(a.date || a.travelDate || "").localeCompare(
        String(b.date || b.travelDate || "")
      );
    });

  // Statistics
  const pendingCount = myRequests.filter(
    (request) =>
      (request.status || "Pending").toLowerCase() === "pending"
  ).length;

  const acceptedCount = myRequests.filter(
    (request) =>
      (request.status || "").toLowerCase() === "accepted"
  ).length;

  const rejectedCount = myRequests.filter(
    (request) =>
      (request.status || "").toLowerCase() === "rejected"
  ).length;

  return (
    <div className="agent-travel-requests">

      {/* Header */}
      <div className="agent-requests-header">
        <h2>Travel Requests Management</h2>
        <p>View and manage your assigned customer travel requests.</p>
      </div>

      {/* Summary Cards */}
      <div className="request-summary">

        <div className="request-card">
          <h3>{myRequests.length}</h3>
          <p>Total Requests</p>
        </div>

        <div className="request-card">
          <h3>{pendingCount}</h3>
          <p>Pending Requests</p>
        </div>

        <div className="request-card">
          <h3>{acceptedCount}</h3>
          <p>Accepted Requests</p>
        </div>

        <div className="request-card">
          <h3>{rejectedCount}</h3>
          <p>Rejected Requests</p>
        </div>

      </div>

      {/* Request Table */}
      <div className="request-table-section">

        <div className="request-toolbar">
          <h3>Customer Travel Requests</h3>

          <input
            type="text"
            placeholder="Search customer, email or destination..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Status</option>
            <option value="Pending">Pending</option>
            <option value="Accepted">Accepted</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>

        <div className="request-table-wrapper">
          <table className="agent-requests-table">

            <thead>
              <tr>
                <th>ID</th>
                <th>Customer</th>
                <th>Email</th>
                <th>Destination</th>
                <th>Travel Date</th>
                <th>Budget</th>
                <th>Travellers</th>
                <th>Status</th>
                <th>Update Status</th>
              </tr>
            </thead>

            <tbody>
              {email === "" ? (
                <tr>
                  <td colSpan="9">
                    Agent email is not available. Please log in again.
                  </td>
                </tr>
              ) : filteredRequests.length > 0 ? (
                filteredRequests.map((request) => (
                  <tr key={request.id}>

                    <td>{request.id}</td>

                    <td>{request.customer || "Travel User"}</td>

                    <td>{request.customerEmail || "-"}</td>

                    <td>{request.destination || "-"}</td>

                    <td>
                      {request.date || request.travelDate || "-"}
                    </td>

                    <td>
                      ₹{Number(request.budget || 0).toLocaleString("en-IN")}
                    </td>

                    <td>{request.travellers || 1}</td>

                    <td>
                      <span
                        className={`request-status ${String(
                          request.status || "Pending"
                        ).toLowerCase()}`}
                      >
                        {request.status || "Pending"}
                      </span>
                    </td>

                    <td>
                      <select
                        value={request.status || "Pending"}
                        onChange={(e) =>
                          updateStatus(request.id, e.target.value)
                        }
                      >
                        <option value="Pending">Pending</option>
                        <option value="Accepted">Accepted</option>
                        <option value="Rejected">Rejected</option>
                      </select>
                    </td>

                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="9">
                    No travel requests assigned to you.
                  </td>
                </tr>
              )}
            </tbody>

          </table>
        </div>
      </div>
    </div>
  );
}

export default AgentTravelRequests;