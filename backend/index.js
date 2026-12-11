import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/auth.route.js";
import instagramRoutes from "./routes/instagram.route.js";
import connectDB from "./config/db.js";

const app = express();
app.set("trust proxy", 1);
connectDB();

const allowedOrigins = [
    "http://localhost:5173",
    ...(process.env.FRONTEND_URL
        ? process.env.FRONTEND_URL.split(",").map((url) => url.trim().replace(/\/$/, ""))
        : []),
];

app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error("Not allowed by CORS"));
        }
    },
    credentials: true,
}));
app.use(cookieParser());
app.use(express.json());
app.get("/", (req, res) => {
    res.status(200).json({ status: "ok", message: "API is running" });
});
app.use("/api/auth", authRoutes);
app.use("/api/instagram", instagramRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
