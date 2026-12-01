const API_URL = import.meta.env.VITE_API_URL || "/api";

export const CATEGORIES = ["Breakfast", "Lunch", "Dinner", "Snack", "Soup", "Salad", "Dessert"];
export const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
export const MEAL_TYPES = ["Breakfast", "Lunch", "Dinner"];

// Sends one request and returns the raw response plus its JSON data (null if it was not JSON).
async function send(path, { method = "GET", body } = {}) {
  const headers = {};
  const token = localStorage.getItem("token");
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body) headers["Content-Type"] = "application/json";

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (error) {
    throw new Error("Cannot reach the server. Check that the backend is running.");
  }

  const data = await response.json().catch(() => null);
  return { response, data };
}

// The access token only lasts 15 minutes. When it expires, we use the refresh token
// to get a new one. If several requests fail at the same time, only one refresh is sent.
let refreshPromise = null;

function refreshAccessToken() {
  const refreshToken = localStorage.getItem("refreshToken");
  if (!refreshToken) return Promise.resolve(false);

  if (!refreshPromise) {
    refreshPromise = fetch(`${API_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    })
      .then(async (response) => {
        if (!response.ok) throw new Error("refresh failed");
        const data = await response.json();
        localStorage.setItem("token", data.token);
        localStorage.setItem("refreshToken", data.refreshToken);
        return true;
      })
      .catch(() => {
        // The session is really over: clear it and tell the app to log the user out
        localStorage.removeItem("token");
        localStorage.removeItem("refreshToken");
        window.dispatchEvent(new Event("session-expired"));
        return false;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

// One helper for every request. It adds the JWT token, sends JSON, renews the token
// when it has expired, and throws an Error with the backend's message when something goes wrong.
export async function api(path, options = {}) {
  let { response, data } = await send(path, options);

  const isLoginOrRegister = path.startsWith("/auth/login") || path.startsWith("/auth/register");
  if (response.status === 401 && !isLoginOrRegister && localStorage.getItem("refreshToken")) {
    if (await refreshAccessToken()) {
      ({ response, data } = await send(path, options)); // try the request once more
    }
  }

  if (data === null) throw new Error("The server sent an invalid response. Check the API address.");
  if (!response.ok) throw new Error(data.message || "Something went wrong");
  return data;
}
