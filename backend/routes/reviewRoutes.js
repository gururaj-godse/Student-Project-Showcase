const express = require("express");
const router = express.Router();

const authMiddleware = require("../middlewares/authMiddleware");

const {
    submitReview,
    getProjectReviews
} = require("../controllers/reviewController");

router.post("/", authMiddleware, submitReview);

router.get("/:projectId", authMiddleware, getProjectReviews);

module.exports = router;