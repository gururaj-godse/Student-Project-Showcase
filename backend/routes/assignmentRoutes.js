
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middlewares/authMiddleware");
const adminMiddleware = require("../middlewares/adminMiddleware");

const {
    assignReviewer,
    getMyAssignments
} = require("../controllers/assignmentController");

router.post("/", authMiddleware, adminMiddleware, assignReviewer);

router.get("/my-assignments", authMiddleware, getMyAssignments);

module.exports = router;
