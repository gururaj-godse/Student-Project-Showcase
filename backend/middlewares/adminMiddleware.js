const adminMiddleware = (req, res, next) => {
    console.log("USER FROM TOKEN:", req.user);

    if (req.user.role !== "admin") {
        return res.status(403).json({
            message: "Admin access required",
            receivedRole: req.user.role
        });
    }

    next();
};

module.exports = adminMiddleware;