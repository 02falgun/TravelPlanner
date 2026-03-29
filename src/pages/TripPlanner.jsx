import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import { fetchTrips } from "../services/tripService";

export default function TripPlanner() {
	const navigate = useNavigate();
	const [trips, setTrips] = useState([]);
	const [query, setQuery] = useState("");
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState("");

	useEffect(() => {
		const loadTrips = async () => {
			try {
				const data = await fetchTrips();
				setTrips(data);
				setError("");
			} catch (err) {
				console.error(err);
				setError(err?.response?.data?.message || "Unable to load trips.");
				setTrips([]);
			} finally {
				setLoading(false);
			}
		};

		loadTrips();
	}, []);

	const filteredTrips = useMemo(() => {
		if (!query.trim()) return trips;
		const needle = query.trim().toLowerCase();
		return trips.filter((trip) => {
			const destination = `${trip.destination?.name || ""} ${trip.destination?.country || ""}`.toLowerCase();
			const title = String(trip.title || "").toLowerCase();
			return destination.includes(needle) || title.includes(needle);
		});
	}, [trips, query]);

	const openTrips = trips.filter((t) => t.status === "open");
	const fullTrips = trips.filter((t) => t.status === "full");

	return (
		<div style={{ display: "flex" }}>
			<Sidebar />
			
			<div style={{ padding: "2rem", flex: 1 }}>
				<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
					<div>
						<h1 style={{ fontSize: "2rem", fontWeight: "bold" }}>Trip Planner</h1>
						<p style={{ marginTop: "0.75rem", color: "#6b7280" }}>
							Plan your trips, review schedules, and open detailed itineraries.
						</p>
					</div>
					<Link
						to="/create-trip"
						style={{
							display: "inline-block",
							padding: "0.75rem 1.5rem",
							background: "#2563eb",
							color: "#fff",
							borderRadius: "8px",
							textDecoration: "none",
							whiteSpace: "nowrap",
							fontWeight: "500"
						}}
					>
						Create New Trip
					</Link>
				</div>

				<div style={{ display: "flex", gap: "0.75rem", marginBottom: "2rem" }}>
					<input
						type="text"
						value={query}
						onChange={(event) => setQuery(event.target.value)}
						placeholder="Filter by title or destination..."
						style={{
							flex: 1,
							border: "1px solid #d1d5db",
							borderRadius: "8px",
							padding: "0.75rem 1rem",
							fontSize: "1rem"
						}}
					/>
					{query && (
						<button
							onClick={() => setQuery("")}
							style={{
								padding: "0.75rem 1rem",
								background: "#666",
								color: "#fff",
								border: "none",
								borderRadius: "8px",
								cursor: "pointer"
							}}
						>
							Clear
						</button>
					)}
				</div>

				{loading? (
					<p style={{ color: "#6b7280" }}>Loading trips...</p>
				) : error ? (
					<p style={{ color: "#b91c1c" }}>{error}</p>
				) : filteredTrips.length === 0 ? (
					<div style={{ padding: "2rem", textAlign: "center", background: "#f3f4f6", borderRadius: "12px" }}>
						<p style={{ color: "#6b7280", marginBottom: "1rem" }}>
							{query.trim() ? "No trips found matching your search." : "No trips yet. Start by creating one!"}
						</p>
						{!query.trim() && (
							<Link
								to="/create-trip"
								style={{
									display: "inline-block",
									padding: "0.75rem 1.5rem",
									background: "#2563eb",
									color: "#fff",
									borderRadius: "8px",
									textDecoration: "none"
								}}
							>
								Create First Trip
							</Link>
						)}
					</div>
				) : (
					<>
						{filteredTrips.length > 0 && (
							<div style={{ marginBottom: "0.75rem", display: "flex", gap: "2rem", marginBottom: "2rem" }}>
								<div>
									<p style={{ color: "#6b7280", fontSize: "0.875rem" }}>Open Trips</p>
									<p style={{ fontSize: "1.5rem", fontWeight: "bold", color: "#2563eb" }}>{openTrips.length}</p>
								</div>
								<div>
									<p style={{ color: "#6b7280", fontSize: "0.875rem" }}>Full Trips</p>
									<p style={{ fontSize: "1.5rem", fontWeight: "bold", color: "#dc2626" }}>{fullTrips.length}</p>
								</div>
										<div>
									<p style={{ color: "#6b7280", fontSize: "0.875rem" }}>Total Trips</p>
									<p style={{ fontSize: "1.5rem", fontWeight: "bold" }}>{filteredTrips.length}</p>
								</div>
							</div>
						)}

						<div style={{
							display: "grid",
							gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
							gap: "1.5rem"
						}}>
							{filteredTrips.map((trip) => (
								<article
									key={trip.id}
									style={{
										border: "1px solid #e5e7eb",
										borderRadius: "12px",
										padding: "1.5rem",
										boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
										transition: "all 0.2s",
										cursor: "pointer"
									}}
									onMouseEnter={(e) => {
										e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.15)";
										e.currentTarget.style.transform = "translateY(-4px)";
									}}
									onMouseLeave={(e) => {
										e.currentTarget.style.boxShadow = "0 1px 3px rgba(0,0,0,0.1)";
										e.currentTarget.style.transform = "translateY(0)";
									}}
								>
									<div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: "1rem" }}>
										<h3 style={{ margin: 0, flex: 1 }}>{trip.title}</h3>
										<span
											style={{
												background: trip.status === "full" ? "#fecaca" : "#bbf7d0",
												color: trip.status === "full" ? "#991b1b" : "#166534",
												padding: "0.25rem 0.75rem",
												borderRadius: "20px",
												fontSize: "0.75rem",
												fontWeight: "600",
												textTransform: "capitalize",
												whiteSpace: "nowrap"
											}}
										>
											{trip.status || "open"}
										</span>
									</div>

									<p style={{ color: "#6b7280", margin: "0.5rem 0", fontSize: "0.875rem" }}>
										📍 {trip.destination?.name || "Unknown destination"}
										{trip.destination?.country ? `, ${trip.destination.country}` : ""}
									</p>

									<p style={{ color: "#6b7280", margin: "0.5rem 0", fontSize: "0.875rem" }}>
										📅 {trip.start_date ? new Date(trip.start_date).toLocaleDateString() : "TBD"} - {trip.end_date ? new Date(trip.end_date).toLocaleDateString() : "TBD"}
									</p>

									<p style={{ color: "#6b7280", margin: "0.5rem 0 1.5rem 0", fontSize: "0.875rem" }}>
										👥 {trip.members?.length || 0} / {trip.maxMembers || 5} members
									</p>

									{trip.description && (
										<p style={{ color: "#6b7280", fontSize: "0.875rem", marginBottom: "1rem", lineHeight: "1.5" }}>
											{trip.description.substring(0, 100)}{trip.description.length > 100 ? "..." : ""}
										</p>
									)}

									<div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
										<button
											onClick={() => navigate(`/trip/${trip.id}`)}
											style={{
												padding: "0.6rem",
												background: "#2563eb",
												color: "#fff",
												border: "none",
												borderRadius: "6px",
												cursor: "pointer",
												fontSize: "0.875rem",
												fontWeight: "500"
											}}
										>
											Details
										</button>
										<button
											onClick={() => navigate(`/itinerary/${trip.id}`)}
											style={{
												padding: "0.6rem",
												background: "#666",
												color: "#fff",
												border: "none",
												borderRadius: "6px",
												cursor: "pointer",
												fontSize: "0.875rem",
												fontWeight: "500"
											}}
										>
											Itinerary
										</button>
									</div>
								</article>
							))}
						</div>
					</>
				)}
			</div>
		</div>
	);
}
