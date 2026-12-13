
const Assignment = require("../models/Assignment");
const Project = require("../models/Project");
const User = require("../models/user");

// ASSIGN REVIEWER
exports.assignReviewer = async (req, res) => {
    try {
        const { projectId, reviewerId } = req.body;

        if (!projectId || !reviewerId) {
            return res.status(400).json({
                message: "Project ID and reviewer ID are required"
            });
        }

        const project = await Project.findById(projectId);
        const reviewer = await User.findById(reviewerId);

        if (!project || !reviewer) {
            return res.status(404).json({
                message: "Project or reviewer not found"
            });
        }

        if (project.owner.toString() === reviewerId) {
            return res.status(400).json({
                message: "Project owner cannot review their own project"
            });
        }

        if (reviewer.role !== "reviewer") {
            return res.status(400).json({
                message: "Selected user is not a reviewer"
            });
        }

        const assignment = await Assignment.create({
            project: projectId,
            reviewer: reviewerId,
            assignedBy: req.user.id
        });

        res.status(201).json({
            message: "Reviewer assigned successfully",
            assignment
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "Reviewer already assigned"
            });
        }

        res.status(500).json({
            message: error.message
        });
    }
};


// VIEW MY ASSIGNMENTS
exports.getMyAssignments = async (req, res) => {
    try {
        const assignments = await Assignment.find({
            reviewer: req.user.id
        })
        .populate("project")
        .sort({ createdAt: -1 });

        res.status(200).json({
            count: assignments.length,
            assignments
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};
