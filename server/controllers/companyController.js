import Company from "../models/Company.js";
import Lead from "../models/Lead.js";

import {
  create,
  getAll,
  updateById,
  deleteOne,
  getById,
} from "./common_controllers.js";

export const createCompany = (req, res) => {
  req.body.createdBy = req.userId;
  return create(req, res, Company);
};

export const getCompanies = (req, res) => getAll(req, res, Company);

export const getCompanyById = (req, res) =>
  getById(req, res, Company, async (company) => {
    const leads = await Lead.find({
      company: company._id,
      isdelete: false,
    }).populate("assignedTo", "name email");
    return { company, leads };
  });
export const updateCompany = (req, res) => updateById(req, res, Company);

export const deleteCompany = (req, res) => deleteOne(req, res, Company);
