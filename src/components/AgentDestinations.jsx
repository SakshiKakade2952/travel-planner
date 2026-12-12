import { useState } from "react";
import "./AgentDestinations.css";

function AgentDestinations() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [selectedDestination, setSelectedDestination] = useState(null);

  const destinations = [
    {
      id: 1,
      name: "Goa",
      country: "India",
      category: "Beach",
      price: 15000,
      duration: "3 Days / 2 Nights",
      description:
        "Enjoy beautiful beaches, exciting water sports, nightlife and delicious seafood.",
      image:
        "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=800",
      highlights: ["Baga Beach", "Calangute Beach", "Water Sports"],
    },
    {
      id: 2,
      name: "Manali",
      country: "India",
      category: "Mountain",
      price: 22000,
      duration: "5 Days / 4 Nights",
      description:
        "Explore beautiful mountains, snowfall, valleys and adventure activities.",
      image:
        "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=800",
      highlights: ["Solang Valley", "Rohtang Pass", "Hadimba Temple"],
    },
    {
      id: 3,
      name: "Kerala",
      country: "India",
      category: "Nature",
      price: 18000,
      duration: "4 Days / 3 Nights",
      description:
        "Experience beautiful backwaters, green landscapes and peaceful nature.",
      image:
        "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=800",
      highlights: ["Munnar", "Alleppey", "Kumarakom"],
    },
    {
      id: 4,
      name: "Jaipur",
      country: "India",
      category: "Historical",
      price: 12000,
      duration: "3 Days / 2 Nights",
      description:
        "Discover royal palaces, historical forts and traditional Rajasthani culture.",
      image:
        "https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?w=800",
      highlights: ["Hawa Mahal", "Amber Fort", "City Palace"],
    },
  ];

  const categories = [
    "All",
    "Beach",
    "Mountain",
    "Nature",
    "Historical",
  ];

  // Search and category filter
  const filteredDestinations = destinations.filter((destination) => {
    const matchesSearch =
      destination.name.toLowerCase().includes(search.toLowerCase()) ||
      destination.country.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      category === "All" || destination.category === category;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="agent-destinations">

      {/* Header */}
      <div className="agent-destinations-header">
        <div>
          <h2>Explore Destinations</h2>
          <p>View available destinations and their travel packages.</p>
        </div>
      </div>

      {/* Statistics */}
      <div className="destination-summary">

        <div className="destination-summary-card">
          <span>🌍</span>
          <h3>{destinations.length}</h3>
          <p>Total Destinations</p>
        </div>

        <div className="destination-summary-card">
          <span>🏖️</span>
          <h3>{destinations.filter((d) => d.category === "Beach").length}</h3>
          <p>Beach Destinations</p>
        </div>

        <div className="destination-summary-card">
          <span>⛰️</span>
          <h3>{destinations.filter((d) => d.category === "Mountain").length}</h3>
          <p>Mountain Destinations</p>
        </div>

        <div className="destination-summary-card">
          <span>🌿</span>
          <h3>{destinations.filter((d) => d.category === "Nature").length}</h3>
          <p>Nature Destinations</p>
        </div>

      </div>

      {/* Search and Filter */}
      <div className="destination-toolbar">

        <input
          type="text"
          placeholder="Search destination or country..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          {categories.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

      </div>

      {/* Destination Cards */}
      <div className="agent-destination-grid">

        {filteredDestinations.length > 0 ? (
          filteredDestinations.map((destination) => (
            <div className="agent-destination-card" key={destination.id}>

              <div className="destination-image">
                <img
                  src={destination.image}
                  alt={destination.name}
                />

                <span className="destination-category">
                  {destination.category}
                </span>
              </div>

              <div className="destination-card-content">

                <h3>{destination.name}</h3>

                <p className="destination-country">
                  📍 {destination.country}
                </p>

                <p className="destination-description">
                  {destination.description}
                </p>

                <div className="destination-info">
                  <div>
                    <small>Price</small>
                    <strong>
                      ₹{destination.price.toLocaleString("en-IN")}
                    </strong>
                  </div>

                  <div>
                    <small>Duration</small>
                    <strong>{destination.duration}</strong>
                  </div>
                </div>

                <button
                  className="destination-details-btn"
                  onClick={() => setSelectedDestination(destination)}
                >
                  View Details
                </button>

              </div>
            </div>
          ))
        ) : (
          <div className="no-destinations">
            <h3>No Destinations Found</h3>
            <p>Try another search or category.</p>
          </div>
        )}

      </div>

      {/* Destination Details Modal */}
      {selectedDestination && (
        <div
          className="destination-modal-overlay"
          onClick={() => setSelectedDestination(null)}
        >
          <div
            className="destination-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <button
              className="destination-modal-close"
              onClick={() => setSelectedDestination(null)}
            >
              ×
            </button>

            <img
              src={selectedDestination.image}
              alt={selectedDestination.name}
            />

            <div className="destination-modal-content">

              <h2>{selectedDestination.name}</h2>

              <p>
                📍 {selectedDestination.country}
              </p>

              <p>
                <strong>Category:</strong>{" "}
                {selectedDestination.category}
              </p>

              <p>
                <strong>Package Price:</strong>{" "}
                ₹{selectedDestination.price.toLocaleString("en-IN")}
              </p>

              <p>
                <strong>Duration:</strong>{" "}
                {selectedDestination.duration}
              </p>

              <p>{selectedDestination.description}</p>

              <h3>Top Highlights</h3>

              <ul>
                {selectedDestination.highlights.map((highlight) => (
                  <li key={highlight}>{highlight}</li>
                ))}
              </ul>

              <button
                className="destination-details-btn"
                onClick={() => setSelectedDestination(null)}
              >
                Close Details
              </button>

            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default AgentDestinations;