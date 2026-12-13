
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middlewares/authMiddleware");

const {
    createProject,
    getProjects,
    getMyProjects,
    updateProject
} = require("../controllers/projectController");

// View all projects
router.get("/", getProjects);

// View logged-in student's projects
router.get("/my-projects", authMiddleware, getMyProjects);

// Submit project
router.post("/", authMiddleware, createProject);

// Update / resubmit own project
router.put("/:projectId", authMiddleware, updateProject);

module.exports = router;
