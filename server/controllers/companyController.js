import Company from "../models/Company.js";
import Lead from "../models/Lead.js";

export const createCompany = async (req, res) => {
  try {
    const company = await Company.create({
      ...req.body,
      createdBy: req.userId,
    });
    res.status(201).json({ message: "Company created successfully", company });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getCompanies = async (req, res) => {
  try {
    const companies = await Company.find({ isdelete: false }).sort({
      createdAt: -1,
    });
    res.json(companies);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getCompanyById = async (req, res) => {
  try {
    const company = await Company.findOne({
      _id: req.params.id,
      isdelete: false,
    });
    if (!company) return res.status(404).json({ message: "Company not found" });

    const leads = await Lead.find({
      company: req.params.id,
      isdelete: false,
    }).populate("assignedTo", "name email");

    res.json({ company, leads });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const updateCompany = async (req, res) => {
  try {
    const company = await Company.findOneAndUpdate(
      { _id: req.params.id, isdelete: false },
      req.body,
      { new: true },
    );
    if (!company) return res.status(404).json({ message: "Company not found" });
    res.json({ message: "Company updated successfully", company });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const deleteCompany = async (req, res) => {
  try {
    const company = await Company.findByIdAndUpdate(
      req.params.id,
      { isdelete: true },
      { new: true },
    );
    if (!company) return res.status(404).json({ message: "Company not found" });
    res.json({ message: "Company deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
