const express = require("express");
const cors = require("cors");
require("dotenv").config();
const connectDB = require("./config/db");

const authRoutes = require("./routes/auth");
const postRoutes = require("./routes/posts");
const adminRoutes = require("./routes/admin");
const profileRoutes = require("./routes/profileRoutes");
const searchRoutes = require("./routes/searchRoutes");
const messageRoutes = require("./routes/messages");

const app = express();

app.use(cors({
    origin: process.env.FRONTEND_URL || "*",
    credentials: true
}));
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/profiles", profileRoutes);
app.use("/api/search", searchRoutes);
app.use("/api/messages", messageRoutes);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
	await connectDB();

	const server = app.listen(PORT, () => console.log(`Backend running on port ${PORT}`));

	server.on("error", (error) => {
		if (error.code === "EADDRINUSE") {
			console.error(`Port ${PORT} is already in use. Stop the other process or set a different PORT.`);
			return;
		}

		console.error("Failed to start backend server:", error);
	});
};

startServer().catch((error) => {
	console.error("Failed to start backend:", error);
	process.exit(1);
});
