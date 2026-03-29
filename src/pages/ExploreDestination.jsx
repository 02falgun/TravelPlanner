import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import { fetchDestinations, searchTripsByDestination } from "../services/tripService";

export default function ExploreDestination() {
	const navigate = useNavigate();
	const [searchParams, setSearchParams] = useSearchParams();
	const initialQuery = searchParams.get("q") || "";

	const [destinations, setDestinations] = useState([]);
	const [trips, setTrips] = useState([]);
	const [query, setQuery] = useState(initialQuery);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState("");

	useEffect(() => {
		const loadExploreData = async () => {
			try {
				const [destData, tripData] = await Promise.all([
					fetchDestinations(initialQuery),
					searchTripsByDestination(initialQuery),
				]);
				setDestinations(destData);
				setTrips(tripData);
				setError("");
			} catch (err) {
				console.error(err);
				setError(err?.message || "Unable to load destinations");
				setDestinations([]);
				setTrips([]);
			} finally {
				setLoading(false);
			}
		};

		loadExploreData();
	}, [initialQuery]);

	const hasQuery = useMemo(() => query.trim().length > 0, [query]);

	const handleSubmit = (event) => {
		event.preventDefault();
		const trimmedQuery = query.trim();
		if (trimmedQuery) {
			setSearchParams({ q: trimmedQuery });
		} else {
			setSearchParams({});
		}
	};

	if (loading) {
		return (
			<div style={{ display: "flex" }}>
				<Sidebar />
				<div style={{ padding: "2rem", flex: 1 }}>Loading destinations...</div>
			</div>
		);
	}

	return (
		<div style={{ display: "flex" }}>
			<Sidebar />
			
			<div style={{ padding: "2rem", flex: 1 }}>
				<h1 style={{ fontSize: "2rem", fontWeight: "bold" }}>Explore Destinations</h1>
				<p style={{ marginTop: "0.75rem", color: "#6b7280" }}>
					Discover amazing destinations and find trips matching your interests.
				</p>

				<form
					onSubmit={handleSubmit}
					style={{
						display: "flex",
						gap: "0.75rem",
						marginTop: "1.5rem",
						marginBottom: "1.5rem"
					}}
				>
					<input
						type="text"
						value={query}
						onChange={(event) => setQuery(event.target.value)}
						placeholder="Search by city or country..."
						style={{
							flex: 1,
							border: "1px solid #d1d5db",
							borderRadius: "8px",
							padding: "0.75rem 1rem",
							fontSize: "1rem"
						}}
					/>
					<button
						type="submit"
						style={{
							border: "none",
							borderRadius: "8px",
							background: "#2563eb",
							color: "#fff",
							padding: "0.75rem 1.5rem",
							cursor: "pointer",
							fontWeight: "500"
						}}
					>
						Search
					</button>
				</form>

				{error && (
					<p style={{ color: "#b91c1c", marginBottom: "1rem" }}>{error}</p>
				)}

				{hasQuery && (
					<p style={{ color: "#6b7280", marginBottom: "1rem" }}>
						Showing results for: <strong>{query.trim()}</strong>
					</p>
				)}

				<h2 style={{ fontSize: "1.5rem", fontWeight: "600", marginTop: "2rem", marginBottom: "1rem" }}>
					Destinations
				</h2>

				{destinations.length === 0 ? (
					<p style={{ color: "#6b7280" }}>
						{hasQuery ? "No destinations found matching your search." : "No destinations available."}
					</p>
				) : (
					<div style={{
						display: "grid",
						gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
						gap: "1rem"
					}}>
						{destinations.map((destination) => (
							<article
								key={destination.id}
								style={{
									border: "1px solid #e5e7eb",
									borderRadius: "12px",
									padding: "1rem",
									cursor: "pointer",
									transition: "all 0.2s",
									boxShadow: "0 1px 3px rgba(0,0,0,0.1)"
								}}
								onClick={() => {
									setQuery(`${destination.name} ${destination.country}`);
									setSearchParams({ q: `${destination.name} ${destination.country}` });
								}}
								onMouseEnter={(e) => {
									e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.15)";
									e.currentTarget.style.transform = "translateY(-2px)";
								}}
								onMouseLeave={(e) => {
									e.currentTarget.style.boxShadow = "0 1px 3px rgba(0,0,0,0.1)";
									e.currentTarget.style.transform = "translateY(0)";
								}}
							>
								<h3 style={{ margin: 0, marginBottom: "0.5rem" }}>{destination.name}</h3>
								<p style={{ margin: "0.5rem 0 0 0", color: "#6b7280" }}>{destination.country}</p>
								<p style={{ margin: "0.75rem 0 0 0", fontSize: "0.875rem", color: "#999" }}>
									{destination.description || "Explore this destination"}
								</p>
							</article>
						))}
					</div>
				)}

				<h2 style={{ fontSize: "1.5rem", fontWeight: "600", marginTop: "2rem", marginBottom: "1rem" }}>
					Related Trips
				</h2>

				{trips.length === 0 ? (
					<p style={{ color: "#6b7280" }}>
						{hasQuery ? "No trips found for this destination." : "No trips available yet."}
					</p>
				) : (
					<div style={{
						display: "grid",
						gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))",
						gap: "1rem"
					}}>
						{trips.map((trip) => (
							<article
								key={trip.id}
								style={{
									border: "1px solid #e5e7eb",
									borderRadius: "12px",
									padding: "1rem",
									boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
									transition: "all 0.2s"
								}}
								onMouseEnter={(e) => {
									e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.15)";
									e.currentTarget.style.transform = "translateY(-2px)";
								}}
								onMouseLeave={(e) => {
									e.currentTarget.style.boxShadow = "0 1px 3px rgba(0,0,0,0.1)";
									e.currentTarget.style.transform = "translateY(0)";
								}}
							>
								<h3 style={{ marginTop: 0 }}>{trip.title}</h3>
								<p style={{ color: "#6b7280", margin: "0.4rem 0" }}>
									📍 {trip.destination?.name || "Unknown"}
									{trip.destination?.country ? `, ${trip.destination.country}` : ""}
								</p>
								<p style={{ color: "#6b7280", margin: "0.4rem 0", fontSize: "0.875rem" }}>
									📅 {trip.start_date ? new Date(trip.start_date).toLocaleDateString() : "TBD"} - {trip.end_date ? new Date(trip.end_date).toLocaleDateString() : "TBD"}
								</p>
								<div style={{ display: "flex", gap: "0.75rem", marginTop: "1rem" }}>
									<button
										onClick={() => navigate(`/trip/${trip.id}`)}
										style={{
											flex: 1,
											padding: "0.5rem",
											background: "#2563eb",
											color: "#fff",
											border: "none",
											borderRadius: "6px",
											cursor: "pointer"
										}}
									>
										View Details
									</button>
									<button
										onClick={() => navigate(`/itinerary/${trip.id}`)}
										style={{
											flex: 1,
											padding: "0.5rem",
											background: "#666",
											color: "#fff",
											border: "none",
											borderRadius: "6px",
											cursor: "pointer"
										}}
									>
										Itinerary
									</button>
								</div>
							</article>
						))}
					</div>
				)}
			</div>
		</div>
	);
}
