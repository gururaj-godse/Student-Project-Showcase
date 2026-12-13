
const Review = require("../models/Review");
const Project = require("../models/Project");
const Assignment = require("../models/Assignment");

// SUBMIT REVIEW
exports.submitReview = async (req, res) => {
    try {
        const {
            projectId,
            codeQuality,
            innovation,
            presentation,
            feedback
        } = req.body;

        if (!projectId || !codeQuality || !innovation ||
            !presentation || !feedback) {
            return res.status(400).json({
                message: "All review fields are required"
            });
        }

        const project = await Project.findById(projectId);

        if (!project) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        if (project.owner.toString() === req.user.id) {
            return res.status(403).json({
                message: "You cannot review your own project"
            });
        }
        const assigned = await Assignment.findOne({
    project: projectId,
    reviewer: req.user.id
});

if (!assigned) {
    return res.status(403).json({
        message: "You are not assigned to review this project"
    });
}

        const review = await Review.create({
            project: projectId,
            reviewer: req.user.id,
            ratings: {
                codeQuality,
                innovation,
                presentation
            },
            feedback
        });

        res.status(201).json({
            message: "Review submitted successfully",
            review
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "You have already reviewed this project"
            });
        }

        res.status(500).json({
            message: error.message
        });
    }
};


// GET REVIEWS FOR A PROJECT
exports.getProjectReviews = async (req, res) => {
    try {
        const project = await Project.findById(req.params.projectId);

        if (!project) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        // Only project owner can view its reviews
        if (project.owner.toString() !== req.user.id) {
            return res.status(403).json({
                message: "You are not authorized to view these reviews"
            });
        }

        const reviews = await Review.find({
            project: req.params.projectId
        }).populate("reviewer", "name");

        res.status(200).json({
            count: reviews.length,
            reviews
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};
