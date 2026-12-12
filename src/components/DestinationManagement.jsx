import { useState } from "react";
import "./DestinationManagement.css";

function DestinationManagement() {
  const [destinations, setDestinations] = useState([
    {
      id: 1,
      name: "Goa",
      country: "India",
      price: 15000,
      duration: "4 Days",
      description: "Beautiful beaches and nightlife",
    },
    {
      id: 2,
      name: "Manali",
      country: "India",
      price: 22000,
      duration: "5 Days",
      description: "Mountains and snowfall",
    },
    {
      id: 3,
      name: "Kerala",
      country: "India",
      price: 18000,
      duration: "6 Days",
      description: "Backwaters and greenery",
    },
  ]);

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);

  const emptyForm = {
    name: "",
    country: "",
    price: "",
    duration: "",
    description: "",
  };

  const [formData, setFormData] = useState(emptyForm);

  const filteredDestinations = destinations.filter((destination) =>
    destination.name.toLowerCase().includes(search.toLowerCase()) ||
    destination.country.toLowerCase().includes(search.toLowerCase())
  );

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (
      !formData.name.trim() ||
      !formData.country.trim() ||
      !formData.price ||
      !formData.duration.trim()
    ) {
      alert("Please fill all required fields.");
      return;
    }

    if (editId !== null) {
      setDestinations(
        destinations.map((destination) =>
          destination.id === editId
            ? { ...destination, ...formData, price: Number(formData.price) }
            : destination
        )
      );
    } else {
      const newDestination = {
        id: Date.now(),
        ...formData,
        price: Number(formData.price),
      };

      setDestinations([...destinations, newDestination]);
    }

    setFormData(emptyForm);
    setEditId(null);
    setShowForm(false);
  };

  const handleEdit = (destination) => {
    setFormData({
      name: destination.name,
      country: destination.country,
      price: destination.price,
      duration: destination.duration,
      description: destination.description,
    });

    setEditId(destination.id);
    setShowForm(true);
  };

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this destination?")) {
      setDestinations(
        destinations.filter((destination) => destination.id !== id)
      );
    }
  };

  const handleCancel = () => {
    setFormData(emptyForm);
    setEditId(null);
    setShowForm(false);
  };

  return (
    <div className="destination-management">
      <div className="destination-header">
        <div>
          <h2>Destinations Management</h2>
          <p>Add and manage your travel destinations</p>
        </div>

        <button
          className="destination-add-btn"
          onClick={() => {
            setFormData(emptyForm);
            setEditId(null);
            setShowForm(true);
          }}
        >
          + Add Destination
        </button>
      </div>

      {showForm && (
        <form className="destination-form" onSubmit={handleSubmit}>
          <h3>{editId !== null ? "Edit Destination" : "Add New Destination"}</h3>

          <div className="destination-form-grid">
            <input
              type="text"
              name="name"
              placeholder="Destination Name"
              value={formData.name}
              onChange={handleChange}
              required
            />

            <input
              type="text"
              name="country"
              placeholder="Country"
              value={formData.country}
              onChange={handleChange}
              required
            />

            <input
              type="number"
              name="price"
              placeholder="Price"
              min="1"
              value={formData.price}
              onChange={handleChange}
              required
            />

            <input
              type="text"
              name="duration"
              placeholder="Duration (e.g. 4 Days)"
              value={formData.duration}
              onChange={handleChange}
              required
            />
          </div>

          <textarea
            name="description"
            placeholder="Destination Description"
            value={formData.description}
            onChange={handleChange}
          />

          <div className="destination-form-actions">
            <button type="submit" className="destination-save-btn">
              {editId !== null ? "Update Destination" : "Save Destination"}
            </button>

            <button
              type="button"
              className="destination-cancel-btn"
              onClick={handleCancel}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <input
        type="text"
        className="destination-search"
        placeholder="Search by destination or country..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <div className="destination-table-container">
        <table className="destination-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Destination</th>
              <th>Country</th>
              <th>Price</th>
              <th>Duration</th>
              <th>Description</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredDestinations.map((destination) => (
              <tr key={destination.id}>
                <td>{destination.id}</td>
                <td>{destination.name}</td>
                <td>{destination.country}</td>
                <td>₹{destination.price.toLocaleString("en-IN")}</td>
                <td>{destination.duration}</td>
                <td>{destination.description || "-"}</td>
                <td>
                  <div className="destination-actions">
                    <button
                      className="destination-edit-btn"
                      onClick={() => handleEdit(destination)}
                    >
                      Edit
                    </button>

                    <button
                      className="destination-delete-btn"
                      onClick={() => handleDelete(destination.id)}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}

            {filteredDestinations.length === 0 && (
              <tr>
                <td colSpan="7">No destinations found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default DestinationManagement;