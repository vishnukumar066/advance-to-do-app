import mongoose from "mongoose";

const boardSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Board name is required"],
      trim: true,
      maxlength: 100,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },

    //Each board belongs to a workspace
    workspace: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Workspace",
      required: true,
      index: true,
    },

    //Who created the board
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    //Archive instead of delete
    isArchived: {
      type: Boolean,
      default: false,
      index: true,
    },

    //for future analytics
    color: {
      type: String,
      default: "#6366f1",
    },
  },
  { timestamps: true },
);

//Critical index for fast queries
boardSchema.index({ workspace: 1, isArchived: 1 });

export const Board = mongoose.model("Board", boardSchema);
