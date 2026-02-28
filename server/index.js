import "dotenv/config";
import express from "express";
import cors from "cors";
import authRoutes        from "./routes/auth.js";
import steamRoutes       from "./routes/steam.js";
import aiRoutes          from "./routes/ai.js";
import guidesRoutes      from "./routes/guides.js";
import leaderboardRoutes from "./routes/leaderboard.js";
import profileRoutes     from "./routes/profile.js";

const app  = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173", credentials: true }));
app.use(express.json());

app.use("/auth",            authRoutes);
app.use("/api/steam",       steamRoutes);
app.use("/api/ai",          aiRoutes);
app.use("/api/guides",      guidesRoutes);
app.use("/api/leaderboard", leaderboardRoutes);
app.use("/api/profile",     profileRoutes);

app.get("/health", (_req, res) => res.json({ status: "ok" }));

app.listen(PORT, () => {
  console.log(`\n🎭 Crazy Achievement — Server on http://localhost:${PORT}\n`);
});
