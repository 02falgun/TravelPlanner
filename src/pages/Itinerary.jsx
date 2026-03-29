import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import { fetchTripDetails, updateTrip } from "../services/tripService";

export default function Itinerary() {
	const { tripId } = useParams();
	const [trip, setTrip] = useState(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState("");
	const [editMode, setEditMode] = useState(false);
	const [newActivity, setNewActivity] = useState("");
	const [updatingItinerary, setUpdatingItinerary] = useState(false);

	useEffect(() => {
		const fetchTrip = async () => {
			try {
				const data = await fetchTripDetails(tripId);
				setTrip(data);
			} catch (err) {
				setError(err?.response?.data?.message || err.message || "Unable to load itinerary");
			} finally {
				setLoading(false);
			}
		};

		fetchTrip();
	}, [tripId]);

	const handleAddActivity = async () => {
		if (!newActivity.trim() || !trip) return;

		const updatedItinerary = [
			...(trip.itinerary || []),
			{ day: (trip.itinerary?.length || 0) + 1, activity: newActivity }
		];

		setUpdatingItinerary(true);
		try {
			const updated = await updateTrip(tripId, { itinerary: updatedItinerary });
			setTrip(updated);
			setNewActivity("");
		} catch (err) {
			console.error("Failed to update itinerary:", err);
			setError("Failed to add activity");
		} finally {
			setUpdatingItinerary(false);
		}
	};

	const handleRemoveActivity = async (index) => {
		if (!trip) return;

		const updatedItinerary = (trip.itinerary || []).filter((_, i) => i !== index);

		setUpdatingItinerary(true);
		try {
			const updated = await updateTrip(tripId, { itinerary: updatedItinerary });
			setTrip(updated);
		} catch (err) {
			console.error("Failed to update itinerary:", err);
			setError("Failed to remove activity");
		} finally {
			setUpdatingItinerary(false);
		}
	};

	if (loading) {
		return <div style={{ padding: "2rem" }}>Loading itinerary...</div>;
	}

	if (error) {
		return <div style={{ padding: "2rem", color: "#b91c1c" }}>{error}</div>;
	}

	return (
		<div style={{ display: "flex" }}>
			<Sidebar />
			
			<div style={{ padding: "2rem", flex: 1 }}>
				<h1>{trip?.title || "Trip Itinerary"}</h1>
				<p style={{ color: "#6b7280" }}>
					{trip?.destination?.name}, {trip?.destination?.country}
				</p>
				
				<p style={{ marginTop: "0.5rem", color: "#6b7280" }}>
					{trip?.start_date ? new Date(trip.start_date).toLocaleDateString() : "TBD"} → {trip?.end_date ? new Date(trip.end_date).toLocaleDateString() : "TBD"}
				</p>

				<div style={{ marginTop: "2rem" }}>
					<div style={{ display: "flex", gap: "0.75rem", marginBottom: "1rem" }}>
						<input
							type="text"
							value={newActivity}
							onChange={(e) => setNewActivity(e.target.value)}
							placeholder="Add activity for the trip..."
							disabled={updatingItinerary}
							style={{
								flex: 1,
								border: "1px solid #d1d5db",
								borderRadius: "8px",
								padding: "0.5rem 0.75rem"
							}}
						/>
						<button
							onClick={handleAddActivity}
							disabled={!newActivity.trim() || updatingItinerary}
							style={{
								padding: "0.5rem 1rem",
								background: "#2563eb",
								color: "#fff",
								border: "none",
								borderRadius: "8px",
								cursor: "pointer",
								opacity: (!newActivity.trim() || updatingItinerary) ? 0.6 : 1
							}}
						>
							{updatingItinerary ? "Adding..." : "Add"}
						</button>
					</div>

					<button
						onClick={() => setEditMode(!editMode)}
						style={{
							padding: "0.5rem 1rem",
							background: editMode ? "#dc2626" : "#666",
							color: "#fff",
							border: "none",
							borderRadius: "8px",
							cursor: "pointer",
							marginBottom: "1rem"
						}}
					>
						{editMode ? "Done Editing" : "Edit Activities"}
					</button>
				</div>

				<div style={{ marginTop: "1rem", display: "grid", gap: "0.75rem" }}>
					{!(trip?.itinerary || []).length && (
						<p style={{ color: "#6b7280" }}>No itinerary added yet for this trip.</p>
					)}
					{(trip?.itinerary || []).map((item, index) => (
						<div
							key={item._id || `${item.day}-${index}`}
							style={{
								border: "1px solid #e5e7eb",
								borderRadius: "10px",
								padding: "0.75rem 1rem",
								display: "flex",
								justifyContent: "space-between",
								alignItems: "center"
							}}
						>
							<div>
								<strong>Day {item.day}:</strong> {item.activity}
							</div>
							{editMode && (
								<button
									onClick={() => handleRemoveActivity(index)}
									disabled={updatingItinerary}
									style={{
										padding: "0.25rem 0.75rem",
										background: "#dc2626",
										color: "#fff",
										border: "none",
										borderRadius: "4px",
										cursor: "pointer",
										opacity: updatingItinerary ? 0.6 : 1
									}}
								>
									Remove
								</button>
							)}
						</div>
					))}
				</div>
			</div>
		</div>
	);
}
