
const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema({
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
    ratings: {
        codeQuality: {
            type: Number,
            min: 1,
            max: 5,
            required: true
        },
        innovation: {
            type: Number,
            min: 1,
            max: 5,
            required: true
        },
        presentation: {
            type: Number,
            min: 1,
            max: 5,
            required: true
        }
    },
    feedback: {
        type: String,
        required: true
    }
}, { timestamps: true });

reviewSchema.index(
    { project: 1, reviewer: 1 },
    { unique: true }
);

module.exports = mongoose.model("Review", reviewSchema);
