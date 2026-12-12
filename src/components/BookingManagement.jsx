import { useEffect, useState } from "react";
import "./BookingManagement.css";

const STORAGE_KEY = "travelBookings";
const AGENTS_KEY = "travelAgents";

const defaultBookings = [
  {
    id: 1,
    customer: "Rahul Sharma",
    destination: "Goa",
    bookingDate: "2026-11-20",
    status: "Confirmed",
    amount: 15000,
  },
  {
    id: 2,
    customer: "Priya Patel",
    destination: "Manali",
    bookingDate: "2026-11-22",
    status: "Pending",
    amount: 22000,
  },
  {
    id: 3,
    customer: "Amit Kumar",
    destination: "Kerala",
    bookingDate: "2026-11-25",
    status: "Cancelled",
    amount: 18000,
  },
  {
    id: 4,
    customer: "Sneha Joshi",
    destination: "Jaipur",
    bookingDate: "2026-11-28",
    status: "Confirmed",
    amount: 12000,
  },
];

function readStorage(key, fallback = []) {
  try {
    const saved = localStorage.getItem(key);

    if (saved === null) return fallback;

    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function getBookings() {
  const saved = localStorage.getItem(STORAGE_KEY);

  if (saved !== null) {
    return readStorage(STORAGE_KEY);
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultBookings));
  return defaultBookings;
}

function getAgents() {
  return readStorage(AGENTS_KEY);
}

// Send notification to an agent
function sendAgentNotification(agentEmail, title, message, bookingId) {
  const email = String(agentEmail || "").trim().toLowerCase();

  if (!email) return;

  const key = `agentNotifications_${email}`;

  const notifications = readStorage(key);

  const notification = {
    id: `${Date.now()}-${Math.random()}`,
    sender: "Admin",
    title,
    message,
    bookingId,
    createdAt: new Date().toISOString(),
    read: false,
  };

  localStorage.setItem(
    key,
    JSON.stringify([notification, ...notifications])
  );

  window.dispatchEvent(new Event("agentNotificationsUpdated"));
}

function BookingManagement() {
  const [bookings, setBookings] = useState(getBookings);
  const [agents, setAgents] = useState(getAgents);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [assignmentFilter, setAssignmentFilter] = useState("All");

  useEffect(() => {
    const syncBookings = () => {
      setBookings(getBookings());
    };

    const syncAgents = () => {
      setAgents(getAgents());
    };

    window.addEventListener("storage", syncBookings);
    window.addEventListener("travelBookingsUpdated", syncBookings);

    window.addEventListener("storage", syncAgents);
    window.addEventListener("travelAgentsUpdated", syncAgents);

    return () => {
      window.removeEventListener("storage", syncBookings);
      window.removeEventListener("travelBookingsUpdated", syncBookings);

      window.removeEventListener("storage", syncAgents);
      window.removeEventListener("travelAgentsUpdated", syncAgents);
    };
  }, []);

  const updateBookings = (updatedBookings) => {
    setBookings(updatedBookings);

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(updatedBookings)
    );

    window.dispatchEvent(new Event("travelBookingsUpdated"));
  };

  // Assign or reassign booking
  const handleAssignAgent = (bookingId, agentId) => {
    const selectedAgent = agents.find(
      (agent) => String(agent.id) === String(agentId)
    );

    const previousBooking = bookings.find(
      (booking) => String(booking.id) === String(bookingId)
    );

    const updatedBookings = bookings.map((booking) => {
      if (String(booking.id) !== String(bookingId)) {
        return booking;
      }

      if (!agentId || !selectedAgent) {
        return {
          ...booking,
          agentId: "",
          agentName: "",
          agentEmail: "",
          assignedAgentEmail: "",
        };
      }

      return {
        ...booking,
        agentId: selectedAgent.id,
        agentName: selectedAgent.name || "",
        agentEmail: selectedAgent.email || "",
        assignedAgentEmail: selectedAgent.email || "",
      };
    });

    if (selectedAgent) {
      const previousEmail = String(
        previousBooking?.agentEmail ||
        previousBooking?.assignedAgentEmail ||
        ""
      ).trim().toLowerCase();

      const selectedEmail = String(
        selectedAgent.email || ""
      ).trim().toLowerCase();

      // Notify only when the assignment changes
      if (previousEmail !== selectedEmail) {
        sendAgentNotification(
          selectedAgent.email,
          "New Booking Assigned",
          `Admin assigned booking ${bookingId} (${previousBooking?.destination || "Travel booking"}) to you.`,
          bookingId
        );
      }
    }

    updateBookings(updatedBookings);
  };

  // Change booking status
  const handleStatusChange = (bookingId, newStatus) => {
    const currentBooking = bookings.find(
      (booking) => String(booking.id) === String(bookingId)
    );

    if (!currentBooking) return;

    if (currentBooking.status !== newStatus) {
      const assignedEmail =
        currentBooking.agentEmail ||
        currentBooking.assignedAgentEmail;

      if (assignedEmail) {
        sendAgentNotification(
          assignedEmail,
          "Booking Status Updated",
          `Admin changed booking ${bookingId} status to ${newStatus}.`,
          bookingId
        );
      }
    }

    const updatedBookings = bookings.map((booking) =>
      String(booking.id) === String(bookingId)
        ? { ...booking, status: newStatus }
        : booking
    );

    updateBookings(updatedBookings);
  };

  // Delete booking
  const handleDelete = (bookingId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this booking?"
    );

    if (!confirmed) return;

    const updatedBookings = bookings.filter(
      (booking) => String(booking.id) !== String(bookingId)
    );

    updateBookings(updatedBookings);
    window.alert("Booking deleted successfully!");
  };

  const confirmedCount = bookings.filter(
    (booking) => booking.status === "Confirmed"
  ).length;

  const pendingCount = bookings.filter(
    (booking) => booking.status === "Pending"
  ).length;

  const cancelledCount = bookings.filter(
    (booking) => booking.status === "Cancelled"
  ).length;

  const assignedCount = bookings.filter(
    (booking) =>
      booking.agentId !== undefined &&
      booking.agentId !== null &&
      booking.agentId !== ""
  ).length;

  const unassignedCount = bookings.length - assignedCount;

  const filteredBookings = bookings.filter((booking) => {
    const searchValue = search.toLowerCase().trim();

    const matchesSearch =
      String(booking.id).toLowerCase().includes(searchValue) ||
      (booking.customer || "").toLowerCase().includes(searchValue) ||
      (booking.customerEmail || "").toLowerCase().includes(searchValue) ||
      (booking.destination || "").toLowerCase().includes(searchValue) ||
      (booking.agentName || "").toLowerCase().includes(searchValue) ||
      (booking.agentEmail || "").toLowerCase().includes(searchValue);

    const matchesStatus =
      statusFilter === "All" || booking.status === statusFilter;

    const isAssigned =
      booking.agentId !== undefined &&
      booking.agentId !== null &&
      booking.agentId !== "";

    const matchesAssignment =
      assignmentFilter === "All" ||
      (assignmentFilter === "Assigned" && isAssigned) ||
      (assignmentFilter === "Unassigned" && !isAssigned);

    return matchesSearch && matchesStatus && matchesAssignment;
  });

  const formatBookingId = (id) =>
    String(id).startsWith("BK")
      ? id
      : `BK${String(id).padStart(3, "0")}`;

  return (
    <div className="booking-management">

      <div className="booking-header">
        <div>
          <h2>Booking Management</h2>
          <p>Manage customer bookings and assign travel agents.</p>
        </div>
      </div>

      <div className="booking-summary">
        <div className="booking-summary-card">
          <h3>{bookings.length}</h3>
          <p>Total Bookings</p>
        </div>

        <div className="booking-summary-card">
          <h3>{confirmedCount}</h3>
          <p>Confirmed</p>
        </div>

        <div className="booking-summary-card">
          <h3>{pendingCount}</h3>
          <p>Pending</p>
        </div>

        <div className="booking-summary-card">
          <h3>{cancelledCount}</h3>
          <p>Cancelled</p>
        </div>

        <div className="booking-summary-card">
          <h3>{assignedCount}</h3>
          <p>Assigned</p>
        </div>

        <div className="booking-summary-card">
          <h3>{unassignedCount}</h3>
          <p>Unassigned</p>
        </div>
      </div>

      <div className="booking-filter-area">
        <input
          type="text"
          className="booking-search"
          placeholder="Search ID, customer, email, destination or agent..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          className="booking-status-select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="All">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Confirmed">Confirmed</option>
          <option value="Cancelled">Cancelled</option>
        </select>

        <select
          className="assign-agent-select"
          value={assignmentFilter}
          onChange={(e) => setAssignmentFilter(e.target.value)}
        >
          <option value="All">All Assignments</option>
          <option value="Assigned">Assigned</option>
          <option value="Unassigned">Unassigned</option>
        </select>
      </div>

      <div className="booking-table-container">
        <table className="booking-table">
          <thead>
            <tr>
              <th>Booking ID</th>
              <th>Customer</th>
              <th>Email</th>
              <th>Destination</th>
              <th>Travel Date</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Assign Agent</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {filteredBookings.map((booking) => (
              <tr key={booking.id}>
                <td>{formatBookingId(booking.id)}</td>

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
                  <select
                    className="booking-status-select"
                    value={booking.status || "Pending"}
                    onChange={(e) =>
                      handleStatusChange(booking.id, e.target.value)
                    }
                  >
                    <option value="Pending">Pending</option>
                    <option value="Confirmed">Confirmed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </td>

                <td>
                  <select
                    className="assign-agent-select"
                    value={booking.agentId ?? ""}
                    onChange={(e) =>
                      handleAssignAgent(booking.id, e.target.value)
                    }
                    disabled={agents.length === 0}
                  >
                    <option value="">Not Assigned</option>

                    {agents.map((agent) => (
                      <option key={agent.id} value={agent.id}>
                        {agent.name || agent.email || `Agent ${agent.id}`}
                      </option>
                    ))}
                  </select>

                  {booking.agentName && (
                    <small className="assigned-agent-label">
                      Assigned: {booking.agentName}
                    </small>
                  )}
                </td>

                <td>
                  <button
                    className="booking-delete-btn"
                    onClick={() => handleDelete(booking.id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}

            {filteredBookings.length === 0 && (
              <tr>
                <td colSpan="9" className="booking-empty-message">
                  No bookings found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {agents.length === 0 && (
        <p className="no-agents-message">
          No agents available. Add an agent in Agent Management before
          assigning bookings.
        </p>
      )}
    </div>
  );
}

export default BookingManagement;