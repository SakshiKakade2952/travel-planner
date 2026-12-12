import { useState, useEffect, useRef } from "react";
import "./AdminDashboard.css";

import AgentManagement from "./AgentManagement";
import BookingManagement from "./BookingManagement";
import DestinationManagement from "./DestinationManagement";
import ReportsManagement from "./ReportsManagement";
import SettingsManagement from "./SettingsManagement";

const BOOKINGS_KEY = "travelBookings";
const USERS_KEY = "travelUsers";
const AGENTS_KEY = "travelAgents";
const NOTIFICATIONS_KEY = "adminNotifications";

// Safely read localStorage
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

// Read saved agents
function getAgentCount() {
  const savedAgents = localStorage.getItem(AGENTS_KEY);

  if (savedAgents === null) return 3;

  return readStorage(AGENTS_KEY).length;
}

// Read saved bookings
function getSavedBookings() {
  const saved = localStorage.getItem(BOOKINGS_KEY);

  if (saved !== null) {
    return readStorage(BOOKINGS_KEY);
  }

  const defaultBookings = [
    {
      id: 1,
      customer: "Rahul Sharma",
      destination: "Goa",
      bookingDate: "2026-11-20",
      amount: 15000,
      status: "Confirmed",
    },
    {
      id: 2,
      customer: "Priya Patel",
      destination: "Manali",
      bookingDate: "2026-11-21",
      amount: 22000,
      status: "Pending",
    },
    {
      id: 3,
      customer: "Amit Kumar",
      destination: "Kerala",
      bookingDate: "2026-11-22",
      amount: 18000,
      status: "Cancelled",
    },
  ];

  localStorage.setItem(BOOKINGS_KEY, JSON.stringify(defaultBookings));

  return defaultBookings;
}

// Read saved users
function getSavedUsers() {
  const savedUsers = localStorage.getItem(USERS_KEY);

  if (savedUsers !== null) {
    return readStorage(USERS_KEY);
  }

  const defaultUsers = [
    {
      id: 1,
      name: "Rahul Sharma",
      email: "rahul@gmail.com",
      phone: "9876543210",
    },
    {
      id: 2,
      name: "Priya Patel",
      email: "priya@gmail.com",
      phone: "9876543211",
    },
    {
      id: 3,
      name: "Amit Kumar",
      email: "amit@gmail.com",
      phone: "9876543212",
    },
  ];

  localStorage.setItem(USERS_KEY, JSON.stringify(defaultUsers));

  return defaultUsers;
}

// Read notifications
function getSavedNotifications() {
  return readStorage(NOTIFICATIONS_KEY);
}

function AdminDashboard({ onLogout }) {
  const [activePage, setActivePage] = useState("Dashboard");

  const [bookings, setBookings] = useState(getSavedBookings);
  const [totalAgents, setTotalAgents] = useState(getAgentCount);
  const [users, setUsers] = useState(getSavedUsers);

  const [notifications, setNotifications] = useState(
    getSavedNotifications,
  );

  const [showNotifications, setShowNotifications] = useState(false);

  const bookingsRef = useRef(bookings);

  const [search, setSearch] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [editUserId, setEditUserId] = useState(null);

  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    phone: "",
  });

  const menuItems = [
    { name: "Dashboard", icon: "▦" },
    { name: "Users", icon: "👥" },
    { name: "Agents", icon: "💼" },
    { name: "Bookings", icon: "✈" },
    { name: "Destinations", icon: "🌍" },
    { name: "Reports", icon: "📊" },
    { name: "Settings", icon: "⚙" },
  ];

  // Save notifications
  const saveNotifications = (updatedNotifications) => {
    setNotifications(updatedNotifications);

    localStorage.setItem(
      NOTIFICATIONS_KEY,
      JSON.stringify(updatedNotifications),
    );
  };

  // Save users
  const saveUsers = (updatedUsers) => {
    setUsers(updatedUsers);

    localStorage.setItem(USERS_KEY, JSON.stringify(updatedUsers));

    window.dispatchEvent(new Event("travelUsersUpdated"));
  };

  // Synchronize bookings and detect status changes
  // New booking notifications are created by UserDashboard.
  const checkBookingChanges = (updatedBookings) => {
    const previousBookings = bookingsRef.current;
    const newNotifications = [];

    updatedBookings.forEach((booking) => {
      const previousBooking = previousBookings.find(
        (item) => String(item.id) === String(booking.id),
      );

      if (
        previousBooking &&
        previousBooking.status !== booking.status
      ) {
        newNotifications.push({
          id: `${Date.now()}-${booking.id}-status`,
          message: `Booking ${booking.id} status changed to ${booking.status || "Pending"}.`,
          type: "status",
          read: false,
          createdAt: new Date().toISOString(),
        });
      }
    });

    bookingsRef.current = updatedBookings;
    setBookings(updatedBookings);

    if (newNotifications.length > 0) {
      setNotifications((previous) => {
        const updated = [...newNotifications, ...previous];

        localStorage.setItem(
          NOTIFICATIONS_KEY,
          JSON.stringify(updated),
        );

        return updated;
      });
    }
  };

  // Listen for changes
  useEffect(() => {
    const refreshAgents = () => {
      setTotalAgents(getAgentCount());
    };

    const refreshBookings = () => {
      checkBookingChanges(getSavedBookings());
    };

    const refreshUsers = () => {
      setUsers(getSavedUsers());
    };

    const refreshNotifications = () => {
      setNotifications(getSavedNotifications());
    };

    const handleStorage = (event) => {
      if (!event.key || event.key === AGENTS_KEY) {
        refreshAgents();
      }

      if (!event.key || event.key === BOOKINGS_KEY) {
        refreshBookings();
      }

      if (!event.key || event.key === USERS_KEY) {
        refreshUsers();
      }

      if (!event.key || event.key === NOTIFICATIONS_KEY) {
        refreshNotifications();
      }
    };

    window.addEventListener("travelAgentsUpdated", refreshAgents);
    window.addEventListener("travelBookingsUpdated", refreshBookings);
    window.addEventListener("travelUsersUpdated", refreshUsers);

    // Same-tab notification updates
    window.addEventListener(
      "adminNotificationsUpdated",
      refreshNotifications,
    );

    // Other-tab localStorage updates
    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener("travelAgentsUpdated", refreshAgents);
      window.removeEventListener("travelBookingsUpdated", refreshBookings);
      window.removeEventListener("travelUsersUpdated", refreshUsers);

      window.removeEventListener(
        "adminNotificationsUpdated",
        refreshNotifications,
      );

      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  // Search users
  const filteredUsers = users.filter((user) => {
    const name = String(user.name || "").toLowerCase();
    const email = String(user.email || "").toLowerCase();
    const searchText = search.toLowerCase();

    return name.includes(searchText) || email.includes(searchText);
  });

  // Reset user form
  const resetUserForm = () => {
    setNewUser({
      name: "",
      email: "",
      phone: "",
    });

    setEditUserId(null);
    setShowAddForm(false);
  };

  // Add user
  const handleAddUser = (e) => {
    e.preventDefault();

    const newId = users.length
      ? Math.max(...users.map((item) => Number(item.id) || 0)) + 1
      : 1;

    const updatedUsers = [
      ...users,
      {
        id: newId,
        ...newUser,
      },
    ];

    saveUsers(updatedUsers);
    resetUserForm();
  };

  // Edit user
  const handleEditUser = (e) => {
    e.preventDefault();

    const updatedUsers = users.map((user) =>
      user.id === editUserId ? { ...user, ...newUser } : user,
    );

    saveUsers(updatedUsers);
    resetUserForm();
  };

  // Delete user
  const handleDeleteUser = (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this user?",
    );

    if (confirmed) {
      const updatedUsers = users.filter((user) => user.id !== id);

      saveUsers(updatedUsers);
    }
  };

  // Mark one notification as read
  const markNotificationAsRead = (id) => {
    const updated = notifications.map((notification) =>
      notification.id === id
        ? { ...notification, read: true }
        : notification,
    );

    saveNotifications(updated);
  };

  // Mark all notifications as read
  const markAllAsRead = () => {
    const updated = notifications.map((notification) => ({
      ...notification,
      read: true,
    }));

    saveNotifications(updated);
  };

  // Clear all notifications
  const clearAllNotifications = () => {
    saveNotifications([]);
  };

  const unreadCount = notifications.filter(
    (notification) => !notification.read,
  ).length;

  // Revenue from confirmed bookings only
  const totalRevenue = bookings
    .filter((booking) => booking.status === "Confirmed")
    .reduce(
      (total, booking) => total + Number(booking.amount || 0),
      0,
    );

  // Dashboard cards
  const stats = [
    {
      title: "Total Users",
      value: users.length.toLocaleString("en-IN"),
      icon: "👥",
      color: "blue",
      page: "Users",
    },
    {
      title: "Total Agents",
      value: totalAgents.toLocaleString("en-IN"),
      icon: "💼",
      color: "purple",
      page: "Agents",
    },
    {
      title: "Total Bookings",
      value: bookings.length.toLocaleString("en-IN"),
      icon: "✈",
      color: "orange",
      page: "Bookings",
    },
    {
      title: "Total Revenue",
      value: `₹${totalRevenue.toLocaleString("en-IN")}`,
      icon: "₹",
      color: "green",
      page: "Reports",
    },
  ];

  const handleMenuClick = (name) => {
    setActivePage(name);
  };
  return (
    <div className="admin-layout">
      {/* Sidebar */}
      <aside className="admin-sidebar">
        <div className="admin-logo">✈ TravelMate</div>

        <div className="admin-profile">
          <div className="admin-avatar">A</div>

          <div>
            <h4>Administrator</h4>
            <p>Super Admin</p>
          </div>
        </div>

        <p className="menu-heading">MAIN MENU</p>

        <ul className="admin-menu">
          {menuItems.map((item) => (
            <li
              key={item.name}
              className={activePage === item.name ? "active-menu" : ""}
              onClick={() => handleMenuClick(item.name)}
            >
              <span>{item.icon}</span>
              {item.name}
            </li>
          ))}
        </ul>

        <button className="admin-logout" onClick={onLogout}>
          ⇥ Logout
        </button>
      </aside>

      {/* Main Content */}
      <main className="admin-main">
        {/* Topbar */}
        <header className="admin-topbar">
          <div>
            <h2>{activePage}</h2>
            <p>Welcome back, Administrator!</p>
          </div>

          <div className="admin-top-right">
            <div className="admin-notification-wrapper">
              <button
                type="button"
                className="admin-notification-button"
                onClick={() => setShowNotifications((previous) => !previous)}
                aria-label="Open notifications"
              >
                🔔

                {unreadCount > 0 && (
                  <span className="admin-notification-count">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="admin-notification-panel">
                  <div className="admin-notification-header">
                    <div>
                      <h3>Notifications</h3>
                      <p>{unreadCount} unread</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowNotifications(false)}
                      aria-label="Close notifications"
                    >
                      ×
                    </button>
                  </div>

                  <div className="admin-notification-actions">
                    <button
                      type="button"
                      onClick={markAllAsRead}
                      disabled={unreadCount === 0}
                    >
                      Mark all as read
                    </button>

                    <button
                      type="button"
                      onClick={clearAllNotifications}
                      disabled={notifications.length === 0}
                    >
                      Clear all
                    </button>
                  </div>

                  <div className="admin-notification-list">
                    {notifications.length === 0 ? (
                      <p className="admin-no-notifications">
                        No notifications yet.
                      </p>
                    ) : (
                      notifications.map((notification) => (
                        <button
                          type="button"
                          key={notification.id}
                          className={`admin-notification-item ${
                            notification.read ? "read" : "unread"
                          }`}
                          onClick={() =>
                            markNotificationAsRead(notification.id)
                          }
                        >
                          <span className="admin-notification-icon">
                            {notification.type === "new" ? "📩" : "🔔"}
                          </span>

                          <span className="admin-notification-message">
                            <span>{notification.message}</span>

                            <small>
                              {new Date(
                                notification.createdAt || notification.date,
                              ).toLocaleString("en-IN")}
                            </small>
                          </span>

                          {!notification.read && (
                            <span className="admin-unread-dot" />
                          )}
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="top-avatar">A</div>
            <span>Admin</span>
          </div>
        </header>

        {/* Dashboard */}
        {activePage === "Dashboard" && (
          <div className="dashboard-content">
            <div className="stats-container">
              {stats.map((stat) => (
                <div
                  className="stat-card"
                  key={stat.title}
                  role="button"
                  tabIndex={0}
                  onClick={() => setActivePage(stat.page)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      setActivePage(stat.page);
                    }
                  }}
                  title={`Open ${stat.page}`}
                >
                  <div className={`stat-icon ${stat.color}`}>
                    {stat.icon}
                  </div>

                  <div>
                    <p>{stat.title}</p>
                    <h2>{stat.value}</h2>
                  </div>
                </div>
              ))}
            </div>

            {/* Welcome Banner */}
            <div className="admin-banner">
              <div>
                <h2>Manage Your Travel Business</h2>
                <p>
                  Monitor bookings, manage agents and explore your travel
                  business performance.
                </p>
              </div>

              <span>🌍</span>
            </div>

            {/* Recent Bookings */}
            <div className="booking-section">
              <div className="section-title">
                <div>
                  <h3>Recent Bookings</h3>
                  <p>Latest customer travel bookings</p>
                </div>

                <button onClick={() => setActivePage("Bookings")}>
                  View All
                </button>
              </div>

              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Booking ID</th>
                      <th>Customer</th>
                      <th>Destination</th>
                      <th>Travel Date</th>
                      <th>Amount</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {bookings.slice(0, 5).map((booking) => (
                      <tr key={booking.id}>
                        <td>
                          {String(booking.id).startsWith("BK")
                            ? booking.id
                            : `BK${String(booking.id).padStart(3, "0")}`}
                        </td>

                        <td>{booking.customer || "Travel User"}</td>
                        <td>{booking.destination}</td>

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
                            className={`status ${(booking.status || "Pending").toLowerCase()}`}
                          >
                            {booking.status || "Pending"}
                          </span>
                        </td>
                      </tr>
                    ))}

                    {bookings.length === 0 && (
                      <tr>
                        <td colSpan="6">No bookings available.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Users Management */}
        {activePage === "Users" && (
          <div className="dashboard-content">
            <div className="booking-section">
              <div className="section-title">
                <div>
                  <h3>User Management</h3>
                  <p>Manage registered TravelMate users</p>
                </div>
              </div>

              <button
                className="add-user-btn"
                onClick={() => {
                  resetUserForm();
                  setShowAddForm(true);
                }}
              >
                + Add User
              </button>

              {showAddForm && (
                <form
                  className="add-user-form"
                  onSubmit={editUserId ? handleEditUser : handleAddUser}
                >
                  <h3>{editUserId ? "Edit User" : "Add New User"}</h3>

                  <input
                    type="text"
                    placeholder="Enter name"
                    value={newUser.name}
                    onChange={(e) =>
                      setNewUser({
                        ...newUser,
                        name: e.target.value,
                      })
                    }
                    required
                  />

                  <input
                    type="email"
                    placeholder="Enter email"
                    value={newUser.email}
                    onChange={(e) =>
                      setNewUser({
                        ...newUser,
                        email: e.target.value,
                      })
                    }
                    required
                  />

                  <input
                    type="tel"
                    placeholder="Enter phone number"
                    value={newUser.phone}
                    onChange={(e) =>
                      setNewUser({
                        ...newUser,
                        phone: e.target.value,
                      })
                    }
                    required
                  />

                  <button type="submit" className="add-user-btn">
                    {editUserId ? "Update User" : "Save User"}
                  </button>

                  <button
                    type="button"
                    className="cancel-btn"
                    onClick={resetUserForm}
                  >
                    Cancel
                  </button>
                </form>
              )}

              <input
                type="text"
                placeholder="Search users..."
                className="user-search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredUsers.map((user) => (
                      <tr key={user.id}>
                        <td>{user.id}</td>
                        <td>{user.name}</td>
                        <td>{user.email}</td>
                        <td>{user.phone}</td>

                        <td>
                          <button
                            className="edit-btn"
                            onClick={() => {
                              setEditUserId(user.id);

                              setNewUser({
                                name: user.name,
                                email: user.email,
                                phone: user.phone,
                              });

                              setShowAddForm(true);
                            }}
                          >
                            Edit
                          </button>

                          <button
                            className="delete-btn"
                            onClick={() => handleDeleteUser(user.id)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}

                    {filteredUsers.length === 0 && (
                      <tr>
                        <td colSpan="5">No users found.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Other Sections */}
        {activePage === "Agents" && <AgentManagement />}

        {activePage === "Bookings" && <BookingManagement />}

        {activePage === "Destinations" && <DestinationManagement />}

        {activePage === "Reports" && <ReportsManagement />}

        {activePage === "Settings" && <SettingsManagement />}
      </main>
    </div>
  );
}

export default AdminDashboard;