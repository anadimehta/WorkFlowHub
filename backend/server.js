require("dotenv").config();
const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/auth");
const taskRoutes = require("./routes/tasks");

const app = express();
app.use(cors());
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

app.use("/auth", authRoutes);
app.use("/tasks", taskRoutes);
// app.use("/auth", require("./routes/auth"));

app.listen(4000, () => console.log("Backend running on port 4000"));
app.get("/", (req, res) => {
  res.send("🚀 Task Tracker Backend is running");
});
