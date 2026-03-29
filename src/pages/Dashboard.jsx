import React, { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import { fetchTrips, fetchDestinations } from "../services/tripService";
import API from "../services/api";

const Dashboard = () => {
  const [trips, setTrips] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      // Fetch trips
      const tripsData = await fetchTrips();
      setTrips(Array.isArray(tripsData) ? tripsData : []);

      // Fetch destinations
      const destData = await fetchDestinations();
      setDestinations(Array.isArray(destData) ? destData : []);

      // Fetch expenses
      const expRes = await API.get("trips/expenses/");
      const expData = Array.isArray(expRes.data) ? expRes.data : [];
      setExpenses(expData);
    } catch (err) {
      console.error("Error fetching data:", err);
      setError(err?.response?.data?.message || "Unable to load dashboard data. Please try again.");
      setTrips([]);
      setDestinations([]);
      setExpenses([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: "flex" }}>
      <Sidebar />
      
      <div style={{ padding: "2rem", flex: 1 }}>
        <h1 style={{ fontSize: "2rem", fontWeight: "bold" }}>Travel Dashboard</h1>
        
        {error && (
          <p style={{ color: "#b91c1c", marginTop: "1rem" }}>{error}</p>
        )}

        {loading ? (
          <p style={{ marginTop: "2rem", color: "#666" }}>Loading dashboard...</p>
        ) : (
          <>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1.5rem", marginTop: "2rem" }}>
              <StatCard title="Trips" value={trips.length} />
              <StatCard title="Destinations" value={destinations.length} />
              <StatCard title="Expenses" value={expenses.length} />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "1.5rem", marginTop: "2rem" }}>
              <ListCard title="Recent Trips" data={trips} field="title" link="/trip" />
              <ListCard title="Popular Destinations" data={destinations} field="name" />
            </div>

            {expenses.length > 0 && (
              <div style={{ marginTop: "2rem", padding: "1rem", border: "1px solid #e5e7eb", borderRadius: "12px" }}>
                <h2 style={{ fontSize: "1.25rem", fontWeight: "600", marginBottom: "1rem" }}>
                  Expenses Overview
                </h2>
                <ul style={{ listStyle: "none", padding: 0 }}>
                  {expenses.slice(0, 5).map((expense, idx) => (
                    <li
                      key={expense.id || idx}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        padding: "0.75rem 0",
                        borderBottom: "1px solid #e5e7eb"
                      }}
                    >
                      <span>{expense.title}</span>
                      <span style={{ fontWeight: "600" }}>${expense.amount}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

function StatCard({ title, value }) {
  return (
    <div style={{ padding: "1.5rem", border: "1px solid #e5e7eb", borderRadius: "12px", boxShadow: "0 1px 3px rgba(0,0,0,0.1)" }}>
      <h2 style={{ fontSize: "1.125rem", fontWeight: "600", color: "#666" }}>{title}</h2>
      <p style={{ fontSize: "2rem", fontWeight: "bold", marginTop: "0.5rem" }}>{value}</p>
    </div>
  );
}

function ListCard({ title, data, field, link }) {
  return (
    <div style={{ padding: "1rem", border: "1px solid #e5e7eb", borderRadius: "12px", boxShadow: "0 1px 3px rgba(0,0,0,0.1)" }}>
      <h2 style={{ fontSize: "1.125rem", fontWeight: "600", marginBottom: "1rem" }}>{title}</h2>
      <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
        {data.slice(0, 5).map((item, idx) => (
          <li
            key={item.id || idx}
            style={{
              padding: "0.75rem",
              borderBottom: idx < Math.min(data.length - 1, 4) ? "1px solid #e5e7eb" : "none",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center"
            }}
          >
            <span>{item[field] || "N/A"}</span>
            {link && (
              <a
                href={`${link}/${item.id}`}
                style={{
                  fontSize: "0.875rem",
                  color: "#2563eb",
                  textDecoration: "none"
                }}
              >
                View
              </a>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default Dashboard;
