import { useEffect, useState } from "react";
import "./UserBookings.css";

const STORAGE_KEY = "travelBookings";

const defaultBookings = [
  {
    id: 1,
    customer: "Travel User",
    destination: "Goa",
    bookingDate: "2026-11-20",
    travelDate: "2026-12-15",
    amount: 15000,
    status: "Confirmed",
  },
  {
    id: 2,
    customer: "Travel User",
    destination: "Manali",
    bookingDate: "2026-11-21",
    travelDate: "2026-12-20",
    amount: 22000,
    status: "Pending",
  },
  {
    id: 3,
    customer: "Travel User",
    destination: "Kerala",
    bookingDate: "2026-11-22",
    travelDate: "2026-12-25",
    amount: 18000,
    status: "Cancelled",
  },
];

// Get bookings from localStorage
function getInitialBookings() {
  const savedBookings = localStorage.getItem(STORAGE_KEY);

  if (savedBookings !== null) {
    try {
      const parsedBookings = JSON.parse(savedBookings);
      return Array.isArray(parsedBookings) ? parsedBookings : [];
    } catch {
      return [];
    }
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultBookings));
  return defaultBookings;
}

// Prevent HTML characters from breaking receipt content
function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function UserBookings({
  userEmail = "",
  userName = "",
  initialFilter = "All",
}) {
  const [bookings, setBookings] = useState(getInitialBookings);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState(initialFilter);
  const [selectedBooking, setSelectedBooking] = useState(null);

  // Sync bookings from other dashboards
  useEffect(() => {
    const syncBookings = () => {
      try {
        const savedBookings = localStorage.getItem(STORAGE_KEY);

        if (savedBookings !== null) {
          const parsedBookings = JSON.parse(savedBookings);
          const updatedBookings = Array.isArray(parsedBookings)
            ? parsedBookings
            : [];

          setBookings(updatedBookings);

          // Update the open details popup also
          setSelectedBooking((previousBooking) => {
            if (!previousBooking) return null;

            return (
              updatedBookings.find(
                (booking) => booking.id === previousBooking.id
              ) || null
            );
          });
        }
      } catch {
        console.error("Unable to read saved bookings.");
      }
    };

    window.addEventListener("storage", syncBookings);
    window.addEventListener("travelBookingsUpdated", syncBookings);

    return () => {
      window.removeEventListener("storage", syncBookings);
      window.removeEventListener("travelBookingsUpdated", syncBookings);
    };
  }, []);

  // Filter current user's bookings
  const myBookings = bookings.filter((booking) => {
    if (booking.customerEmail && userEmail) {
      return (
        booking.customerEmail.toLowerCase() === userEmail.toLowerCase()
      );
    }

    return (
      booking.customer === userName ||
      booking.customer === "Travel User"
    );
  });

  // Summary counts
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

  // Search and status filter
  const filteredBookings = myBookings.filter((booking) => {
    const matchesStatus =
      statusFilter === "All" || booking.status === statusFilter;

    const matchesSearch = (booking.destination || "")
      .toLowerCase()
      .includes(search.toLowerCase());

    return matchesStatus && matchesSearch;
  });

  // Cancel booking
  const cancelBooking = (id) => {
    const bookingToCancel = bookings.find(
      (booking) => booking.id === id
    );

    if (!bookingToCancel || bookingToCancel.status === "Cancelled") {
      return;
    }

    const confirmCancel = window.confirm(
      "Are you sure you want to cancel this booking?"
    );

    if (!confirmCancel) return;

    const updatedBookings = bookings.map((booking) =>
      booking.id === id
        ? { ...booking, status: "Cancelled" }
        : booking
    );

    setBookings(updatedBookings);

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(updatedBookings)
    );

    setSelectedBooking((previousBooking) =>
      previousBooking?.id === id
        ? { ...previousBooking, status: "Cancelled" }
        : previousBooking
    );

    window.dispatchEvent(new Event("travelBookingsUpdated"));

    alert("Booking cancelled successfully!");
  };

  // Download / Print Booking Receipt
  const downloadReceipt = () => {
    if (!selectedBooking) return;

    const receiptWindow = window.open("", "_blank");

    if (!receiptWindow) {
      alert("Please allow popups to download the receipt.");
      return;
    }

    const booking = selectedBooking;

    const customer = escapeHtml(
      booking.customer || userName || "Travel User"
    );

    const email = escapeHtml(
      booking.customerEmail || userEmail || "Not available"
    );

    const destination = escapeHtml(
      booking.destination || "Not available"
    );

    const bookingDate = escapeHtml(
      booking.bookingDate || "Not available"
    );

    const travelDate = escapeHtml(
      booking.travelDate || "Not available"
    );

    const amount = escapeHtml(booking.amount ?? "0");
    const status = escapeHtml(booking.status || "Not available");
    const bookingId = escapeHtml(booking.id);

    receiptWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>TravelMate Booking Receipt</title>

          <style>
            @page {
              size: A4;
              margin: 20mm;
            }

            body {
              font-family: Arial, sans-serif;
              color: #222;
              padding: 20px;
            }

            .receipt {
              max-width: 650px;
              margin: 30px auto;
            }

            h2 {
              text-align: center;
              color: #2563eb;
              margin-bottom: 5px;
            }

            .subtitle {
              text-align: center;
              margin-bottom: 30px;
            }

            .detail {
              display: flex;
              justify-content: space-between;
              gap: 20px;
              padding: 15px 5px;
              border-bottom: 1px solid #ddd;
            }

            .detail strong {
              text-align: right;
              overflow-wrap: anywhere;
            }

            .footer {
              text-align: center;
              margin-top: 30px;
            }
          </style>
        </head>

        <body>
          <div class="receipt">

            <h2>TravelMate</h2>
            <p class="subtitle">Booking Confirmation Receipt</p>

            <div class="detail">
              <span>Booking ID</span>
              <strong>#${bookingId}</strong>
            </div>

            <div class="detail">
              <span>Customer Name</span>
              <strong>${customer}</strong>
            </div>

            <div class="detail">
              <span>Email</span>
              <strong>${email}</strong>
            </div>

            <div class="detail">
              <span>Destination</span>
              <strong>${destination}</strong>
            </div>

            <div class="detail">
              <span>Travel Date</span>
              <strong>${travelDate}</strong>
            </div>

            <div class="detail">
              <span>Booking Date</span>
              <strong>${bookingDate}</strong>
            </div>

            <div class="detail">
              <span>Amount</span>
              <strong>₹${amount}</strong>
            </div>

            <div class="detail">
              <span>Status</span>
              <strong>${status}</strong>
            </div>

            <p class="footer">
              Thank you for choosing TravelMate!
            </p>

          </div>

          <script>
            window.onload = function() {
              window.print();
            };
          </script>
        </body>
      </html>
    `);

    receiptWindow.document.close();
  };

  return (
    <div className="user-bookings">

      {/* Header */}
      <div className="user-bookings-header">
        <h2>My Bookings</h2>
        <p>View and manage your travel bookings.</p>
      </div>

      {/* Summary Cards */}
      <div className="user-booking-summary">

        <div
          className="user-booking-card"
          onClick={() => setStatusFilter("All")}
        >
          <h3>{totalBookings}</h3>
          <p>Total Bookings</p>
        </div>

        <div
          className="user-booking-card"
          onClick={() => setStatusFilter("Confirmed")}
        >
          <h3>{confirmedBookings}</h3>
          <p>Confirmed</p>
        </div>

        <div
          className="user-booking-card"
          onClick={() => setStatusFilter("Pending")}
        >
          <h3>{pendingBookings}</h3>
          <p>Pending</p>
        </div>

        <div
          className="user-booking-card"
          onClick={() => setStatusFilter("Cancelled")}
        >
          <h3>{cancelledBookings}</h3>
          <p>Cancelled</p>
        </div>

      </div>

      {/* Booking Table */}
      <div className="user-booking-table-section">

        <h3>
          {statusFilter === "All"
            ? "All Booking Details"
            : `${statusFilter} Bookings`}
        </h3>

        {/* Search and Filter */}
        <div className="booking-filter-section">

          <input
            type="text"
            placeholder="Search destination..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Bookings</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Pending">Pending</option>
            <option value="Cancelled">Cancelled</option>
          </select>

        </div>

        {/* Table */}
        <div className="user-booking-table-wrapper">

          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Customer</th>
                <th>Destination</th>
                <th>Travel Date</th>
                <th>Booking Date</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredBookings.map((booking) => (
                <tr key={booking.id}>

                  <td>{booking.id}</td>

                  <td>
                    {booking.customer || userName || "Travel User"}
                  </td>

                  <td>{booking.destination}</td>

                  <td>{booking.travelDate || "Not available"}</td>

                  <td>{booking.bookingDate}</td>

                  <td>₹{booking.amount}</td>

                  <td>
                    <span
                      className={`user-booking-status ${(booking.status || "")
                        .toLowerCase()}`}
                    >
                      {booking.status}
                    </span>
                  </td>

                  <td>
                    <div className="booking-action-buttons">

                      <button
                        className="view-booking-btn"
                        onClick={() => setSelectedBooking(booking)}
                      >
                        View Details
                      </button>

                      {booking.status !== "Cancelled" && (
                        <button
                          className="user-cancel-btn"
                          onClick={() => cancelBooking(booking.id)}
                        >
                          Cancel
                        </button>
                      )}

                    </div>
                  </td>

                </tr>
              ))}

              {filteredBookings.length === 0 && (
                <tr>
                  <td colSpan="8">No bookings found.</td>
                </tr>
              )}

            </tbody>
          </table>

        </div>
      </div>

      {/* Booking Details Popup */}
      {selectedBooking && (
        <div
          className="booking-modal-overlay"
          onClick={() => setSelectedBooking(null)}
        >

          <div
            className="booking-details-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="booking-modal-header">
              <h2>Booking Details</h2>

              <button
                className="booking-modal-close"
                onClick={() => setSelectedBooking(null)}
              >
                ×
              </button>
            </div>

            <div className="booking-receipt">

              <div className="receipt-heading">
                <h2>TravelMate</h2>
                <p>Booking Confirmation Receipt</p>
              </div>

              <div className="booking-details-content">

                <div className="booking-detail-item">
                  <span>Booking ID</span>
                  <strong>#{selectedBooking.id}</strong>
                </div>

                <div className="booking-detail-item">
                  <span>Customer Name</span>
                  <strong>
                    {selectedBooking.customer || userName || "Travel User"}
                  </strong>
                </div>

                <div className="booking-detail-item">
                  <span>Email</span>
                  <strong>
                    {selectedBooking.customerEmail ||
                      userEmail ||
                      "Not available"}
                  </strong>
                </div>

                <div className="booking-detail-item">
                  <span>Destination</span>
                  <strong>{selectedBooking.destination}</strong>
                </div>

                <div className="booking-detail-item">
                  <span>Travel Date</span>
                  <strong>
                    {selectedBooking.travelDate || "Not available"}
                  </strong>
                </div>

                <div className="booking-detail-item">
                  <span>Booking Date</span>
                  <strong>{selectedBooking.bookingDate}</strong>
                </div>

                <div className="booking-detail-item">
                  <span>Amount</span>
                  <strong>₹{selectedBooking.amount}</strong>
                </div>

                <div className="booking-detail-item">
                  <span>Status</span>
                  <strong>{selectedBooking.status}</strong>
                </div>

              </div>

              <p className="receipt-footer">
                Thank you for choosing TravelMate!
              </p>

            </div>

            <button
              className="download-receipt-btn"
              onClick={downloadReceipt}
            >
              Download Receipt
            </button>

            <button
              className="booking-modal-done"
              onClick={() => setSelectedBooking(null)}
            >
              Close
            </button>

          </div>
        </div>
      )}

    </div>
  );
}

export default UserBookings;