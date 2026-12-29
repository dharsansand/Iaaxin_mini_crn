export const create = async (req, res, model) => {
  try {
    const data = await model.create(req.body);
    res.status(201).json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getAll = async (req, res, model, populate = "") => {
  try {
    const data = await model
      .find({ isdelete: false })
      .populate(populate)
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateById = async (req, res, model) => {
  try {
    const data = await model.findOneAndUpdate(
      { _id: req.params.id, isdelete: false },
      req.body,
      { new: true, runValidators: true },
    );
    if (!data) {
      return res
        .status(404)
        .json({ success: false, message: "No Data Found To Edit" });
    }
    res.status(200).json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteOne = async (req, res, model) => {
  try {
    const data = await model.findOneAndUpdate(
      { _id: req.params.id, isdelete: false },
      { isdelete: true },
      { new: true },
    );
    if (!data) {
      return res
        .status(404)
        .json({ success: false, message: "No Data Found To Delete" });
    }
    res.status(200).json({ success: true, message: "Deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getById = async (req, res, model, extra) => {
  try {
    const doc = await model.findOne({ _id: req.params.id, isdelete: false });
    if (!doc) {
      return res.status(404).json({ success: false, message: "No Data Found" });
    }
    const data = extra ? await extra(doc) : doc;
    res.status(200).json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getPaginated = async (
  req,
  res,
  model,
  { searchFields = [], populate = [] } = {},
) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.max(1, parseInt(req.query.limit) || 5);
    const search = req.query.search?.trim() || "";
    const status = req.query.status?.trim() || "";

    const filter = { isdelete: false };

    if (search && searchFields.length) {
      const safe = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = searchFields.map((field) => ({
        [field]: { $regex: safe, $options: "i" },
      }));
    }

    if (status && status !== "All") {
      filter.status = status;
    }

    const total = await model.countDocuments(filter);
    const data = await model
      .find(filter)
      .populate(populate)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    res.status(200).json({
      success: true,
      data,
      total,
      page,
      totalPages: Math.ceil(total / limit) || 1,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
