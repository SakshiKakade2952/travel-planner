import { useEffect, useState } from "react";
import "./AgentDashboard.css";

import AgentBookings from "./AgentBookings";
import AgentCustomers from "./AgentCustomers";
import AgentDestinations from "./AgentDestinations";
import AgentTravelRequests from "./AgentTravelRequests";
import AgentProfile from "./AgentProfile";

const BOOKINGS_KEY = "travelBookings";
const REQUESTS_KEY = "travelRequests";
const AGENTS_KEY = "travelAgents";

function readStorage(key) {
  try {
    const saved = localStorage.getItem(key);
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function normalizeEmail(value) {
  return String(value || "").trim().toLowerCase();
}

function getBookings() {
  return readStorage(BOOKINGS_KEY);
}

function getRequests() {
  return readStorage(REQUESTS_KEY);
}

function getAgents() {
  return readStorage(AGENTS_KEY);
}

function isBookingAssignedToAgent(booking, agent) {
  const bookingAgentId = String(booking.agentId ?? "").trim();
  const selectedAgentId = String(agent.id ?? "").trim();

  const bookingAgentEmail = normalizeEmail(
    booking.agentEmail || booking.assignedAgentEmail
  );

  const selectedAgentEmail = normalizeEmail(agent.email);

  if (bookingAgentId && selectedAgentId) {
    return bookingAgentId === selectedAgentId;
  }

  return (
    selectedAgentEmail !== "" &&
    bookingAgentEmail === selectedAgentEmail
  );
}

function AgentDashboard({ onLogout, agentEmail = "" }) {
  const [activePage, setActivePage] = useState("Dashboard");

  const [bookings, setBookings] = useState(getBookings);
  const [requests, setRequests] = useState(getRequests);
  const [agents, setAgents] = useState(getAgents);

  const [selectedAgent, setSelectedAgent] = useState(null);

  const email = normalizeEmail(agentEmail);
  const notificationKey = `agentNotifications_${email || "guest"}`;

  const [notifications, setNotifications] = useState(() =>
    readStorage(notificationKey)
  );

  const [showNotifications, setShowNotifications] = useState(false);

  const currentAgent = agents.find(
    (agent) => normalizeEmail(agent.email) === email
  );

  const agentName = currentAgent?.name || email || "Travel Agent";

  const totalAssignedBookings = bookings.filter((booking) => {
    return (
      booking.agentId ||
      booking.agentEmail ||
      booking.assignedAgentEmail
    );
  }).length;

  const myBookings = bookings.filter((booking) => {
    return (
      email !== "" &&
      normalizeEmail(
        booking.agentEmail || booking.assignedAgentEmail
      ) === email
    );
  });

  const myRequests = requests.filter((request) => {
    return (
      email !== "" &&
      normalizeEmail(
        request.agentEmail || request.assignedAgentEmail
      ) === email
    );
  });

  const totalCustomers = new Set(
    myBookings
      .map((booking) =>
        normalizeEmail(booking.customerEmail || booking.customer)
      )
      .filter(Boolean)
  ).size;

  const confirmedBookings = myBookings.filter(
    (booking) =>
      String(booking.status || "").toLowerCase() === "confirmed"
  ).length;

  const pendingRequests = myRequests.filter(
    (request) =>
      String(request.status || "Pending").toLowerCase() === "pending"
  ).length;

  const recentBookings = [...myBookings].sort((a, b) => {
    const dateA = new Date(
      a.bookingDate || a.travelDate || a.date || 0
    ).getTime();

    const dateB = new Date(
      b.bookingDate || b.travelDate || b.date || 0
    ).getTime();

    return dateB - dateA;
  });

  const unreadCount = notifications.filter(
    (notification) => !notification.read
  ).length;

  // Save agent notifications
  const saveNotifications = (updatedNotifications) => {
    setNotifications(updatedNotifications);

    localStorage.setItem(
      notificationKey,
      JSON.stringify(updatedNotifications)
    );

    window.dispatchEvent(new Event("agentNotificationsUpdated"));
  };

  // Synchronize dashboard data and notifications
  useEffect(() => {
    const syncData = () => {
      setBookings(getBookings());
      setRequests(getRequests());
      setAgents(getAgents());
      setNotifications(readStorage(notificationKey));
    };

    const events = [
      "storage",
      "travelBookingsUpdated",
      "travelRequestsUpdated",
      "travelAgentsUpdated",
      "agentNotificationsUpdated",
    ];

    events.forEach((event) => {
      window.addEventListener(event, syncData);
    });

    return () => {
      events.forEach((event) => {
        window.removeEventListener(event, syncData);
      });
    };
  }, [notificationKey]);

  // Mark one notification as read
  const markNotificationAsRead = (id) => {
    const updated = notifications.map((notification) =>
      notification.id === id
        ? { ...notification, read: true }
        : notification
    );

    saveNotifications(updated);
  };

  // Mark all notifications as read
  const markAllNotificationsAsRead = () => {
    const updated = notifications.map((notification) => ({
      ...notification,
      read: true,
    }));

    saveNotifications(updated);
  };

  // Delete one notification
  const deleteNotification = (id) => {
    const updated = notifications.filter(
      (notification) => notification.id !== id
    );

    saveNotifications(updated);
  };

  // Clear all notifications
  const clearAgentNotifications = () => {
    saveNotifications([]);
  };

  const handleViewAgentBookings = (agent) => {
    setSelectedAgent(agent);
  };

  const handleBackToAgents = () => {
    setSelectedAgent(null);
  };

  const selectedAgentBookings = selectedAgent
    ? bookings.filter((booking) =>
        isBookingAssignedToAgent(booking, selectedAgent)
      )
    : [];

  const menuItems = [
    { name: "Dashboard", icon: "📊" },
    { name: "My Bookings", icon: "🎫" },
    { name: "All Agents", icon: "👥" },
    { name: "Customers", icon: "👤" },
    { name: "Destinations", icon: "🌍" },
    { name: "Travel Requests", icon: "✈️" },
    { name: "Profile", icon: "👤" },
  ];

  return (
    <div className="agent-dashboard">

      {/* SIDEBAR */}
      <aside className="agent-sidebar">
        <h2 className="agent-logo">✈ TravelMate</h2>

        <div className="agent-menu">
          {menuItems.map((item) => (
            <button
              key={item.name}
              className={
                activePage === item.name
                  ? "agent-menu-item active"
                  : "agent-menu-item"
              }
              onClick={() => {
                setActivePage(item.name);
                setSelectedAgent(null);
              }}
            >
              <span>{item.icon}</span>
              {item.name}
            </button>
          ))}
        </div>

        <button className="agent-logout" onClick={onLogout}>
          🚪 Logout
        </button>
      </aside>

      {/* MAIN CONTENT */}
      <main className="agent-main">

        <header className="agent-topbar">
          <div>
            <h2>
              {activePage === "All Agents" && selectedAgent
                ? selectedAgent.name
                : activePage}
            </h2>
            <p>Welcome to your TravelMate workspace!</p>
          </div>

          <div className="agent-user">

            {/* NOTIFICATION BELL */}
            <div className="agent-notification-wrapper">
              <button
                type="button"
                className="agent-notification-button"
                onClick={() =>
                  setShowNotifications((previous) => !previous)
                }
                title="Notifications"
                aria-label="Open notifications"
              >
                🔔

                {unreadCount > 0 && (
                  <span className="agent-notification-count">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="agent-notification-panel">

                  <div className="agent-notification-header">
                    <div>
                      <h3>Notifications</h3>
                      <p>{unreadCount} unread messages</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowNotifications(false)}
                    >
                      ×
                    </button>
                  </div>

                  <div className="agent-notification-actions">
                    <button
                      type="button"
                      onClick={markAllNotificationsAsRead}
                      disabled={unreadCount === 0}
                    >
                      Mark all as read
                    </button>

                    <button
                      type="button"
                      onClick={clearAgentNotifications}
                      disabled={notifications.length === 0}
                    >
                      Clear all
                    </button>
                  </div>

                  <div className="agent-notification-list">
                    {notifications.length > 0 ? (
                      notifications.map((notification) => (
                        <div
                          key={notification.id}
                          className={`agent-notification-item ${
                            notification.read ? "read" : "unread"
                          }`}
                        >
                          <div className="agent-notification-item-heading">
                            <strong>{notification.title}</strong>

                            {!notification.read && (
                              <span className="agent-unread-dot" />
                            )}
                          </div>

                          <p>
                            <b>From: {notification.sender || "TravelMate"}</b>
                          </p>

                          <p>{notification.message}</p>

                          <small>
                            {new Date(
                              notification.createdAt || notification.date
                            ).toLocaleString("en-IN")}
                          </small>

                          <div className="agent-notification-item-actions">
                            {!notification.read && (
                              <button
                                onClick={() =>
                                  markNotificationAsRead(notification.id)
                                }
                              >
                                Mark as read
                              </button>
                            )}

                            <button
                              className="agent-notification-delete"
                              onClick={() =>
                                deleteNotification(notification.id)
                              }
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="agent-no-notifications">
                        <span>🔔</span>
                        <p>No notifications yet.</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="agent-avatar">
              {agentName.charAt(0).toUpperCase()}
            </div>

            <span>{agentName}</span>
          </div>
        </header>

        {/* DASHBOARD */}
        {activePage === "Dashboard" && (
          <div className="agent-content">

            <div className="agent-stats">
              <div className="agent-stat-card">
                <span>📋</span>
                <h3>{totalAssignedBookings}</h3>
                <p>Total Bookings</p>
              </div>

              <div className="agent-stat-card">
                <span>👥</span>
                <h3>{totalCustomers}</h3>
                <p>Total Customers</p>
              </div>

              <div className="agent-stat-card">
                <span>✅</span>
                <h3>{confirmedBookings}</h3>
                <p>Confirmed Bookings</p>
              </div>

              <div className="agent-stat-card">
                <span>⏳</span>
                <h3>{pendingRequests}</h3>
                <p>Pending Travel Requests</p>
              </div>
            </div>

            <div className="agent-banner">
              <div>
                <h2>Explore More, Travel Better!</h2>
                <p>
                  Manage your assigned bookings and help customers
                  plan their perfect journey.
                </p>
              </div>
              <span>✈️</span>
            </div>

            {/* RECENT BOOKINGS */}
            <div className="agent-booking-section">
              <div className="section-title">
                <h3>Recent Bookings</h3>
                <button onClick={() => setActivePage("My Bookings")}>
                  View All
                </button>
              </div>

              <div className="agent-table-wrapper">
                <table className="agent-table">
                  <thead>
                    <tr>
                      <th>Booking ID</th>
                      <th>Customer</th>
                      <th>Destination</th>
                      <th>Travel Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {recentBookings.slice(0, 5).map((booking) => (
                      <tr key={booking.id}>
                        <td>{booking.id}</td>
                        <td>{booking.customer || "Travel User"}</td>
                        <td>{booking.destination || "-"}</td>
                        <td>
                          {booking.travelDate ||
                            booking.bookingDate ||
                            booking.date ||
                            "-"}
                        </td>
                        <td>
                          <span
                            className={`booking-status ${String(
                              booking.status || "Pending"
                            ).toLowerCase()}`}
                          >
                            {booking.status || "Pending"}
                          </span>
                        </td>
                      </tr>
                    ))}

                    {myBookings.length === 0 && (
                      <tr>
                        <td colSpan="5">
                          No bookings assigned to you yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* RECENT REQUESTS */}
            <div className="agent-booking-section">
              <h3>Recent Travel Requests</h3>
              <p>
                You have {pendingRequests} pending requests assigned to you.
              </p>

              <button
                className="agent-view-requests"
                onClick={() => setActivePage("Travel Requests")}
              >
                View Travel Requests
              </button>
            </div>
          </div>
        )}

        {/* MY BOOKINGS */}
        {activePage === "My Bookings" && (
          <AgentBookings agentEmail={agentEmail} />
        )}

        {/* ALL AGENTS */}
        {activePage === "All Agents" && (
          <div className="agent-content">
            {!selectedAgent ? (
              <>
                <div className="all-agents-heading">
                  <div>
                    <h2>All Travel Agents</h2>
                    <p>View all agents and their assigned bookings.</p>
                  </div>

                  <div className="all-agents-count">
                    Total Agents: {agents.length}
                  </div>
                </div>

                <div className="all-agents-grid">
                  {agents.map((agent) => {
                    const assignedBookings = bookings.filter(
                      (booking) =>
                        isBookingAssignedToAgent(booking, agent)
                    );

                    return (
                      <div className="all-agent-card" key={agent.id}>
                        <div className="all-agent-avatar">
                          {(agent.name || "A").charAt(0).toUpperCase()}
                        </div>

                        <h3>{agent.name || "Travel Agent"}</h3>

                        <p className="all-agent-email">
                          {agent.email || "-"}
                        </p>

                        <div className="all-agent-booking-count">
                          <span>📋</span>
                          <strong>{assignedBookings.length}</strong>
                          <small>Assigned Bookings</small>
                        </div>

                        <button
                          className="all-agent-view-btn"
                          onClick={() =>
                            handleViewAgentBookings(agent)
                          }
                        >
                          View Bookings
                        </button>
                      </div>
                    );
                  })}

                  {agents.length === 0 && (
                    <div className="all-agents-empty">
                      <span>👥</span>
                      <h3>No Agents Found</h3>
                      <p>No registered agents are available.</p>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <button
                  className="agent-back-btn"
                  onClick={handleBackToAgents}
                >
                  ← Back to All Agents
                </button>

                <div className="selected-agent-header">
                  <div className="all-agent-avatar">
                    {(selectedAgent.name || "A")
                      .charAt(0)
                      .toUpperCase()}
                  </div>

                  <div>
                    <h2>{selectedAgent.name}</h2>
                    <p>{selectedAgent.email}</p>
                    <strong>
                      {selectedAgentBookings.length} Assigned Bookings
                    </strong>
                  </div>
                </div>

                <div className="agent-booking-section selected-agent-bookings">
                  <h3>Assigned Bookings</h3>

                  <div className="agent-table-wrapper">
                    <table className="agent-table">
                      <thead>
                        <tr>
                          <th>Booking ID</th>
                          <th>Customer</th>
                          <th>Customer Email</th>
                          <th>Destination</th>
                          <th>Travel Date</th>
                          <th>Amount</th>
                          <th>Status</th>
                        </tr>
                      </thead>

                      <tbody>
                        {selectedAgentBookings.map((booking) => (
                          <tr key={booking.id}>
                            <td>{booking.id}</td>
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
                              ₹{Number(
                                booking.amount || 0
                              ).toLocaleString("en-IN")}
                            </td>
                            <td>
                              <span
                                className={`booking-status ${String(
                                  booking.status || "Pending"
                                ).toLowerCase()}`}
                              >
                                {booking.status || "Pending"}
                              </span>
                            </td>
                          </tr>
                        ))}

                        {selectedAgentBookings.length === 0 && (
                          <tr>
                            <td colSpan="7" className="agent-empty-bookings">
                              No bookings assigned to this agent yet.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* CUSTOMERS */}
        {activePage === "Customers" && (
          <AgentCustomers agentEmail={agentEmail} />
        )}

        {/* DESTINATIONS */}
        {activePage === "Destinations" && (
          <AgentDestinations />
        )}

        {/* TRAVEL REQUESTS */}
        {activePage === "Travel Requests" && (
          <AgentTravelRequests agentEmail={agentEmail} />
        )}

        {/* PROFILE */}
        {activePage === "Profile" && (
          <AgentProfile agentEmail={agentEmail} />
        )}
      </main>
    </div>
  );
}

export default AgentDashboard;