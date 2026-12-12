import { useEffect, useState } from "react";
import "./AgentBookings.css";

const STORAGE_KEY = "travelBookings";
const AGENTS_KEY = "travelAgents";

function getSavedBookings() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

function getSavedAgents() {
  try {
    const saved = localStorage.getItem(AGENTS_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

function AgentBookings({ agentEmail = "" }) {
  const [bookings, setBookings] = useState(getSavedBookings);
  const [search, setSearch] = useState("");

  const email = agentEmail.trim().toLowerCase();
  const agents = getSavedAgents();

  // Find bookings assigned to the logged-in agent
  const myBookings = bookings.filter((booking) => {
    const assignedEmail = (booking.agentEmail || "").toLowerCase();

    const assignedAgent = agents.find(
      (agent) => String(agent.id) === String(booking.agentId)
    );

    const emailMatches =
      assignedEmail === email ||
      (assignedAgent &&
        (assignedAgent.email || "").toLowerCase() === email);

    return email !== "" && emailMatches;
  });

  // Synchronize booking changes
  useEffect(() => {
    const syncBookings = () => {
      setBookings(getSavedBookings());
    };

    window.addEventListener("storage", syncBookings);
    window.addEventListener("travelBookingsUpdated", syncBookings);

    return () => {
      window.removeEventListener("storage", syncBookings);
      window.removeEventListener("travelBookingsUpdated", syncBookings);
    };
  }, []);

  // Update booking status
  const updateStatus = (id, newStatus) => {
    const confirmed = window.confirm(
      `Are you sure you want to change this booking status to ${newStatus}?`
    );

    if (!confirmed) return;

    const updatedBookings = bookings.map((booking) =>
      String(booking.id) === String(id)
        ? { ...booking, status: newStatus }
        : booking
    );

    setBookings(updatedBookings);

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(updatedBookings)
    );

    window.dispatchEvent(new Event("travelBookingsUpdated"));
  };

  // Search only assigned bookings
  const filteredBookings = myBookings.filter((booking) => {
    const searchValue = search.toLowerCase();

    return (
      (booking.customer || "").toLowerCase().includes(searchValue) ||
      (booking.customerEmail || "").toLowerCase().includes(searchValue) ||
      (booking.destination || "").toLowerCase().includes(searchValue)
    );
  });

  const pendingCount = myBookings.filter(
    (booking) => booking.status === "Pending"
  ).length;

  const confirmedCount = myBookings.filter(
    (booking) => booking.status === "Confirmed"
  ).length;

  const cancelledCount = myBookings.filter(
    (booking) => booking.status === "Cancelled"
  ).length;

  return (
    <div className="agent-bookings">

      <div className="agent-bookings-header">
        <h2>My Bookings</h2>
        <p>Manage your assigned customer travel bookings.</p>
      </div>

      {/* Statistics */}
      <div className="agent-bookings-stats">

        <div className="agent-booking-card">
          <h3>{myBookings.length}</h3>
          <p>Total Bookings</p>
        </div>

        <div className="agent-booking-card">
          <h3>{pendingCount}</h3>
          <p>Pending</p>
        </div>

        <div className="agent-booking-card">
          <h3>{confirmedCount}</h3>
          <p>Confirmed</p>
        </div>

        <div className="agent-booking-card">
          <h3>{cancelledCount}</h3>
          <p>Cancelled</p>
        </div>

      </div>

      {/* Booking Table */}
      <div className="agent-bookings-table-container">

        <div className="agent-bookings-toolbar">
          <h3>Assigned Booking Details</h3>

          <input
            type="text"
            placeholder="Search customer or destination..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <table className="agent-bookings-table">

          <thead>
            <tr>
              <th>Booking ID</th>
              <th>Customer</th>
              <th>Email</th>
              <th>Destination</th>
              <th>Travel Date</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Update Status</th>
            </tr>
          </thead>

          <tbody>
            {filteredBookings.length > 0 ? (
              filteredBookings.map((booking) => (
                <tr key={booking.id}>

                  <td>
                    {String(booking.id).startsWith("BK")
                      ? booking.id
                      : `BK${String(booking.id).padStart(3, "0")}`}
                  </td>

                  <td>{booking.customer || "Travel User"}</td>

                  <td>{booking.customerEmail || "-"}</td>

                  <td>{booking.destination || "-"}</td>

                  <td>
                    {booking.travelDate ||
                      booking.bookingDate ||
                      booking.date ||
                      "-"}
                  </td>

                  <td>
                    ₹{Number(booking.amount || 0).toLocaleString("en-IN")}
                  </td>

                  <td>
                    <span
                      className={`agent-status ${(booking.status || "Pending").toLowerCase()}`}
                    >
                      {booking.status || "Pending"}
                    </span>
                  </td>

                  <td>
                    <select
                      value={booking.status || "Pending"}
                      onChange={(e) =>
                        updateStatus(booking.id, e.target.value)
                      }
                    >
                      <option value="Pending">Pending</option>
                      <option value="Confirmed">Confirmed</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </td>

                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="8">
                  {email
                    ? "No bookings have been assigned to you yet."
                    : "Agent email is not available. Please log in again."}
                </td>
              </tr>
            )}
          </tbody>

        </table>
      </div>
    </div>
  );
}

export default AgentBookings;