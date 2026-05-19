const ModerationLog = require("../models/ModerationLog");
const Post = require("../models/Post");

/**
 * Get all moderation logs (admin only)
 */
exports.getLogs = async (req, res) => {
    try {
        const logs = await ModerationLog.find()
            .populate("userId", "username email")
            .sort({ createdAt: -1 })
            .limit(100);

        res.json(logs);
    } catch (error) {
        res.status(500).json({ error: "Failed to get moderation logs" });
    }
};

/**
 * Get flagged content (admin only)
 */
exports.getFlaggedContent = async (req, res) => {
    try {
        const flaggedPosts = await Post.find({ status: "flagged" })
            .populate("userId", "username email")
            .sort({ createdAt: -1 });

        res.json(flaggedPosts);
    } catch (error) {
        res.status(500).json({ error: "Failed to get flagged content" });
    }
};

/**
 * Update content status (admin only)
 */
exports.updateContentStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!["approved", "flagged", "rejected"].includes(status)) {
            return res.status(400).json({ error: "Invalid status" });
        }

        const post = await Post.findByIdAndUpdate(
            id,
            { status },
            { new: true }
        ).populate("userId", "username email");

        if (!post) {
            return res.status(404).json({ error: "Post not found" });
        }

        // Sync with ModerationLog to reflect manual override
        await ModerationLog.findOneAndUpdate(
            { contentId: id },
            { decision: status }
        );

        res.json(post);
    } catch (error) {
        res.status(500).json({ error: "Failed to update status" });
    }
};

/**
 * Bulk update content status (admin only)
 * Body: { ids: [postId,...], status: 'approved'|'flagged'|'rejected' }
 */
exports.bulkUpdateContentStatus = async (req, res) => {
    try {
        const { ids, status } = req.body;

        if (!Array.isArray(ids) || ids.length === 0) {
            return res.status(400).json({ error: "No ids provided" });
        }

        if (!["approved", "flagged", "rejected"].includes(status)) {
            return res.status(400).json({ error: "Invalid status" });
        }

        // Update posts
        const result = await Post.updateMany({ _id: { $in: ids } }, { status });

        // Sync moderation logs for these content ids
        await require("../models/ModerationLog").updateMany(
            { contentId: { $in: ids } },
            { decision: status, flagged: status === "flagged" }
        );

        res.json({ modifiedCount: result.modifiedCount || result.nModified || 0 });
    } catch (error) {
        res.status(500).json({ error: "Failed to bulk update status" });
    }
};

/**
 * Get moderation statistics (admin only)
 */
exports.getStats = async (req, res) => {
    try {
        const totalPosts = await Post.countDocuments();
        const approvedPosts = await Post.countDocuments({ status: "approved" });
        const flaggedPosts = await Post.countDocuments({ status: "flagged" });
        const rejectedPosts = await Post.countDocuments({ status: "rejected" });

        const totalLogs = await ModerationLog.countDocuments();
        const flaggedLogs = await ModerationLog.countDocuments({ flagged: true });

        res.json({
            posts: {
                total: totalPosts,
                approved: approvedPosts,
                flagged: flaggedPosts,
                rejected: rejectedPosts
            },
            moderation: {
                totalChecks: totalLogs,
                flaggedContent: flaggedLogs,
                flagRate: totalLogs > 0 ? ((flaggedLogs / totalLogs) * 100).toFixed(2) : 0
            }
        });
    } catch (error) {
        res.status(500).json({ error: "Failed to get statistics" });
    }
};
