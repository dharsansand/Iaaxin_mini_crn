import Lead from "../models/Lead.js";

export const createLead = async (req, res) => {
  try {
    const payload = {
      ...req.body,
      assignedTo: req.body.assignedTo || null,
      company: req.body.company || null,
      createdBy: req.userId,
    };
    const lead = await Lead.create(payload);
    res.status(201).json({ message: "Lead created successfully", lead });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getLeads = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.max(1, parseInt(req.query.limit) || 5);
    const search = req.query.search?.trim() || "";
    const status = req.query.status?.trim() || "";

    const filter = { isdelete: false };

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { phone: { $regex: search, $options: "i" } },
      ];
    }

    if (status && status !== "All") {
      filter.status = status;
    }

    const total = await Lead.countDocuments(filter);
    const leads = await Lead.find(filter)
      .populate("assignedTo", "name email")
      .populate("company", "name industry location")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    res.json({
      leads,
      total,
      page,
      totalPages: Math.ceil(total / limit) || 1,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getLeadById = async (req, res) => {
  try {
    const lead = await Lead.findOne({ _id: req.params.id, isdelete: false })
      .populate("assignedTo", "name email")
      .populate("company", "name industry location");
    if (!lead) return res.status(404).json({ message: "Lead not found" });
    res.json(lead);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const updateLead = async (req, res) => {
  try {
    const payload = {
      ...req.body,
      assignedTo: req.body.assignedTo || null,
      company: req.body.company || null,
    };
    const lead = await Lead.findOneAndUpdate(
      { _id: req.params.id, isdelete: false },
      payload,
      { new: true },
    );
    if (!lead) return res.status(404).json({ message: "Lead not found" });
    res.json({ message: "Lead updated successfully", lead });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const deleteLead = async (req, res) => {
  try {
    const lead = await Lead.findByIdAndUpdate(
      req.params.id,
      { isdelete: true },
      { new: true },
    );
    if (!lead) return res.status(404).json({ message: "Lead not found" });
    res.json({ message: "Lead deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
