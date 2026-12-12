import { useEffect, useRef, useState } from "react";
import "./UserDashboard.css";

import UserBookings from "./UserBookings";
import UserDestinations from "./UserDestinations";
import UserTravelRequests from "./UserTravelRequests";
import ChangePassword from "./ChangePassword";

const BOOKINGS_KEY = "travelBookings";
const USERS_KEY = "travelUsers";
const ADMIN_NOTIFICATIONS_KEY = "adminNotifications";

const defaultBookings = [
  {
    id: 1,
    customer: "Travel User",
    destination: "Goa",
    bookingDate: "2026-11-20",
    amount: 15000,
    status: "Confirmed",
  },
  {
    id: 2,
    customer: "Travel User",
    destination: "Manali",
    bookingDate: "2026-11-21",
    amount: 22000,
    status: "Pending",
  },
  {
    id: 3,
    customer: "Travel User",
    destination: "Kerala",
    bookingDate: "2026-11-22",
    amount: 18000,
    status: "Cancelled",
  },
];

function normalizeEmail(value) {
  return String(value || "").trim().toLowerCase();
}

function getTodayDate() {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatDate(date) {
  if (!date) return "-";

  return new Date(date + "T00:00:00").toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function getSavedBookings() {
  const savedBookings = localStorage.getItem(BOOKINGS_KEY);

  if (savedBookings !== null) {
    try {
      const parsedBookings = JSON.parse(savedBookings);
      return Array.isArray(parsedBookings) ? parsedBookings : [];
    } catch {
      return [];
    }
  }

  localStorage.setItem(BOOKINGS_KEY, JSON.stringify(defaultBookings));
  return defaultBookings;
}

function getSavedProfile(userEmail) {
  try {
    const savedUsers = JSON.parse(localStorage.getItem(USERS_KEY) || "[]");

    const currentUser = savedUsers.find(
      (user) =>
        normalizeEmail(user.loginEmail || user.email) ===
        normalizeEmail(userEmail)
    );

    if (currentUser) {
      return {
        name: currentUser.name || "",
        email: currentUser.email || userEmail || "",
        phone: currentUser.phone || "",
      };
    }
  } catch {
    console.error("Unable to load user profile.");
  }

  return {
    name: "Travel User",
    email: userEmail || "",
    phone: "",
  };
}

function getSavedNotifications(notificationKey) {
  try {
    const savedNotifications = JSON.parse(
      localStorage.getItem(notificationKey) || "[]"
    );

    return Array.isArray(savedNotifications) ? savedNotifications : [];
  } catch {
    return [];
  }
}

// Send booking notification to every Agent
function sendAgentBookingNotifications(newBooking, profile, destination) {
  try {
    const savedAgents = JSON.parse(
      localStorage.getItem("travelAgents") || "[]"
    );

    const allAgents = Array.isArray(savedAgents)
      ? [...savedAgents]
      : [];

    // Add default demo Agent if it is not registered
    const defaultAgentExists = allAgents.some(
      (agent) =>
        normalizeEmail(agent.email) === "agent123@gmail.com"
    );

    if (!defaultAgentExists) {
      allAgents.push({
        id: "default-agent",
        name: "Default Agent",
        email: "agent123@gmail.com",
      });
    }

    // Send notification to all Agents
    allAgents.forEach((agent) => {
      const agentEmail = normalizeEmail(agent.email);

      if (!agentEmail) return;

      const notificationKey = `agentNotifications_${agentEmail}`;

      let agentNotifications;

      try {
        const savedNotifications = JSON.parse(
          localStorage.getItem(notificationKey) || "[]"
        );

        agentNotifications = Array.isArray(savedNotifications)
          ? savedNotifications
          : [];
      } catch {
        agentNotifications = [];
      }

      const notification = {
        id: `${Date.now()}-${newBooking.id}-${agentEmail}`,
        sender: "User",
        title: "New Booking Request",
        message: `${profile.name} submitted a booking for ${destination.name}. Booking ID: ${newBooking.id}. Waiting for agent assignment.`,
        bookingId: newBooking.id,
        createdAt: new Date().toISOString(),
        read: false,
      };

      localStorage.setItem(
        notificationKey,
        JSON.stringify([
          notification,
          ...agentNotifications,
        ])
      );
    });

    window.dispatchEvent(
      new Event("agentNotificationsUpdated")
    );
  } catch (error) {
    console.error("Unable to send Agent notifications:", error);
  }
}

function UserDashboard({ onLogout, userEmail = "" }) {
  const [activePage, setActivePage] = useState("Dashboard");

  const [bookings, setBookings] = useState(getSavedBookings);

  const [profile, setProfile] = useState(() =>
    getSavedProfile(userEmail)
  );

  const [search, setSearch] = useState("");
  const [bookingFilter, setBookingFilter] = useState("All");
  const [selectedDestination, setSelectedDestination] = useState(null);
  const [selectedTravelDate, setSelectedTravelDate] = useState("");
  const [selectedTrip, setSelectedTrip] = useState(null);

  const notificationKey = `travelNotifications_${normalizeEmail(
    userEmail || "guest"
  )}`;

  const [notifications, setNotifications] = useState(() =>
    getSavedNotifications(notificationKey)
  );

  const [showNotifications, setShowNotifications] = useState(false);

  const previousBookingsRef = useRef(bookings);

  const todayDate = getTodayDate();

  const unreadCount = notifications.filter(
    (notification) => !notification.read
  ).length;

  const destinations = [
    {
      id: 1,
      name: "Goa",
      country: "India",
      price: 15000,
      duration: "4 Days",
      description: "Enjoy beautiful beaches and nightlife.",
      image:
        "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=600",
    },
    {
      id: 2,
      name: "Manali",
      country: "India",
      price: 22000,
      duration: "5 Days",
      description: "Explore mountains and beautiful snowfall.",
      image:
        "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=600",
    },
    {
      id: 3,
      name: "Kerala",
      country: "India",
      price: 18000,
      duration: "6 Days",
      description: "Enjoy greenery and beautiful backwaters.",
      image:
        "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=600",
    },
  ];

  // Add user notification
  const addNotification = (title, message, bookingId, type) => {
    const newNotification = {
      id: `${Date.now()}-${Math.random()}`,
      title,
      message,
      bookingId,
      type,
      date: new Date().toISOString(),
      read: false,
    };

    setNotifications((previous) => [
      newNotification,
      ...previous,
    ]);
  };

  // Save user notifications
  useEffect(() => {
    localStorage.setItem(
      notificationKey,
      JSON.stringify(notifications)
    );
  }, [notifications, notificationKey]);

  // Mark one notification as read
  const markAsRead = (id) => {
    setNotifications((previous) =>
      previous.map((notification) =>
        notification.id === id
          ? { ...notification, read: true }
          : notification
      )
    );
  };

  // Mark all notifications as read
  const markAllAsRead = () => {
    setNotifications((previous) =>
      previous.map((notification) => ({
        ...notification,
        read: true,
      }))
    );
  };

  // Delete notification
  const deleteNotification = (id) => {
    setNotifications((previous) =>
      previous.filter((notification) => notification.id !== id)
    );
  };

  // Synchronize bookings
  useEffect(() => {
    const syncBookings = () => {
      try {
        const savedBookings = localStorage.getItem(BOOKINGS_KEY);

        if (savedBookings === null) return;

        const parsedBookings = JSON.parse(savedBookings);

        const updatedBookings = Array.isArray(parsedBookings)
          ? parsedBookings
          : [];

        const previousBookings = previousBookingsRef.current;

        updatedBookings.forEach((updatedBooking) => {
          const previousBooking = previousBookings.find(
            (booking) =>
              String(booking.id) === String(updatedBooking.id)
          );

          if (
            previousBooking &&
            previousBooking.status !== updatedBooking.status
          ) {
            const belongsToUser =
              updatedBooking.customerEmail &&
              userEmail &&
              normalizeEmail(updatedBooking.customerEmail) ===
                normalizeEmail(userEmail);

            const isLegacyBooking =
              !updatedBooking.customerEmail &&
              (
                updatedBooking.customer === profile.name ||
                updatedBooking.customer === "Travel User"
              );

            if (belongsToUser || isLegacyBooking) {
              const status = updatedBooking.status || "Pending";

              addNotification(
                `Booking ${status}`,
                `Your booking for ${updatedBooking.destination} is now ${status}.`,
                updatedBooking.id,
                status.toLowerCase()
              );
            }
          }
        });

        previousBookingsRef.current = updatedBookings;
        setBookings(updatedBookings);

        setSelectedTrip((previousTrip) => {
          if (!previousTrip) return null;

          return (
            updatedBookings.find(
              (booking) =>
                String(booking.id) === String(previousTrip.id)
            ) || null
          );
        });
      } catch {
        console.error("Unable to synchronize bookings.");
      }
    };

    window.addEventListener("storage", syncBookings);
    window.addEventListener("travelBookingsUpdated", syncBookings);

    return () => {
      window.removeEventListener("storage", syncBookings);
      window.removeEventListener("travelBookingsUpdated", syncBookings);
    };
  }, [userEmail, profile.name]);

  // Synchronize profile
  useEffect(() => {
    const syncProfile = () => {
      setProfile(getSavedProfile(userEmail));
    };

    window.addEventListener("travelUsersUpdated", syncProfile);
    window.addEventListener("storage", syncProfile);

    return () => {
      window.removeEventListener("travelUsersUpdated", syncProfile);
      window.removeEventListener("storage", syncProfile);
    };
  }, [userEmail]);

  // Logged-in user's bookings
  const myBookings = bookings.filter((booking) => {
    if (booking.customerEmail && userEmail) {
      return (
        normalizeEmail(booking.customerEmail) ===
        normalizeEmail(userEmail)
      );
    }

    return (
      booking.customer === profile.name ||
      booking.customer === "Travel User"
    );
  });

  // Dashboard statistics
  const totalBookings = myBookings.length;

  const confirmedBookings = myBookings.filter(
    (booking) => booking.status === "Confirmed"
  ).length;

  const pendingBookings = myBookings.filter(
    (booking) => booking.status === "Pending"
  ).length;

  const cancelledBookings = myBookings.filter(
    (booking) => booking.status === "Cancelled"
  ).length;

  // Recent bookings
  const recentBookings = [...myBookings]
    .sort(
      (a, b) =>
        new Date(b.bookingDate || 0) -
        new Date(a.bookingDate || 0)
    )
    .slice(0, 5);

  // Upcoming trips
  const upcomingTrips = [...myBookings]
    .filter(
      (booking) =>
        booking.travelDate &&
        booking.status !== "Cancelled" &&
        booking.travelDate >= todayDate
    )
    .sort(
      (a, b) =>
        new Date(a.travelDate) - new Date(b.travelDate)
    );

  // Search destinations
  const filteredDestinations = destinations.filter((destination) =>
    destination.name.toLowerCase().includes(search.toLowerCase())
  );

  // View trip details
  const handleViewTrip = (trip) => {
    setSelectedTrip(trip);
    setActivePage("Trip Details");
  };

  // Create booking
  const handleBooking = (destination) => {
    if (!selectedTravelDate) {
      alert("Please select your travel date.");
      return;
    }

    if (selectedTravelDate < todayDate) {
      alert("Please select a future travel date.");
      return;
    }

    const newId =
      bookings.length > 0
        ? Math.max(
            ...bookings.map(
              (booking) => Number(booking.id) || 0
            )
          ) + 1
        : 1;

    const newBooking = {
      id: newId,
      customer: profile.name,
      customerEmail: normalizeEmail(userEmail),
      destination: destination.name,
      bookingDate: todayDate,
      travelDate: selectedTravelDate,
      amount: destination.price,
      status: "Pending",
    };

    const updatedBookings = [...bookings, newBooking];

    previousBookingsRef.current = updatedBookings;
    setBookings(updatedBookings);

    // Save booking
    localStorage.setItem(
      BOOKINGS_KEY,
      JSON.stringify(updatedBookings)
    );

    // Notify all Agents
    sendAgentBookingNotifications(
      newBooking,
      profile,
      destination
    );

    // Add user notification
    addNotification(
      "Booking Request Submitted",
      `Your booking for ${destination.name} has been submitted and is Pending.`,
      newBooking.id,
      "pending"
    );

    // Admin notification
    try {
      const savedAdminNotifications = JSON.parse(
        localStorage.getItem(ADMIN_NOTIFICATIONS_KEY) || "[]"
      );

      const adminNotification = {
        id: `${Date.now()}-${newBooking.id}`,
        title: "New Booking Received",
        message: `${profile.name} has booked ${destination.name}. Booking ID: ${newBooking.id}`,
        bookingId: newBooking.id,
        customer: profile.name,
        customerEmail: normalizeEmail(userEmail),
        destination: destination.name,
        type: "new",
        date: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        read: false,
      };

      const updatedAdminNotifications = [
        adminNotification,
        ...(Array.isArray(savedAdminNotifications)
          ? savedAdminNotifications
          : []),
      ];

      localStorage.setItem(
        ADMIN_NOTIFICATIONS_KEY,
        JSON.stringify(updatedAdminNotifications)
      );

      window.dispatchEvent(
        new Event("adminNotificationsUpdated")
      );
    } catch (error) {
      console.error("Unable to save admin notification:", error);
    }

    // Synchronize bookings
    window.dispatchEvent(
      new Event("travelBookingsUpdated")
    );

    setSelectedDestination(null);
    setSelectedTravelDate("");
    setActivePage("My Bookings");

    alert("Your booking request has been submitted!");
  };

  // Profile input
  const handleProfileChange = (e) => {
    const { name, value } = e.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Save profile
  const handleSaveProfile = (e) => {
    e.preventDefault();

    if (!profile.name.trim()) {
      alert("Please enter your full name.");
      return;
    }

    if (!profile.email.trim()) {
      alert("Please enter your email.");
      return;
    }

    let savedUsers;

    try {
      const parsedUsers = JSON.parse(
        localStorage.getItem(USERS_KEY) || "[]"
      );

      savedUsers = Array.isArray(parsedUsers)
        ? parsedUsers
        : [];
    } catch {
      savedUsers = [];
    }

    const emailExists = savedUsers.some(
      (user) =>
        normalizeEmail(user.email) ===
          normalizeEmail(profile.email) &&
        normalizeEmail(user.loginEmail || user.email) !==
          normalizeEmail(userEmail)
    );

    if (emailExists) {
      alert("This email is already registered with another user.");
      return;
    }

    const existingUserIndex = savedUsers.findIndex(
      (user) =>
        normalizeEmail(user.loginEmail || user.email) ===
        normalizeEmail(userEmail)
    );

    let updatedUsers;

    if (existingUserIndex !== -1) {
      updatedUsers = savedUsers.map((user, index) =>
        index === existingUserIndex
          ? {
              ...user,
              name: profile.name.trim(),
              email: profile.email.trim(),
              phone: profile.phone.trim(),
              loginEmail: normalizeEmail(userEmail),
            }
          : user
      );
    } else {
      const newId =
        savedUsers.length > 0
          ? Math.max(
              ...savedUsers.map(
                (user) => Number(user.id) || 0
              )
            ) + 1
          : 1;

      updatedUsers = [
        ...savedUsers,
        {
          id: newId,
          name: profile.name.trim(),
          email: profile.email.trim(),
          phone: profile.phone.trim(),
          loginEmail: normalizeEmail(userEmail),
        },
      ];
    }

    localStorage.setItem(
      USERS_KEY,
      JSON.stringify(updatedUsers)
    );

    window.dispatchEvent(
      new Event("travelUsersUpdated")
    );

    alert("Profile updated successfully!");
  };

  return (
    <div className="user-dashboard">

      {/* SIDEBAR */}
      <aside className="user-sidebar">
        <h2>Travel Planner</h2>

        <div className="user-menu">
          {[
            "Dashboard",
            "Explore Destinations",
            "My Bookings",
            "My Travel Requests",
            "Destinations",
            "My Profile",
          ].map((item) => (
            <button
              key={item}
              className={activePage === item ? "active" : ""}
              onClick={() => {
                setActivePage(item);
                setSelectedDestination(null);
                setSelectedTrip(null);
              }}
            >
              {item}
            </button>
          ))}

          <button
            className="user-logout"
            onClick={onLogout}
          >
            Logout
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="user-main">

        {/* TOPBAR */}
        <header className="user-topbar">
          <h3>{activePage}</h3>

          <div className="user-topbar-right">

            {/* USER NOTIFICATIONS */}
            <div className="notification-container">
              <button
                className="notification-bell"
                onClick={() =>
                  setShowNotifications((previous) => !previous)
                }
                title="Notifications"
                aria-label="Open notifications"
              >
                🔔

                {unreadCount > 0 && (
                  <span className="notification-count">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="notification-dropdown">

                  <div className="notification-header">
                    <div>
                      <h3>Notifications</h3>
                      <p>{unreadCount} unread messages</p>
                    </div>

                    <button
                      className="notification-close"
                      onClick={() => setShowNotifications(false)}
                    >
                      ×
                    </button>
                  </div>

                  {notifications.length > 0 && (
                    <button
                      className="mark-all-read-btn"
                      onClick={markAllAsRead}
                    >
                      Mark All as Read
                    </button>
                  )}

                  <div className="notification-list">
                    {notifications.length > 0 ? (
                      notifications.map((notification) => (
                        <div
                          key={notification.id}
                          className={`notification-item ${
                            notification.read ? "read" : "unread"
                          }`}
                        >
                          <div className="notification-item-content">

                            <div className="notification-item-heading">
                              <strong>{notification.title}</strong>

                              {!notification.read && (
                                <span className="notification-dot"></span>
                              )}
                            </div>

                            <p>{notification.message}</p>

                            <small>
                              {new Date(
                                notification.date
                              ).toLocaleString("en-IN")}
                            </small>

                            <div className="notification-actions">

                              {!notification.read && (
                                <button
                                  onClick={() =>
                                    markAsRead(notification.id)
                                  }
                                >
                                  Mark as Read
                                </button>
                              )}

                              <button
                                className="notification-delete"
                                onClick={() =>
                                  deleteNotification(notification.id)
                                }
                              >
                                Delete
                              </button>

                              {notification.bookingId && (
                                <button
                                  onClick={() => {
                                    setBookingFilter("All");
                                    setActivePage("My Bookings");
                                    setShowNotifications(false);
                                  }}
                                >
                                  View Booking
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="no-notifications">
                        <span>🔔</span>
                        <p>No notifications yet.</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <span>Welcome, {profile.name}</span>
          </div>
        </header>

        {/* DASHBOARD */}
        {activePage === "Dashboard" && (
          <section className="user-overview">

            <div className="dashboard-welcome">
              <div>
                <p className="dashboard-tag">USER DASHBOARD</p>

                <h2>
                  Welcome back, {profile.name || "Traveler"}! 👋
                </h2>

                <p>
                  Manage your bookings and discover your next destination.
                </p>
              </div>
            </div>

            {/* STATISTICS */}
            <div className="user-stats">

              <div className="user-stat-card">
                <span>🎫</span>
                <h3>{totalBookings}</h3>
                <p>Total Bookings</p>
              </div>

              <div className="user-stat-card">
                <span>✅</span>
                <h3>{confirmedBookings}</h3>
                <p>Confirmed Bookings</p>
              </div>

              <div className="user-stat-card">
                <span>⏳</span>
                <h3>{pendingBookings}</h3>
                <p>Pending Bookings</p>
              </div>

              <div className="user-stat-card">
                <span>❌</span>
                <h3>{cancelledBookings}</h3>
                <p>Cancelled Bookings</p>
              </div>
            </div>

            {/* EXPLORE BANNER */}
            <div className="user-banner">
              <div>
                <h2>Explore More, Travel Better!</h2>

                <p>
                  Discover amazing destinations and plan your next journey.
                </p>

                <button
                  onClick={() =>
                    setActivePage("Explore Destinations")
                  }
                >
                  Explore Destinations
                </button>
              </div>

              <span>✈️</span>
            </div>

            {/* RECENT BOOKINGS */}
            <div className="recent-bookings-section">
              <div className="section-heading">
                <h2>Recent Bookings</h2>

                <button
                  onClick={() => setActivePage("My Bookings")}
                >
                  View All
                </button>
              </div>

              <div className="user-table-container">
                <table className="user-table">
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
                    {recentBookings.length > 0 ? (
                      recentBookings.map((booking) => (
                        <tr key={booking.id}>
                          <td>{booking.id}</td>
                          <td>{booking.customer || profile.name}</td>
                          <td>{booking.destination}</td>
                          <td>
                            {booking.travelDate ||
                              booking.bookingDate ||
                              "-"}
                          </td>
                          <td>
                            <span
                              className={`booking-status ${(
                                booking.status || "Pending"
                              ).toLowerCase()}`}
                            >
                              {booking.status || "Pending"}
                            </span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="5">
                          No bookings available.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* UPCOMING TRIPS */}
            <div className="upcoming-trips">
              <div className="upcoming-trips-header">
                <h2>Upcoming Trips</h2>
                <p>Your confirmed and pending future trips.</p>
              </div>

              <div className="upcoming-trips-grid">
                {upcomingTrips.length > 0 ? (
                  upcomingTrips.map((trip) => (
                    <div
                      className="upcoming-trip-card"
                      key={trip.id}
                    >
                      <h3>{trip.destination}</h3>

                      <p>
                        <strong>Travel Date:</strong>{" "}
                        {formatDate(trip.travelDate)}
                      </p>

                      <p>
                        <strong>Status:</strong> {trip.status}
                      </p>

                      <button
                        onClick={() => handleViewTrip(trip)}
                      >
                        View Details
                      </button>
                    </div>
                  ))
                ) : (
                  <p>
                    No upcoming trips. Book your next trip today!
                  </p>
                )}
              </div>
            </div>
          </section>
        )}

        {/* TRIP DETAILS */}
        {activePage === "Trip Details" && selectedTrip && (
          <section className="trip-details-section">
            <div className="trip-details-card">

              <div className="trip-details-heading">
                <h2>Trip Details</h2>
                <p>Complete information about your booking.</p>
              </div>

              <div className="trip-details-content">

                <div className="trip-detail-item">
                  <span>Booking ID</span>
                  <strong>#{selectedTrip.id}</strong>
                </div>

                <div className="trip-detail-item">
                  <span>Customer Name</span>
                  <strong>
                    {selectedTrip.customer || profile.name}
                  </strong>
                </div>

                <div className="trip-detail-item">
                  <span>Customer Email</span>
                  <strong>
                    {selectedTrip.customerEmail || userEmail || "-"}
                  </strong>
                </div>

                <div className="trip-detail-item">
                  <span>Destination</span>
                  <strong>
                    {selectedTrip.destination || "-"}
                  </strong>
                </div>

                <div className="trip-detail-item">
                  <span>Travel Date</span>
                  <strong>
                    {formatDate(selectedTrip.travelDate)}
                  </strong>
                </div>

                <div className="trip-detail-item">
                  <span>Booking Date</span>
                  <strong>
                    {formatDate(selectedTrip.bookingDate)}
                  </strong>
                </div>

                <div className="trip-detail-item">
                  <span>Booking Amount</span>
                  <strong>
                    ₹{Number(
                      selectedTrip.amount || 0
                    ).toLocaleString("en-IN")}
                  </strong>
                </div>

              <div className="trip-detail-item">
                  <span>Booking Status</span>
                  <strong>
                    {selectedTrip.status || "Pending"}
                  </strong>
                </div>
              </div>

              <div className="trip-details-footer">
                <button
                  onClick={() => {
                    setSelectedTrip(null);
                    setActivePage("Dashboard");
                  }}
                >
                  Back to Dashboard
                </button>

                <button
                  onClick={() => setActivePage("My Bookings")}
                >
                  View All Bookings
                </button>
              </div>
              </div>
          </section>
        )}

        {/* EXPLORE DESTINATIONS */}
        {activePage === "Explore Destinations" && (
          <section className="explore-section">

            <div className="explore-header">
              <h2>Explore Destinations</h2>
              <p>
                Choose your favourite destination and book your trip.
              </p>
            </div>

            <input
              type="text"
              className="destination-search"
              placeholder="Search destination..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <div className="destination-grid">
              {filteredDestinations.map((destination) => (
                <div
                  className="destination-card"
                  key={destination.id}
                >
                  <img
                    src={destination.image}
                    alt={destination.name}
                  />

                  <div className="destination-card-content">
                    <h3>{destination.name}</h3>
                    <p>{destination.country}</p>
                    <p>{destination.description}</p>

                    <p>
                      <strong>Duration:</strong>{" "}
                      {destination.duration}
                    </p>

                    <h4>
                      ₹{destination.price.toLocaleString("en-IN")}
                    </h4>

                    <button
                      onClick={() => {
                        setSelectedDestination(destination);
                        setSelectedTravelDate("");
                      }}
                    >
                      Book Now
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {filteredDestinations.length === 0 && (
              <p>No destinations found.</p>
            )}

            {/* BOOKING MODAL */}
            {selectedDestination && (
              <div
                className="booking-modal-overlay"
                onClick={() => {
                  setSelectedDestination(null);
                  setSelectedTravelDate("");
                }}
              >
                <div
                  className="booking-modal"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    className="booking-modal-close"
                    onClick={() => {
                      setSelectedDestination(null);
                      setSelectedTravelDate("");
                    }}
                  >
                    &times;
                  </button>

                  <div className="booking-modal-header">
                    <span>✈️</span>
                    <h2>Book {selectedDestination.name}</h2>
                    <p>
                      Plan your next memorable journey!
                    </p>
                  </div>

                  <div className="booking-modal-details">
                    <h3>
                      Price: ₹
                      {selectedDestination.price.toLocaleString("en-IN")}
                    </h3>

                    <div className="travel-date-input">
                      <label>Select Travel Date</label>

                      <input
                        type="date"
                        min={getTodayDate()}
                        value={selectedTravelDate}
                        onChange={(e) =>
                          setSelectedTravelDate(e.target.value)
                        }
                      />
                    </div>
                  </div>
                  <div className="booking-modal-actions">
                    <button
                      className="confirm-booking-btn"
                      onClick={() =>
                        handleBooking(selectedDestination)
                      }
                    >
                      Confirm Booking
                    </button>

                    <button
                      className="cancel-booking-btn"
                      onClick={() => {
                        setSelectedDestination(null);
                        setSelectedTravelDate("");
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}
          </section>
        )}

        {/* MY BOOKINGS */}
        {activePage === "My Bookings" && (
          <section className="user-page-section">
            <UserBookings
              userEmail={userEmail}
              userName={profile.name}
              initialFilter={bookingFilter}
            />
          </section>
        )}

        {/* MY TRAVEL REQUESTS */}
        {activePage === "My Travel Requests" && (
          <section className="user-page-section">
            <UserTravelRequests userEmail={userEmail} />
          </section>
        )}

        {/* DESTINATIONS */}
        {activePage === "Destinations" && (
          <section className="user-page-section">
            <UserDestinations />
          </section>
        )}

        {/* MY PROFILE */}
        {activePage === "My Profile" && (
          <section className="profile-section">
            <div className="profile-card">
              <h2>My Profile</h2>
              <p>
                View and update your personal information.
              </p>

              <form onSubmit={handleSaveProfile}>

                <div className="profile-form-group">
                  <label>Full Name</label>

                  <input
                    type="text"
                    name="name"
                    placeholder="Enter your full name"
                    value={profile.name}
                    onChange={handleProfileChange}
                  />
                </div>

                <div className="profile-form-group">
                  <label>Email Address</label>

                  <input
                    type="email"
                    name="email"
                    placeholder="Enter your email"
                    value={profile.email}
                    onChange={handleProfileChange}
                  />
                </div>

                <div className="profile-form-group">
                  <label>Phone Number</label>

                  <input
                    type="tel"
                    name="phone"
                    placeholder="Enter your phone number"
                    value={profile.phone}
                    onChange={handleProfileChange}
                  />
                </div>

                <button type="submit">
                  Save Profile
                </button>
              </form>

              <div className="change-password-section">
                <h3>Change Password</h3>
                <ChangePassword />
              </div>
            </div>
          </section>
        )}

      </main>
    </div>
  );

}

export default UserDashboard;