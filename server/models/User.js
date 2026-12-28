import bcrypt from "bcryptjs";
import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: { type: String, required: true },
  Active: { type: Boolean, default: true },
  isdelete: { type: Boolean, default: false },
  refreshToken: { type: String, default: null },
  createdAt: { type: Date, default: Date.now },
});

userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.comparePassword = function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

userSchema.pre("findOneAndUpdate", async function () {
  const update = this.getUpdate();
  if (!update?.password || typeof update.password !== "string") return;

  const salt = await bcrypt.genSalt(10);
  update.password = await bcrypt.hash(update.password, salt);
});

const User = mongoose.model("User", userSchema);
export default User;
