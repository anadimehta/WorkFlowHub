const express = require("express");
const prisma = require("../db");

const router = express.Router();


/* OWNER — CREATE TASK */
// router.post("/create", async (req, res) => {
//   const { title, description, assigneeId } = req.body;

//   try {
//     const task = await prisma.task.create({
//       data: {
//         title,
//         description,
//         assigneeId: Number(assigneeId)
//       }
//     });

//     res.json({ success: true, task });
//   } catch (e) {
//     res.json({ error: e.message });
//   }
// });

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



/* OWNER — GET ALL TASKS */
router.get("/all", async (req, res) => {
  const tasks = await prisma.task.findMany({
    include: {
      assignee: true,
      remarks: {
        orderBy: { date: "desc" }
      }
    },
    orderBy: { id: "desc" }
  });

  res.json(tasks);
});


/* WORKER — GET MY TASKS */
router.get("/my/:id", async (req, res) => {
  const userId = Number(req.params.id);

  const tasks = await prisma.task.findMany({
    where: { assigneeId: userId },
    include: {
      remarks: {
        orderBy: { date: "desc" }
      }
    },
    orderBy: { id: "desc" }
  });

  res.json(tasks);
});


router.post("/:id/approve", async (req, res) => {
  console.log("🔥 APPROVE API HIT");
  console.log("Task ID:", req.params.id);

  const taskId = Number(req.params.id);

  const task = await prisma.task.update({
    where: { id: taskId },
    data: { approved: true }
  });

  console.log("✅ UPDATED TASK:", task);

  res.json(task);
});

// GET TASK DETAILS + REMARKS
router.get("/:id/details", async (req, res) => {
  const taskId = Number(req.params.id);

  const task = await prisma.task.findUnique({
    where: { id: taskId },
    include: {
      assignee: true,
      remarks: {
        orderBy: { date: "desc" }
      }
    }
  });

  res.json(task);
});



router.post("/:taskId/status", async (req, res) => {
  try {
    const taskId = Number(req.params.taskId);
    const { status, remarks } = req.body;

    console.log("📩 Incoming Update Request");
    console.log("Task ID:", taskId);
    console.log("Status:", status);
    console.log("Remarks:", remarks);

    // 1️⃣ Update task status ONLY if status is not null
    if (status !== null && status !== undefined) {
      await prisma.task.update({
        where: { id: taskId },
        data: { status }
      });
      console.log("✔️ Status Updated");
    } else {
      console.log("⚠️ Status not updated (null received)");
    }

    // 2️⃣ Save remark ONLY if it's not empty
    if (remarks && remarks.trim() !== "") {
      await prisma.remark.create({
        data: {
          taskId,
          text: remarks,
          date: new Date()
        }
      });
      console.log("✔️ Remark saved!");
    } else {
      console.log("⚠️ No remark added");
    }

    res.json({ success: true });

  } catch (err) {
    console.log("❌ SERVER ERROR:", err);
    res.status(500).json({ error: err.message });
  }
});


module.exports = router;
