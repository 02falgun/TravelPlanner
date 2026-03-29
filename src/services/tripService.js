import API from "./api";

const toArray = (value) => {
	if (Array.isArray(value)) return value;
	if (Array.isArray(value?.results)) return value.results;
	if (Array.isArray(value?.data)) return value.data;
	return [];
};

const normalizeTrip = (trip = {}) => {
	const id = trip.id || trip._id || "";
	return {
		id,
		title: trip.title || trip.name || "Untitled Trip",
		name: trip.name || trip.title || "Untitled Trip",
		destination: {
			name: trip.destination?.name || "",
			country: trip.destination?.country || "",
		},
		start_date: trip.start_date || trip.dates?.start || "",
		end_date: trip.end_date || trip.dates?.end || "",
		description: trip.description || "",
		itinerary: Array.isArray(trip.itinerary) ? trip.itinerary : [],
		status: trip.status || "open",
		maxMembers: trip.maxMembers || 5,
		members: trip.members || [],
	};
};

export async function fetchDestinations(query = "") {
	const params = query ? { q: query } : undefined;
	const response = await API.get("destinations/", { params });
	return toArray(response.data);
}

export async function fetchTrips() {
	const response = await API.get("trips/trips/");
	return toArray(response.data).map(normalizeTrip);
}

export async function fetchTripDetails(id) {
	const response = await API.get(`trips/${id}/`);
	return normalizeTrip(response.data);
}

export async function createTrip(payload) {
	const response = await API.post("trips/", payload);
	return response.data;
}

export async function updateTrip(id, payload) {
	const response = await API.patch(`trips/${id}/`, payload);
	return normalizeTrip(response.data);
}

export async function joinTrip(id) {
	const response = await API.post(`trips/${id}/join`, {});
	return response.data;
}

export async function leaveTrip(id) {
	const response = await API.post(`trips/${id}/leave`, {});
	return response.data;
}

export async function searchTripsByDestination(query) {
	const response = await API.get("trips/trips/");
	const trips = toArray(response.data).map(normalizeTrip);
	if (!query) return trips;

	const needle = String(query).trim().toLowerCase();
	return trips.filter((trip) => {
		const destination = `${trip.destination?.name || ""} ${trip.destination?.country || ""}`.toLowerCase();
		const title = String(trip.title || "").toLowerCase();
		return destination.includes(needle) || title.includes(needle);
	});
}


