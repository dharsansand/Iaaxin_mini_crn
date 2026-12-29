import Task from "../models/Task.js";

import { create, getAll, updateById, deleteOne } from "./common_controllers.js";

const populate = [
  { path: "lead", select: "name email" },
  { path: "assignedTo", select: "name email" },
];

export const createTask = (req, res) => {
  req.body.lead = req.body.lead || null;
  req.body.assignedTo = req.body.assignedTo || req.userId;
  req.body.createdBy = req.userId;
  return create(req, res, Task);
};

export const getTasks = (req, res) =>
  getAll(req, res, Task, populate, { dueDate: 1 });

export const updateTask = async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, isdelete: false });
    if (!task) {
      return res
        .status(404)
        .json({ success: false, message: "Task not found" });
    }

    if (
      req.body.status &&
      req.body.status !== task.status &&
      task.assignedTo?.toString() !== req.userId
    ) {
      return res.status(403).json({
        success: false,
        message: "Only the assigned user can update task status",
      });
    }

    if (req.body.lead === "") req.body.lead = null;
    if (!req.body.assignedTo) delete req.body.assignedTo;

    return updateById(req, res, Task, populate);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteTask = (req, res) => deleteOne(req, res, Task);
