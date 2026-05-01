import mongoose from "mongoose";

const taskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, "Task title is required"],
    trim: true,
    minlength: 2,
    maxlength: 200
  },
  description: {
    type: String,
    trim: true,
    maxlength: 1000,
    default: ""
  },
  status: {
    type: String,
    enum: ["todo", "in-progress", "done"],
    default: "todo",
    index: true 
  },
  dueDate: {
    type: Date
  },
  project: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Project",
    required: true,
    index: true
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    index: true // Kept here...
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true
  }
}, {
  timestamps: true
});

taskSchema.index({ project: 1, status: 1 });
taskSchema.index({ createdAt: -1 });
taskSchema.index({ title: "text", description: "text" });

taskSchema.pre("save", async function () {
  if (this.isNew && this.dueDate) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (this.dueDate < today) {
      throw new Error("Due date cannot be in the past");
    }
  }
});

export default mongoose.model("Task", taskSchema);