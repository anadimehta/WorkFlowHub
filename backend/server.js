require("dotenv").config();
const express = require("express");
const cors = require("cors");
const prisma = require("./db");
const jwt = require("jsonwebtoken");
const JWT_SECRET = "supersecretkey";

const authRoutes = require("./routes/auth");
const taskRoutes = require("./routes/tasks");

const app = express();
app.use(cors());
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// DIAGNOSTIC LOGGER
app.use((req, res, next) => {
  console.log(`📡 [${new Date().toLocaleTimeString()}] ${req.method} ${req.url}`);
  next();
});

// BYPASS ROUTE FOR SUBTASKS
app.post("/tasks/subtask-update/:id", async (req, res) => {
  console.log("🔥 [SYSTEM] BYPASS HIT:", req.params.id, req.body.status);
  const header = req.headers.authorization;
  if (!header) return res.status(401).json({ error: "No token" });
  
  try {
    const token = header.split(" ")[1];
    const decoded = jwt.verify(token, JWT_SECRET);
    const externalId = Number(req.params.id);
    const { status } = req.body;

    const external = await prisma.externalService.update({
      where: { id: externalId },
      data: { status }
    });

    await prisma.remark.create({
      data: {
        taskId: external.taskId,
        text: `LOG: Subtask [${external.companyName}] transitioned to ${status}`,
        userId: decoded.id
      }
    });

    res.json({ success: true, external });
  } catch (e) {
    console.error("🔥 BYPASS ERR:", e);
    res.status(500).json({ error: e.message });
  }
});

app.use("/auth", authRoutes);
app.use("/tasks", taskRoutes);

app.get("/", (req, res) => {
  res.send("🚀 Task Tracker Backend is running");
});

app.listen(4000, () => console.log("Backend running on port 4000"));
