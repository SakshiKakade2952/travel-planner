import { useEffect, useMemo, useState } from "react";
import "./ReportsManagement.css";

const BOOKINGS_KEY = "travelBookings";
const USERS_KEY = "travelUsers";
const AGENTS_KEY = "travelAgents";

// Read LocalStorage
function readStorage(key) {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

// Format Currency
function formatCurrency(amount) {
  return Number(amount || 0).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  });
}

// Get Booking Date
function getBookingDate(booking) {
  return (
    booking.bookingDate ||
    booking.date ||
    booking.travelDate ||
    ""
  );
}

// Normalize Booking Status
function normalizeStatus(status = "") {
  const value = status.toLowerCase();

  if (value === "confirmed") return "Confirmed";
  if (value === "pending") return "Pending";

  if (value === "cancelled" || value === "canceled") {
    return "Cancelled";
  }

  return status || "Pending";
}

function ReportsManagement() {
  // Initial Data
  const [bookings, setBookings] = useState(() =>
    readStorage(BOOKINGS_KEY)
  );

  const [users, setUsers] = useState(() =>
    readStorage(USERS_KEY)
  );

  const [agents, setAgents] = useState(() =>
    readStorage(AGENTS_KEY)
  );

  // Filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  // Update Data
  const loadReports = () => {
    setBookings(readStorage(BOOKINGS_KEY));
    setUsers(readStorage(USERS_KEY));
    setAgents(readStorage(AGENTS_KEY));
  };

  // Listen for LocalStorage Updates
  useEffect(() => {
    const handleStorage = (event) => {
      if (
        !event.key ||
        [
          BOOKINGS_KEY,
          USERS_KEY,
          AGENTS_KEY,
        ].includes(event.key)
      ) {
        loadReports();
      }
    };

    window.addEventListener("storage", handleStorage);

    window.addEventListener(
      "travelBookingsUpdated",
      loadReports
    );

    window.addEventListener(
      "travelUsersUpdated",
      loadReports
    );

    window.addEventListener(
      "travelAgentsUpdated",
      loadReports
    );

    return () => {
      window.removeEventListener("storage", handleStorage);

      window.removeEventListener(
        "travelBookingsUpdated",
        loadReports
      );

      window.removeEventListener(
        "travelUsersUpdated",
        loadReports
      );

      window.removeEventListener(
        "travelAgentsUpdated",
        loadReports
      );
    };
  }, []);

  // Booking Status Counts
  const confirmed = bookings.filter(
    (booking) =>
      normalizeStatus(booking.status) === "Confirmed"
  ).length;

  const pending = bookings.filter(
    (booking) =>
      normalizeStatus(booking.status) === "Pending"
  ).length;

  const cancelled = bookings.filter(
    (booking) =>
      normalizeStatus(booking.status) === "Cancelled"
  ).length;

  // Calculate Revenue from Confirmed Bookings
  const totalRevenue = bookings
    .filter(
      (booking) =>
        normalizeStatus(booking.status) === "Confirmed"
    )
    .reduce(
      (total, booking) =>
        total + Number(booking.amount || 0),
      0
    );

  // Summary Cards
  const reports = [
    {
      title: "Total Bookings",
      value: bookings.length,
      icon: "📋",
      color: "blue",
    },
    {
      title: "Total Users",
      value: users.length,
      icon: "👥",
      color: "green",
    },
    {
      title: "Total Agents",
      value: agents.length,
      icon: "🧑‍💼",
      color: "orange",
    },
    {
      title: "Total Revenue",
      value: formatCurrency(totalRevenue),
      icon: "💰",
      color: "purple",
    },
  ];

  // Search and Filter Bookings
  const filteredBookings = useMemo(() => {
    return bookings
      .filter((booking) => {
        const customer = String(booking.customer || "");
        const destination = String(
          booking.destination || ""
        );
        const email = String(
          booking.customerEmail || ""
        );
        const id = String(booking.id || "");

        const searchText = search.toLowerCase();

        const matchesSearch =
          customer.toLowerCase().includes(searchText) ||
          destination.toLowerCase().includes(searchText) ||
          email.toLowerCase().includes(searchText) ||
          id.toLowerCase().includes(searchText);

        const status = normalizeStatus(booking.status);

        const matchesStatus =
          statusFilter === "All" ||
          status === statusFilter;

        const date = getBookingDate(booking);

        const matchesFromDate =
          !fromDate || (date && date >= fromDate);

        const matchesToDate =
          !toDate || (date && date <= toDate);

        return (
          matchesSearch &&
          matchesStatus &&
          matchesFromDate &&
          matchesToDate
        );
      })
      .sort((a, b) => {
        return (
          new Date(getBookingDate(b) || 0) -
          new Date(getBookingDate(a) || 0)
        );
      });
  }, [bookings, search, statusFilter, fromDate, toDate]);

  // Download CSV Report
  const downloadReport = () => {
    if (filteredBookings.length === 0) {
      alert("No booking data available to download.");
      return;
    }

    const headers = [
      "Booking ID",
      "Customer",
      "Email",
      "Destination",
      "Booking Date",
      "Travel Date",
      "Amount",
      "Status",
      "Agent",
    ];

    const rows = filteredBookings.map((booking) => [
      booking.id || "",
      booking.customer || "",
      booking.customerEmail || "",
      booking.destination || "",
      booking.bookingDate || booking.date || "",
      booking.travelDate || "",
      booking.amount || 0,
      normalizeStatus(booking.status),
      booking.agentName || "",
    ]);

    const csvContent = [headers, ...rows]
      .map((row) =>
        row
          .map((value) =>
            `"${String(value).replace(/"/g, '""')}"`
          )
          .join(",")
      )
      .join("\n");

    const blob = new Blob(
      ["\uFEFF" + csvContent],
      { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "TravelMate_Booking_Report.csv";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  // Clear Filters
  const clearFilters = () => {
    setSearch("");
    setStatusFilter("All");
    setFromDate("");
    setToDate("");
  };

  return (
    <div className="reports-management">

      {/* Header */}
      <div className="reports-header">
        <div>
          <h2>Reports Management</h2>
          <p>
            View travel business reports and booking summaries.
          </p>
        </div>

        <button
          className="report-download-button"
          onClick={downloadReport}
        >
          ⬇ Download Report
        </button>
      </div>

      {/* Summary Cards */}
      <div className="reports-cards">
        {reports.map((report, index) => (
          <div className="report-card" key={index}>
            <div className={`report-icon ${report.color}`}>
              {report.icon}
            </div>

            <div>
              <p>{report.title}</p>
              <h3>{report.value}</h3>
            </div>
          </div>
        ))}
      </div>

      {/* Booking Status Summary */}
      <div className="booking-summary">
        <h3>Booking Status Summary</h3>

        <div className="status-cards">
          <div className="status-card confirmed">
            <h2>{confirmed}</h2>
            <p>Confirmed</p>
          </div>

          <div className="status-card pending">
            <h2>{pending}</h2>
            <p>Pending</p>
          </div>

          <div className="status-card cancelled">
            <h2>{cancelled}</h2>
            <p>Cancelled</p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="report-filters">
        <h3>Booking Report Filters</h3>

        <div className="report-filter-grid">
          <input
            type="text"
            placeholder="Search customer, destination, ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value)
            }
          >
            <option value="All">All Status</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Pending">Pending</option>
            <option value="Cancelled">Cancelled</option>
          </select>

          <input
            type="date"
            aria-label="From date"
            value={fromDate}
            max={toDate || undefined}
            onChange={(e) => setFromDate(e.target.value)}
          />

          <input
            type="date"
            aria-label="To date"
            value={toDate}
            min={fromDate || undefined}
            onChange={(e) => setToDate(e.target.value)}
          />

          <button
            type="button"
            className="report-clear-button"
            onClick={clearFilters}
          >
            Clear Filters
          </button>
        </div>
      </div>

      {/* Recent Booking Report */}
      <div className="report-table-container">

        <div className="report-table-header">
          <div>
            <h3>Recent Booking Report</h3>
            <p>
              Showing {filteredBookings.length} of{" "}
              {bookings.length} bookings
            </p>
          </div>
        </div>

        <table className="report-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Customer</th>
              <th>Email</th>
              <th>Destination</th>
              <th>Booking Date</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Agent</th>
            </tr>
          </thead>

          <tbody>
            {filteredBookings.length > 0 ? (
              filteredBookings.map((booking, index) => {
                const status = normalizeStatus(
                  booking.status
                );

                return (
                  <tr key={booking.id || index}>
                    <td>{booking.id || index + 1}</td>

                    <td>
                      {booking.customer || "N/A"}
                    </td>

                    <td>
                      {booking.customerEmail || "N/A"}
                    </td>

                    <td>
                      {booking.destination || "N/A"}
                    </td>

                    <td>
                      {getBookingDate(booking) || "N/A"}
                    </td>

                    <td>
                      {formatCurrency(booking.amount)}
                    </td>

                    <td>
                      <span
                        className={`report-status ${status.toLowerCase()}`}
                      >
                        {status}
                      </span>
                    </td>

                    <td>
                      {booking.agentName || "Not Assigned"}
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan="8" className="report-empty">
                  No booking records found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

    </div>
  );
}

export default ReportsManagement;