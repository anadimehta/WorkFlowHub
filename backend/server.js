// // const express = require("express");
// // const cors = require("cors");
// // const authRoutes = require("./routes/auth");
// // const taskRoutes = require("./routes/tasks");

// // const app = express();

// // app.use(cors());
// // app.use(express.json());

// // app.use("/auth", authRoutes);
// // app.use("/tasks", taskRoutes);

// // app.get("/", (req, res) => {
// //   res.send("Backend is working!");
// // });

// // app.listen(4000, () => {
// //   console.log("Server running on port 4000");
// // });

// require("dotenv").config();
// const express = require("express");
// const cors = require("cors");

// const authRoutes = require("./routes/auth");
// const taskRoutes = require("./routes/tasks");

// const app = express();
// app.use(cors());
// app.use(express.json());

// // app.use("/auth", authRoutes);
// app.use("/auth", require("./routes/auth"));

// app.use("/tasks", taskRoutes);

// app.listen(4000, () => console.log("Backend running on port 4000"));
require("dotenv").config();
const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/auth");
const taskRoutes = require("./routes/tasks");

const app = express();
app.use(cors());
app.use(express.json());

app.use("/auth", authRoutes);
app.use("/tasks", taskRoutes);

app.listen(4000, () => console.log("Backend running on port 4000"));
app.get("/", (req, res) => {
  res.send("🚀 Task Tracker Backend is running");
});
