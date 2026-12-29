import Lead from "../models/Lead.js";

import {
  create,
  getPaginated,
  getById,
  updateById,
  deleteOne,
} from "./common_controllers.js";

const populate = [
  { path: "assignedTo", select: "name email" },
  { path: "company", select: "name industry location" },
];

const setRefs = (body) => {
  body.assignedTo = body.assignedTo || null;
  body.company = body.company || null;
};

export const createLead = (req, res) => {
  setRefs(req.body);
  req.body.createdBy = req.userId;
  return create(req, res, Lead);
};

export const getLeads = (req, res) =>
  getPaginated(req, res, Lead, {
    searchFields: ["name", "email", "phone"],
    populate,
  });

export const getLeadById = (req, res) =>
  getById(req, res, Lead, (lead) => lead.populate(populate));

export const updateLead = (req, res) => {
  setRefs(req.body);
  return updateById(req, res, Lead);
};

export const deleteLead = (req, res) => deleteOne(req, res, Lead);
