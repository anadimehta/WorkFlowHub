const express = require("express");
const prisma = require("../db");
const authMiddleware = require("../middleware/auth");

const router = express.Router();

/* =========================
   CREATE TASK (OWNER)
========================= */
router.post("/create", async (req, res) => {
  const {
    title,
    description,
    assigneeId,
    customerName,
    customerMobile,
    articleReceived
  } = req.body;

  try {
    const task = await prisma.task.create({
      data: {
        title,
        description,
        assigneeId: Number(assigneeId),
        customerName,
        customerMobile,
        articleReceived
      }
    });

    res.json({ success: true, task });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

/* =========================
   OWNER — GET ALL TASKS
========================= */
router.get("/all", async (req, res) => {
  try {
    const tasks = await prisma.task.findMany({
      include: {
        assignee: true,
        remarks: {
          orderBy: { date: "desc" },
          include: {
            user: {
              select: {
                name: true,
                role: true
              }
            }
          }
        }
      },
      orderBy: { id: "desc" }
    });

    res.json(tasks);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

/* =========================
   WORKER — GET MY TASKS
========================= */
router.get("/my/:id", async (req, res) => {
  const userId = Number(req.params.id);

  try {
    const tasks = await prisma.task.findMany({
      where: { assigneeId: userId },
      include: {
        remarks: {
          orderBy: { date: "desc" },
          include: {
            user: {
              select: {
                name: true,
                role: true
              }
            }
          }
        }
      },
      orderBy: { id: "desc" }
    });

    res.json(tasks);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

/* =========================
   APPROVE TASK (OWNER)
========================= */
router.post("/:id/approve", async (req, res) => {
  const taskId = Number(req.params.id);

  try {
    const task = await prisma.task.update({
      where: { id: taskId },
      data: { approved: true }
    });

    res.json(task);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

/* =========================
   GET TASK DETAILS
========================= */
router.get("/:id/details", async (req, res) => {
  const taskId = Number(req.params.id);

  try {
    const task = await prisma.task.findUnique({
      where: { id: taskId },
      include: {
        assignee: true,
        remarks: {
          orderBy: { date: "desc" },
          include: {
            user: {
              select: {
                name: true,
                role: true
              }
            }
          }
        }
      }
    });

    res.json(task);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

/* =========================
   UPDATE STATUS / ADD REMARK
   (OWNER + WORKER)
========================= */
router.post("/:taskId/status", authMiddleware, async (req, res) => {
  try {
    const taskId = Number(req.params.taskId);
    const { status, remarks } = req.body;
    const userId = req.user.id;

    console.log("📩 Incoming Update");
    console.log("Task:", taskId);
    console.log("Status:", status);
    console.log("Remark:", remarks);
    console.log("User:", userId);

    // 1️⃣ Update status if provided
    if (status !== null && status !== undefined) {
      await prisma.task.update({
        where: { id: taskId },
        data: { status }
      });
    }

    // 2️⃣ Save remark with USER
    if (remarks && remarks.trim() !== "") {
      await prisma.remark.create({
        data: {
          taskId,
          text: remarks,
          userId
        }
      });
    }

    res.json({ success: true });
  } catch (err) {
    console.error("❌ ERROR:", err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
