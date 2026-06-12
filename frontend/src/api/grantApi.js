const API_BASE_URL = "http://localhost:3001";

export async function getGrants(filters = {}) {
  const params = new URLSearchParams();

  if (filters.search) params.append("search", filters.search);
  if (filters.sector) params.append("sector", filters.sector);
  if (filters.country) params.append("country", filters.country);

  params.append("page", filters.page || 1);
  params.append("limit", filters.limit || 12);

  // We send both names to make it compatible with either backend style.
  params.append("showExpired", filters.showExpired ? "true" : "false");
  params.append("openOnly", filters.showExpired ? "false" : "true");

  const response = await fetch(`${API_BASE_URL}/grants?${params.toString()}`);

  if (!response.ok) {
    throw new Error("Failed to fetch grants");
  }

  return response.json();
}

export async function getGrantById(id) {
  const response = await fetch(`${API_BASE_URL}/grants/${id}`);

  if (!response.ok) {
    throw new Error("Failed to fetch grant details");
  }

  return response.json();
}