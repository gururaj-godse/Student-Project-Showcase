
const User = require("../models/user");
const Project = require("../models/Project");
const Assignment = require("../models/Assignment");

// Get dashboard statistics
const getDashboardStats = async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        const totalStudents = await User.countDocuments({ role: "student" });
        const totalReviewers = await User.countDocuments({ role: "reviewer" });
        const totalAdmins = await User.countDocuments({ role: "admin" });
        const totalProjects = await Project.countDocuments();
        const totalAssignments = await Assignment.countDocuments();

        res.status(200).json({
            stats: {
                totalUsers,
                totalStudents,
                totalReviewers,
                totalAdmins,
                totalProjects,
                totalAssignments
            }
        });
    } catch (error) {
        res.status(500).json({
            message: "Unable to fetch dashboard statistics",
            error: error.message
        });
    }
};

// Get all registered users (never expose passwords)
const getAllUsers = async (req, res) => {
    try {
        const users = await User.find()
            .select("-password")
            .sort({ createdAt: -1 });

        res.status(200).json({ users });
    } catch (error) {
        res.status(500).json({
            message: "Unable to fetch users",
            error: error.message
        });
    }
};

// Get all submitted projects with owner details
const getAllProjects = async (req, res) => {
    try {
        const projects = await Project.find()
            .populate("owner", "name email role")
            .sort({ createdAt: -1 });

        res.status(200).json({ projects });
    } catch (error) {
        res.status(500).json({
            message: "Unable to fetch projects",
            error: error.message
        });
    }
};

// Get all reviewer assignments with project and reviewer details
const getAllAssignments = async (req, res) => {
    try {
        const assignments = await Assignment.find()
            .populate("project", "title description")
            .populate("reviewer", "name email")
            .populate("assignedBy", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({ assignments });
    } catch (error) {
        res.status(500).json({
            message: "Unable to fetch assignments",
            error: error.message
        });
    }
};

module.exports = {
    getDashboardStats,
    getAllUsers,
    getAllProjects,
    getAllAssignments
};
