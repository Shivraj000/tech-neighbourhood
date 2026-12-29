import axios from "axios";

const API = import.meta.env.VITE_API_URL || "http://localhost:8000";

export const api = axios.create({
  baseURL: API,
  withCredentials: true, // keep true if you use cookies (login), ok for others too
});
