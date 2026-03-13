import mongoose from "mongoose";
import workspaceMemberSchema from "./workspaceMemberModel.js";

const workspaceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Workspace name is required"],
      trim: true,
      maxlength: 100,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },

    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // 🔥 Separated schema used here (clean & modular)
    members: {
      type: [workspaceMemberSchema],
      default: [],
    },

    // Soft delete (production SaaS standard)
    isDeleted: {
      type: Boolean,
      default: false,
      index: true,
    },

    // Optional but useful for future scaling
    visibility: {
      type: String,
      enum: ["private", "public"],
      default: "private",
    },
  },
  {
    timestamps: true,
  },
);

// 🔥 Critical index for fast dashboard queries
// workspaceSchema.index({ "members.user": 1 });
// workspaceSchema.index({ owner: 1, isDeleted: 1 });

export const Workspace = mongoose.model("Workspace", workspaceSchema);

