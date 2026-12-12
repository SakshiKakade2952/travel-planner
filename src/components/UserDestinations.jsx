import { useState } from "react";
import "./UserDestinations.css";

function UserDestinations() {
  const [search, setSearch] = useState("");

  const destinations = [
    {
      id: 1,
      name: "Goa",
      country: "India",
      price: 15000,
      duration: "3 Days / 2 Nights",
      description: "Enjoy beautiful beaches, water sports and nightlife.",
    },
    {
      id: 2,
      name: "Manali",
      country: "India",
      price: 22000,
      duration: "5 Days / 4 Nights",
      description: "Explore mountains, snow and beautiful valleys.",
    },
    {
      id: 3,
      name: "Kerala",
      country: "India",
      price: 18000,
      duration: "4 Days / 3 Nights",
      description: "Experience backwaters, greenery and peaceful nature.",
    },
    {
      id: 4,
      name: "Jaipur",
      country: "India",
      price: 12000,
      duration: "3 Days / 2 Nights",
      description: "Discover royal palaces, forts and historical places.",
    },
    {
      id: 5,
      name: "Mumbai",
      country: "India",
      price: 10000,
      duration: "2 Days / 1 Night",
      description: "Explore city attractions, shopping and famous landmarks.",
    },
    {
      id: 6,
      name: "Shimla",
      country: "India",
      price: 20000,
      duration: "4 Days / 3 Nights",
      description: "Enjoy hill stations, scenic views and pleasant weather.",
    },
  ];

  const filteredDestinations = destinations.filter(
    (destination) =>
      destination.name.toLowerCase().includes(search.toLowerCase()) ||
      destination.country.toLowerCase().includes(search.toLowerCase())
  );

  const viewDetails = (destination) => {
    alert(
      "Destination: " +
        destination.name +
        "\nPrice: ₹" +
        destination.price +
        "\nDuration: " +
        destination.duration +
        "\n\n" +
        destination.description
    );
  };

  return (
    <div className="user-destinations">
      <div className="user-destinations-header">
        <h2>Explore Destinations</h2>
        <p>Discover amazing places for your next trip.</p>
      </div>

      <div className="user-destination-search">
        <input
          type="text"
          placeholder="Search destination or country..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="user-destination-grid">
        {filteredDestinations.map((destination) => (
          <div className="user-destination-card" key={destination.id}>
            <div className="user-destination-content">
              <h3>{destination.name}</h3>

              <p className="user-destination-country">
                {destination.country}
              </p>

              <p>{destination.description}</p>

              <div className="user-destination-info">
                <span>{destination.duration}</span>
                <h4>₹{destination.price}</h4>
              </div>

              <button onClick={() => viewDetails(destination)}>
                View Details
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredDestinations.length === 0 && (
        <p className="user-no-destinations">No destinations found.</p>
      )}
    </div>
  );
}

export default UserDestinations;