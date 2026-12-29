
import axios from "axios";

const API =
  import.meta.env.VITE_API_URL ||
  "https://tech-neighbourhood-backend.onrender.com";

export const api = axios.create({
  baseURL: API,
  withCredentials: true,
});
