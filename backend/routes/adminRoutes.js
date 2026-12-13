
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middlewares/authMiddleware");
const adminMiddleware = require("../middlewares/adminMiddleware");

const {
    getDashboardStats,
    getAllUsers,
    getAllProjects,
    getAllAssignments
} = require("../controllers/adminController");

// All admin routes require authentication and admin role
router.use(authMiddleware, adminMiddleware);

router.get("/stats", getDashboardStats);
router.get("/users", getAllUsers);
router.get("/projects", getAllProjects);
router.get("/assignments", getAllAssignments);

module.exports = router;
