import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import User from "../models/User.js";

import { getAll, getById, deleteOne } from "./common_controllers.js";

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET_KEY;
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET;

if (!JWT_SECRET || !JWT_REFRESH_SECRET) {
  throw new Error("JWT secrets not defined in .env");
}

const HIDE = "-password -refreshToken";

const generateTokens = (userId) => {
  const accessToken = jwt.sign({ id: userId }, JWT_SECRET, {
    expiresIn: "15m",
  });
  const refreshToken = jwt.sign({ id: userId }, JWT_REFRESH_SECRET, {
    expiresIn: "7d",
  });
  return { accessToken, refreshToken };
};

export const createUser = async (req, res) => {
  const { name, email, password, Active } = req.body;
  try {
    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) return res.status(400).json({ message: "User already exists" });

    const newUser = new User({
      name,
      email: email.toLowerCase(),
      password,
      Active,
    });
    const { accessToken, refreshToken } = generateTokens(newUser._id);

    newUser.refreshToken = refreshToken;
    await newUser.save();

    res.status(201).json({
      message: "User created successfully",
      accessToken,
      refreshToken,
      user: { id: newUser._id, name: newUser.name, email: newUser.email },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const loginUser = async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({
      email: email.toLowerCase(),
      isdelete: false,
    });
    if (!user) return res.status(404).json({ message: "User not found" });

    if (!user.Active) {
      return res
        .status(403)
        .json({ message: "Account is inactive. Please contact admin" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
      return res.status(400).json({ message: "Invalid credentials" });

    const { accessToken, refreshToken } = generateTokens(user._id);

    user.refreshToken = refreshToken;
    await user.save();

    res.json({
      message: "Login successful",
      accessToken,
      refreshToken,
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const refreshAccessToken = async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) {
    return res.status(401).json({ message: "Refresh token is required" });
  }

  try {
    const decoded = jwt.verify(refreshToken, JWT_REFRESH_SECRET);

    const user = await User.findOne({
      _id: decoded.id,
      refreshToken,
      isdelete: false,
    });
    if (!user || !user.Active) {
      return res.status(403).json({ message: "Invalid refresh token" });
    }

    const tokens = generateTokens(user._id);

    user.refreshToken = tokens.refreshToken;
    await user.save();

    res.json(tokens);
  } catch (err) {
    res.status(403).json({ message: "Expired or invalid refresh token" });
  }
};

export const logoutUser = async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.userId, { refreshToken: null });
    res.json({ message: "Logged out successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getUsers = (req, res) =>
  getAll(req, res, User, "", { createdAt: -1 }, HIDE);

export const getUserById = (req, res) => getById(req, res, User, null, HIDE);

export const updateUser = async (req, res) => {
  try {
    const { name, email, password, Active } = req.body;

    const user = await User.findOne({ _id: req.params.id, isdelete: false });
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "User not found" });

    if (name !== undefined) user.name = name;
    if (email !== undefined) user.email = email.toLowerCase();
    if (Active !== undefined) user.Active = Active;
    if (password) user.password = password;
    await user.save();

    const { password: _p, refreshToken: _r, ...data } = user.toObject();
    res.status(200).json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteUser = (req, res) =>
  deleteOne(req, res, User, { refreshToken: null });
