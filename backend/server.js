import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import connectDB from "./database/db.js";
import userRoute from "./routes/user.route.js"; // ✅ ONLY the router
import blogRoute from "./routes/blog.route.js"
import commentRoute from "./routes/comment.route.js";
dotenv.config();

const app = express();
const PORT = process.env.PORT || 8000;


app.use(express.json());
app.use(cookieParser());
app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173",
  credentials: true,
}));

// Debug logger (keep it!)
app.use((req, _res, next) => {
  console.log("➡️", req.method, req.originalUrl);
  next();
});

// Mount routes
app.use("/api/v1/user", userRoute);
 app.use("/api/v1/blog", blogRoute)
app.use("/api/v1/comment", commentRoute);
// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
});

connectDB().then(() => {
  app.listen(PORT, () => console.log(`✅ Server listening at http://localhost:${PORT}`));
});
