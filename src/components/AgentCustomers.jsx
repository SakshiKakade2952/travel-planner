import { useEffect, useState } from "react";
import "./AgentCustomers.css";

const STORAGE_KEY = "travelBookings";

function getBookings() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    const parsed = saved ? JSON.parse(saved) : [];

    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function AgentCustomers({ agentEmail = "" }) {
  const [bookings, setBookings] = useState(getBookings);
  const [search, setSearch] = useState("");

  const email = agentEmail.trim().toLowerCase();

  // Synchronize bookings
  useEffect(() => {
    const syncBookings = () => {
      setBookings(getBookings());
    };

    window.addEventListener("storage", syncBookings);
    window.addEventListener("travelBookingsUpdated", syncBookings);

    return () => {
      window.removeEventListener("storage", syncBookings);
      window.removeEventListener("travelBookingsUpdated", syncBookings);
    };
  }, []);

  // Get bookings assigned to logged-in agent
  const myBookings = bookings.filter((booking) => {
    const assignedEmail = (
      booking.agentEmail || ""
    ).trim().toLowerCase();

    return email !== "" && assignedEmail === email;
  });

  // Group bookings by customer
  const customerGroups = {};

  myBookings.forEach((booking) => {
    const customerName = (
      booking.customer || "Travel User"
    ).trim();

    const customerEmail = (
      booking.customerEmail || ""
    ).trim().toLowerCase();

    // Use email when available, otherwise use customer name.
    // Also merge older records with the same customer name.
    const nameKey = customerName.toLowerCase();
    const emailKey = customerEmail;

    let customerKey =
      (emailKey && customerGroups[`email:${emailKey}`])
        ? `email:${emailKey}`
        : customerGroups[`name:${nameKey}`]
        ? `name:${nameKey}`
        : emailKey
        ? `email:${emailKey}`
        : `name:${nameKey}`;

    if (!customerGroups[customerKey]) {
      customerGroups[customerKey] = {
        id: booking.id,
        name: customerName,
        email: customerEmail || "-",
        phone: booking.customerPhone || booking.phone || "-",
        destinations: [],
        totalBookings: 0,
        latestStatus: booking.status || "Pending",
        latestDate: booking.travelDate || booking.bookingDate || booking.date || "",
      };
    }

    const customer = customerGroups[customerKey];

    // Keep the available email and phone
    if (customer.email === "-" && customerEmail) {
      customer.email = customerEmail;
    }

    if (
      customer.phone === "-" &&
      (booking.customerPhone || booking.phone)
    ) {
      customer.phone = booking.customerPhone || booking.phone;
    }

    // Add destination only once
    const destination = booking.destination || "Unknown";

    if (!customer.destinations.includes(destination)) {
      customer.destinations.push(destination);
    }

    customer.totalBookings += 1;

    // Identify the latest booking
    const bookingDate =
      booking.travelDate || booking.bookingDate || booking.date || "";

    if (
      bookingDate &&
      (!customer.latestDate || bookingDate >= customer.latestDate)
    ) {
      customer.latestDate = bookingDate;
      customer.latestStatus = booking.status || "Pending";
    }
  });

  const customers = Object.values(customerGroups);

  // Summary
  const totalCustomers = customers.length;

  const confirmedBookings = myBookings.filter(
    (booking) => booking.status === "Confirmed"
  ).length;

  const pendingBookings = myBookings.filter(
    (booking) => booking.status === "Pending"
  ).length;

  const cancelledBookings = myBookings.filter(
    (booking) => booking.status === "Cancelled"
  ).length;

  // Search customers
  const filteredCustomers = customers.filter((customer) => {
    const value = search.trim().toLowerCase();

    return (
      customer.name.toLowerCase().includes(value) ||
      customer.email.toLowerCase().includes(value) ||
      customer.destinations.join(", ").toLowerCase().includes(value)
    );
  });

  return (
    <div className="agent-customers">

      {/* Header */}
      <div className="agent-customers-header">
        <h2>My Customers</h2>
        <p>View customers from your assigned travel bookings.</p>
      </div>

      {/* Summary Cards */}
      <div className="customer-summary">

        <div className="customer-summary-card">
          <h3>{totalCustomers}</h3>
          <p>Total Customers</p>
        </div>

        <div className="customer-summary-card">
          <h3>{myBookings.length}</h3>
          <p>Total Bookings</p>
        </div>

        <div className="customer-summary-card">
          <h3>{confirmedBookings}</h3>
          <p>Confirmed Bookings</p>
        </div>

        <div className="customer-summary-card">
          <h3>{pendingBookings}</h3>
          <p>Pending Bookings</p>
        </div>

        <div className="customer-summary-card">
          <h3>{cancelledBookings}</h3>
          <p>Cancelled Bookings</p>
        </div>

      </div>

      {/* Customer Table */}
      <div className="customers-table-container">

        <div className="customers-toolbar">
          <h3>Customer Details</h3>

          <input
            type="text"
            placeholder="Search name, email or destination..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="customers-table-wrapper">
          <table className="customers-table">

            <thead>
              <tr>
                <th>ID</th>
                <th>Customer Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Destinations</th>
                <th>Total Bookings</th>
                <th>Latest Status</th>
              </tr>
            </thead>

            <tbody>
              {email === "" ? (
                <tr>
                  <td colSpan="7">
                    Agent email is not available. Please log in again.
                  </td>
                </tr>
              ) : filteredCustomers.length > 0 ? (
                filteredCustomers.map((customer) => (
                  <tr key={customer.id}>
                    <td>{customer.id}</td>
                    <td>{customer.name}</td>
                    <td>{customer.email}</td>
                    <td>{customer.phone}</td>
                    <td>
                      <div className="customer-destinations">
                        {customer.destinations.map((destination) => (
                          <span key={destination}>
                            {destination}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td>{customer.totalBookings}</td>
                    <td>
                      <span
                        className={`customer-status ${customer.latestStatus.toLowerCase()}`}
                      >
                        {customer.latestStatus}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7">
                    No customers have been assigned to you yet.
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

export default AgentCustomers;