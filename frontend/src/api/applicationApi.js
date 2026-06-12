const API_BASE_URL = "http://localhost:3001";

export async function submitApplication(applicationData) {
  const response = await fetch(`${API_BASE_URL}/applications`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(applicationData),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Failed to submit application");
  }

  return data;
}