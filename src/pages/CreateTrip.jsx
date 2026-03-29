import { useState } from "react";
import Sidebar from "../components/Sidebar";
import { useNavigate } from "react-router-dom";
import { createTrip } from "../services/tripService";

export default function CreateTrip() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    destination: {
      name: "",
      country: ""
    },
    start_date: "",
    end_date: "",
    description: "",
    is_public: true
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setError("");
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleDestinationChange = (e) => {
    setError("");
    const { name, value } = e.target;
    setForm({
      ...form,
      destination: {
        ...form.destination,
        [name]: value
      }
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.title.trim()) {
      setError("Trip title is required.");
      return;
    }

    if (!form.destination.name.trim()) {
      setError("Destination city is required.");
      return;
    }

    if (!form.start_date || !form.end_date) {
      setError("Start and end dates are required.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      // Map form fields to API contract
      const tripData = {
        title: form.title,
        destination: form.destination,
        start_date: form.start_date,
        end_date: form.end_date,
        description: form.description,
        is_public: form.is_public
      };
      
      const data = await createTrip(tripData);
      const tripId = data?.id || data?._id;
      if (!tripId) {
        throw new Error("Trip created but no trip id was returned.");
      }
      navigate(`/trip/${tripId}`);
    } catch (err) {
      console.error(err);
      setError(err?.response?.data?.message || err?.message || "Unable to create trip right now.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex">
      <Sidebar />

      <div className="flex-1 p-6">
        <h2 className="text-2xl font-bold mb-4">Create Trip</h2>
        {error && <p className="mb-4 text-red-600">{error}</p>}

        <form onSubmit={handleSubmit} className="space-y-4 max-w-lg">
          <input 
            name="title" 
            placeholder="Trip Title" 
            value={form.title}
            onChange={handleChange} 
            className="w-full p-2 border rounded" 
          />

          <input 
            name="name" 
            placeholder="City / Destination" 
            value={form.destination.name}
            onChange={handleDestinationChange} 
            className="w-full p-2 border rounded" 
          />
          
          <input 
            name="country" 
            placeholder="Country" 
            value={form.destination.country}
            onChange={handleDestinationChange} 
            className="w-full p-2 border rounded" 
          />

          <input 
            type="date" 
            name="start_date" 
            value={form.start_date}
            onChange={handleChange} 
            className="w-full p-2 border rounded" 
          />
          
          <input 
            type="date" 
            name="end_date" 
            value={form.end_date}
            onChange={handleChange} 
            className="w-full p-2 border rounded" 
          />

          <textarea 
            name="description" 
            placeholder="Trip Description" 
            value={form.description}
            onChange={handleChange} 
            className="w-full p-2 border rounded" 
            rows="4"
          />

          <button 
            disabled={submitting} 
            className="bg-blue-500 text-white px-4 py-2 rounded disabled:opacity-60 hover:bg-blue-600"
          >
            {submitting ? "Creating..." : "Create Trip"}
          </button>
        </form>
      </div>
    </div>
  );
}