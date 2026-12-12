import { useEffect, useState } from "react";
import "./UserTravelRequests.css";

const STORAGE_KEY = "travelRequests";
const AGENT_EMAIL = "agent123@gmail.com";

const defaultRequests = [
  {
    id: 1,
    customer: "Rahul Sharma",
    customerEmail: "rahul@gmail.com",
    agentEmail: AGENT_EMAIL,
    destination: "Goa",
    date: "2026-11-20",
    budget: 15000,
    travellers: 2,
    status: "Pending",
  },
  {
    id: 2,
    customer: "Priya Patel",
    customerEmail: "priya@gmail.com",
    agentEmail: AGENT_EMAIL,
    destination: "Manali",
    date: "2026-11-21",
    budget: 22000,
    travellers: 4,
    status: "Accepted",
  },
  {
    id: 3,
    customer: "Amit Kumar",
    customerEmail: "amit@gmail.com",
    agentEmail: AGENT_EMAIL,
    destination: "Kerala",
    date: "2026-11-22",
    budget: 18000,
    travellers: 2,
    status: "Pending",
  },
  {
    id: 4,
    customer: "Sneha Joshi",
    customerEmail: "sneha@gmail.com",
    agentEmail: AGENT_EMAIL,
    destination: "Jaipur",
    date: "2026-11-25",
    budget: 12000,
    travellers: 2,
    status: "Rejected",
  },
];

function getInitialRequests() {
  const savedRequests = localStorage.getItem(STORAGE_KEY);

  if (savedRequests !== null) {
    try {
      const parsedRequests = JSON.parse(savedRequests);

      // Demo setup: assign older unassigned requests to the demo agent.
      const updatedRequests = parsedRequests.map((request) => ({
        ...request,
        agentEmail:
          request.agentEmail ||
          request.assignedAgentEmail ||
          AGENT_EMAIL,
      }));

      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(updatedRequests)
      );

      return updatedRequests;
    } catch {
      return defaultRequests;
    }
  }

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(defaultRequests)
  );

  return defaultRequests;
}

function UserTravelRequests({ userEmail = "" }) {
  const [requests, setRequests] = useState(getInitialRequests);

  const [formData, setFormData] = useState({
    destination: "",
    travelDate: "",
    travellers: "",
    budget: "",
  });

  useEffect(() => {
    const syncRequests = (event) => {
      if (
        event.type === "travelRequestsUpdated" ||
        (event.type === "storage" &&
          event.key === STORAGE_KEY)
      ) {
        try {
          const savedRequests = localStorage.getItem(STORAGE_KEY);

          if (savedRequests) {
            setRequests(JSON.parse(savedRequests));
          }
        } catch {
          console.error("Unable to sync travel requests.");
        }
      }
    };

    window.addEventListener("storage", syncRequests);
    window.addEventListener(
      "travelRequestsUpdated",
      syncRequests
    );

    return () => {
      window.removeEventListener("storage", syncRequests);
      window.removeEventListener(
        "travelRequestsUpdated",
        syncRequests
      );
    };
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const newRequest = {
      id:
        requests.length > 0
          ? Math.max(
              ...requests.map((request) => Number(request.id) || 0)
            ) + 1
          : 1,

      customer: "Travel User",
      customerEmail: userEmail,
      agentEmail: AGENT_EMAIL,
      assignedAgentEmail: AGENT_EMAIL,

      destination: formData.destination,
      date: formData.travelDate,
      travellers: Number(formData.travellers),
      budget: Number(formData.budget),
      status: "Pending",
    };

    const updatedRequests = [...requests, newRequest];

    setRequests(updatedRequests);

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(updatedRequests)
    );

    window.dispatchEvent(
      new Event("travelRequestsUpdated")
    );

    setFormData({
      destination: "",
      travelDate: "",
      travellers: "",
      budget: "",
    });

    alert("Travel request submitted successfully!");
  };

  const myRequests = requests.filter((request) => {
    if (userEmail && request.customerEmail) {
      return (
        request.customerEmail.toLowerCase() ===
        userEmail.toLowerCase()
      );
    }

    return request.customer === "Travel User";
  });

  return (
    <div className="user-travel-requests">
      <div className="user-request-header">
        <h2>My Travel Requests</h2>
        <p>Submit and track your travel requests.</p>
      </div>

      <div className="user-request-form-section">
        <h3>Create Travel Request</h3>

        <form onSubmit={handleSubmit}>
          <div className="user-request-form-grid">
            <div>
              <label>Destination</label>
              <select
                name="destination"
                value={formData.destination}
                onChange={handleChange}
                required
              >
                <option value="">Select Destination</option>
                <option value="Goa">Goa</option>
                <option value="Manali">Manali</option>
                <option value="Kerala">Kerala</option>
                <option value="Jaipur">Jaipur</option>
                <option value="Mumbai">Mumbai</option>
                <option value="Shimla">Shimla</option>
              </select>
            </div>

            <div>
              <label>Travel Date</label>
              <input
                type="date"
                name="travelDate"
                value={formData.travelDate}
                onChange={handleChange}
                min={new Date().toISOString().split("T")[0]}
                required
              />
            </div>

            <div>
              <label>Number of Travellers</label>
              <input
                type="number"
                name="travellers"
                placeholder="Enter travellers"
                min="1"
                value={formData.travellers}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <label>Budget (₹)</label>
              <input
                type="number"
                name="budget"
                placeholder="Enter your budget"
                min="1"
                value={formData.budget}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="user-request-submit"
          >
            Submit Request
          </button>
        </form>
      </div>

      <div className="user-request-table-section">
        <h3>Request History</h3>

        <div className="user-request-table-wrapper">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Destination</th>
                <th>Travel Date</th>
                <th>Travellers</th>
                <th>Budget</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {myRequests.map((request) => (
                <tr key={request.id}>
                  <td>{request.id}</td>
                  <td>{request.destination}</td>
                  <td>{request.date}</td>
                  <td>{request.travellers}</td>
                  <td>
                    ₹
                    {Number(request.budget).toLocaleString(
                      "en-IN"
                    )}
                  </td>
                  <td>
                    <span
                      className={`user-request-status ${request.status.toLowerCase()}`}
                    >
                      {request.status}
                    </span>
                  </td>
                </tr>
              ))}

              {myRequests.length === 0 && (
                <tr>
                  <td colSpan="6">
                    No travel requests found.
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

export default UserTravelRequests;