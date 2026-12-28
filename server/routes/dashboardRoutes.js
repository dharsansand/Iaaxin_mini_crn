import express from "express";
import authMiddleware from "../middleware/authentication.js";
import Lead from "../models/Lead.js";
import Task from "../models/Task.js";

const router = express.Router();

router.get("/", authMiddleware, async (req, res) => {
  try {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    const [leadAgg, taskAgg] = await Promise.all([
      Lead.aggregate([
        { $match: { isdelete: false } },
        {
          $facet: {
            total: [{ $count: "count" }],
            qualified: [
              { $match: { status: "Contacted" } },
              { $count: "count" },
            ],
          },
        },
      ]),

      Task.aggregate([
        { $match: { isdelete: false } },
        {
          $facet: {
            dueToday: [
              {
                $match: {
                  dueDate: { $gte: startOfToday, $lte: endOfToday },
                },
              },
              { $count: "count" },
            ],
            completed: [{ $match: { status: "Done" } }, { $count: "count" }],
          },
        },
      ]),
    ]);

    res.json({
      totalLeads: leadAgg[0]?.total[0]?.count || 0,
      qualifiedLeads: leadAgg[0]?.qualified[0]?.count || 0,
      tasksDueToday: taskAgg[0]?.dueToday[0]?.count || 0,
      completedTasks: taskAgg[0]?.completed[0]?.count || 0,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
