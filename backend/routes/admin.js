const router = require("express").Router();
const {
    getLogs,
    getFlaggedContent,
    updateContentStatus,
    getStats
} = require("../controllers/adminController");
const auth = require("../middleware/auth");

// Admin middleware to check role
const isAdmin = (req, res, next) => {
    if (req.user.role !== "admin") {
        return res.status(403).json({ error: "Admin access required" });
    }
    next();
};

// All routes require authentication and admin role
router.use(auth);
router.use(isAdmin);

router.get("/logs", getLogs);
router.get("/flagged", getFlaggedContent);
router.get("/stats", getStats);
router.patch("/content/:id/status", updateContentStatus);

module.exports = router;
