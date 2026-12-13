
const mongoose = require("mongoose");

const assignmentSchema = new mongoose.Schema({
    project: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Project",
        required: true
    },
    reviewer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    assignedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    }
}, { timestamps: true });

assignmentSchema.index(
    { project: 1, reviewer: 1 },
    { unique: true }
);

module.exports = mongoose.model("Assignment", assignmentSchema);
