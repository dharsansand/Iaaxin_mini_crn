import Task from "../models/Task.js";

export const createTask = async (req, res) => {
  try {
    const payload = {
      ...req.body,
      lead: req.body.lead || null,
      assignedTo: req.body.assignedTo || req.userId,
      createdBy: req.userId,
    };
    const task = await Task.create(payload);
    res.status(201).json({ message: "Task created successfully", task });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getTasks = async (req, res) => {
  try {
    const tasks = await Task.find({ isdelete: false })
      .populate("lead", "name email")
      .populate("assignedTo", "name email")
      .sort({ dueDate: 1 });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const updateTask = async (req, res) => {
  try {
    const existingTask = await Task.findOne({
      _id: req.params.id,
      isdelete: false,
    });
    if (!existingTask) {
      return res.status(404).json({ message: "Task not found" });
    }

    if (
      req.body.status &&
      req.body.status !== existingTask.status &&
      existingTask.assignedTo?.toString() !== req.userId
    ) {
      return res.status(403).json({
        message: "Only the assigned user can update task status",
      });
    }

    const payload = {
      ...req.body,
      lead: req.body.lead === "" ? null : (req.body.lead ?? existingTask.lead),
      assignedTo:
        req.body.assignedTo === ""
          ? existingTask.assignedTo
          : (req.body.assignedTo ?? existingTask.assignedTo),
    };

    const task = await Task.findByIdAndUpdate(req.params.id, payload, {
      new: true,
    })
      .populate("lead", "name email")
      .populate("assignedTo", "name email");

    res.json({ message: "Task updated successfully", task });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const deleteTask = async (req, res) => {
  try {
    const task = await Task.findByIdAndUpdate(
      req.params.id,
      { isdelete: true },
      { new: true },
    );
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json({ message: "Task deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
