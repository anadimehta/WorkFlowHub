const express = require("express");
const prisma = require("../db");
const authMiddleware = require("../middleware/auth");

const router = express.Router();

/* =========================
   UPDATE EXTERNAL SERVICE STATUS
========================= */
router.post(["/subtask-update/:id", "/external/:id/status"], authMiddleware, async (req, res) => {
  console.log("🛠️ Subtask Status Update Hit:", req.params.id, req.body.status);
  try {
    const externalId = Number(req.params.id);
    const { status } = req.body;

    const external = await prisma.externalService.update({
      where: { id: externalId },
      data: { status }
    });

    await prisma.remark.create({
      data: {
        taskId: external.taskId,
        text: `UPDATE: External subtask [${external.companyName}] status changed to ${status}`,
        userId: req.user.id
      }
    });

    res.json({ success: true, external });
  } catch (err) {
    console.error("❌ Subtask Update Error:", err);
    res.status(500).json({ error: err.message });
  }
});

/* =========================
   ADD REMARK TO SUBTASK
========================= */
router.post("/external/:id/remark", authMiddleware, async (req, res) => {
  try {
    const externalServiceId = Number(req.params.id);
    const { text } = req.body;
    const userId = req.user.id;

    const remark = await prisma.externalServiceRemark.create({
      data: {
        externalServiceId,
        text,
        userId
      },
      include: {
        user: { select: { name: true, role: true } }
      }
    });

    res.json({ success: true, remark });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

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
            user: { select: { name: true, role: true } }
          }
        },
        externalServices: {
          orderBy: { createdAt: "desc" },
          include: {
            remarks: {
              orderBy: { date: "asc" },
              include: { user: { select: { name: true, role: true } } }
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

  if (isNaN(userId)) {
    return res.status(400).json({ error: "Identification failure: Invalid User ID" });
  }

  try {
    const tasks = await prisma.task.findMany({
      where: { assigneeId: userId },
      include: {
        remarks: {
          orderBy: { date: "desc" },
          include: {
            user: { select: { name: true, role: true } }
          }
        },
        externalServices: {
          orderBy: { createdAt: "desc" },
          include: {
            remarks: {
              orderBy: { date: "asc" },
              include: { user: { select: { name: true, role: true } } }
            }
          }
        }
      },
      orderBy: { id: "desc" }
    });

    console.log(`✅ [DB] Found ${tasks.length} tasks for User ${userId}`);
    res.json(tasks);
  } catch (e) {
    console.error("❌ [DB] Error fetching tasks:", e.message);
    res.status(500).json({ error: e.message });
  }
});

/* =========================
   OWNER — GET DASHBOARD STATS
========================= */
router.get("/stats", async (req, res) => {
  try {
    const totalTasks = await prisma.task.count();
    const pendingTasks = await prisma.task.count({ where: { status: "PENDING" } });
    const inProgressTasks = await prisma.task.count({ where: { status: "IN_PROGRESS" } });
    const completedTasks = await prisma.task.count({ where: { status: "COMPLETED" } });
    const pendingUsers = await prisma.user.count({ where: { verified: true, approved: false } });

    res.json({
      totalTasks,
      pendingTasks: pendingTasks + inProgressTasks,
      completedTasks,
      employeeOfMonth: "Soon...",
      pendingUsers
    });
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
            user: { select: { name: true, role: true } }
          }
        },
        externalServices: {
          orderBy: { createdAt: "desc" },
          include: {
            remarks: {
              orderBy: { date: "asc" },
              include: { user: { select: { name: true, role: true } } }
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
========================= */
router.post("/:taskId/status", authMiddleware, async (req, res) => {
  try {
    const taskId = Number(req.params.taskId);
    const { status, remarks } = req.body;
    const userId = req.user.id;

    if (status !== null && status !== undefined) {
      await prisma.task.update({
        where: { id: taskId },
        data: { status }
      });
    }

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
    res.status(500).json({ error: err.message });
  }
});

/* =========================
   ADD EXTERNAL SERVICE (WORKER)
========================= */
router.post("/:taskId/external", authMiddleware, async (req, res) => {
  try {
    const taskId = Number(req.params.taskId);
    const { companyName, trackingId, updateNotes } = req.body;

    const external = await prisma.externalService.create({
      data: {
        taskId,
        companyName,
        trackingId,
        updateNotes,
        status: "SENT"
      }
    });

    await prisma.remark.create({
      data: {
        taskId,
        text: `LOG: Sent to external company [${companyName}]. Tracking: ${trackingId || 'N/A'}`,
        userId: req.user.id
      }
    });

    res.json({ success: true, external });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
