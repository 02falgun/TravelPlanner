import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import { fetchTripDetails, joinTrip, leaveTrip, updateTrip } from "../services/tripService";

export default function TripDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [trip, setTrip] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [currentUserId, setCurrentUserId] = useState(null);

  useEffect(() => {
    const loadTrip = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await fetchTripDetails(id);
        setTrip(data);
        
        // Get current user ID from localStorage (assuming it's stored during login)
        const userStr = localStorage.getItem("user");
        if (userStr) {
          try {
            const user = JSON.parse(userStr);
            setCurrentUserId(user.id);
          } catch (e) {
            console.error("Failed to parse user data:", e);
          }
        }
      } catch (err) {
        console.error(err);
        setError(err?.response?.data?.message || "Unable to load trip details.");
      } finally {
        setLoading(false);
      }
    };

    loadTrip();
  }, [id]);

  const isOwner = currentUserId && trip && String(trip.creator) === String(currentUserId);
  const isMember = currentUserId && trip && trip.members?.some((m) => String(m.user) === String(currentUserId));
  const isFull = trip && trip.members && trip.members.length >= trip.maxMembers;

  const handleJoinTrip = async () => {
    if (!currentUserId) {
      navigate("/");
      return;
    }
    setActionLoading(true);
    setError("");
    try {
      const result = await joinTrip(id);
      if (result.trip) {
        setTrip(result.trip);
      }
    } catch (err) {
      console.error(err);
      setError(err?.response?.data?.message || "Unable to join trip");
    } finally {
      setActionLoading(false);
    }
  };

  const handleLeaveTrip = async () => {
    setActionLoading(true);
    setError("");
    try {
      const result = await leaveTrip(id);
      if (result.trip) {
        setTrip(result.trip);
      }
    } catch (err) {
      console.error(err);
      setError(err?.response?.data?.message || "Unable to leave trip");
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return <p style={{ padding: "2rem" }}>Loading...</p>;
  if (error && !trip) return <p style={{ padding: "2rem", color: "#b91c1c" }}>{error}</p>;
  if (!trip) return <p style={{ padding: "2rem" }}>Trip details unavailable.</p>;

  return (
    <div style={{ display: "flex" }}>
      <Sidebar />

      <div style={{ padding: "2rem", flex: 1 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: "2rem" }}>
          <div>
            <h1 style={{ fontSize: "2rem", fontWeight: "bold", marginBottom: "0.5rem" }}>{trip.title}</h1>
            <p style={{ color: "#6b7280", fontSize: "1.125rem" }}>
              📍 {trip.destination?.name}, {trip.destination?.country}
            </p>
          </div>
          <div style={{ display: "flex", gap: "0.75rem" }}>
            {isMember && !isOwner && (
              <button
                onClick={handleLeaveTrip}
                disabled={actionLoading}
                style={{
                  padding: "0.75rem 1.5rem",
                  background: "#dc2626",
                  color: "#fff",
                  border: "none",
                  borderRadius: "8px",
                  cursor: "pointer",
                  opacity: actionLoading ? 0.6 : 1
                }}
              >
                {actionLoading ? "Leaving..." : "Leave Trip"}
              </button>
            )}
            {!isMember && !isOwner && (
              <button
                onClick={handleJoinTrip}
                disabled={actionLoading || isFull}
                style={{
                  padding: "0.75rem 1.5rem",
                  background: isFull ? "#999" : "#2563eb",
                  color: "#fff",
                  border: "none",
                  borderRadius: "8px",
                  cursor: isFull ? "not-allowed" : "pointer",
                  opacity: actionLoading ? 0.6 : 1
                }}
              >
                {actionLoading ? "Joining..." : isFull ? "Trip Full" : "Join Trip"}
              </button>
            )}
          </div>
        </div>

        {error && <p style={{ color: "#b91c1c", marginBottom: "1rem" }}>{error}</p>}

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1rem", marginBottom: "2rem" }}>
          <div style={{ padding: "1rem", background: "#f3f4f6", borderRadius: "8px" }}>
            <p style={{ color: "#6b7280", fontSize: "0.875rem", marginBottom: "0.25rem" }}>Duration</p>
            <p style={{ fontWeight: "600" }}>
              {trip.start_date ? new Date(trip.start_date).toLocaleDateString() : "TBD"} → {trip.end_date ? new Date(trip.end_date).toLocaleDateString() : "TBD"}
            </p>
          </div>
          <div style={{ padding: "1rem", background: "#f3f4f6", borderRadius: "8px" }}>
            <p style={{ color: "#6b7280", fontSize: "0.875rem", marginBottom: "0.25rem" }}>Status</p>
            <p style={{ fontWeight: "600", textTransform: "capitalize" }}>{trip.status || "open"}</p>
          </div>
          <div style={{ padding: "1rem", background: "#f3f4f6", borderRadius: "8px" }}>
            <p style={{ color: "#6b7280", fontSize: "0.875rem", marginBottom: "0.25rem" }}>Members</p>
            <p style={{ fontWeight: "600" }}>
              {arr(trip.members || []).length} / {trip.maxMembers || 5}
            </p>
          </div>
        </div>

        <div style={{ marginBottom: "2rem" }}>
          <h2 style={{ fontSize: "1.25rem", fontWeight: "600", marginBottom: "1rem" }}>Description</h2>
          <p style={{ color: "#4b5563", lineHeight: "1.6" }}>
            {trip.description || "No description provided."}
          </p>
        </div>

        <div style={{ marginBottom: "2rem" }}>
          <h2 style={{ fontSize: "1.25rem", fontWeight: "600", marginBottom: "1rem" }}>Trip Members</h2>
          <div style={{ display: "grid", gap: "0.5rem" }}>
            {arr(trip.members || []).length === 0 ? (
              <p style={{ color: "#6b7280" }}>No members yet.</p>
            ) : (
              arr(trip.members || []).map((member, idx) => (
                <div
                  key={member.user || idx}
                  style={{
                    padding: "0.75rem 1rem",
                    background: "#f3f4f6",
                    borderRadius: "6px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center"
                  }}
                >
                  <span>Member {idx + 1}</span>
                  <span style={{ background: "#2563eb", color: "#fff", padding: "0.25rem 0.75rem", borderRadius: "4px", fontSize: "0.875rem", textTransform: "capitalize" }}>
                    {member.role}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div>
          <h2 style={{ fontSize: "1.25rem", fontWeight: "600", marginBottom: "1rem" }}>Itinerary</h2>

          {!(trip.itinerary || []).length && (
            <p style={{ color: "#6b7280" }}>No itinerary added yet.</p>
          )}

          <div style={{ display: "grid", gap: "0.75rem" }}>
            {(trip.itinerary || []).map((item, index) => (
              <div
                key={item._id || item.id || `${item.day}-${index}`}
                style={{
                  padding: "1rem",
                  border: "1px solid #e5e7eb",
                  borderRadius: "8px",
                  background: "#f9fafb"
                }}
              >
                <strong style={{ color: "#2563eb" }}>Day {item.day}:</strong> {item.activity}
              </div>
            ))}
          </div>

          {isOwner && (
            <button
              onClick={() => navigate(`/itinerary/${id}`)}
              style={{
                marginTop: "1rem",
                padding: "0.75rem 1.5rem",
                background: "#666",
                color: "#fff",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer"
              }}
            >
              Edit Itinerary
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// Helper to ensure array
function arr(val) {
  return Array.isArray(val) ? val : [];
}
