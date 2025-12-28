const User = require("../models/User");
const Post = require("../models/Post");

/**
 * Search users and posts
 */
exports.search = async (req, res) => {
    try {
        const { query } = req.query;
        if (!query) {
            return res.status(400).json({ error: "Search query is required" });
        }

        // Search users
        const users = await User.find({
            $or: [
                { username: { $regex: query, $options: "i" } },
                { headline: { $regex: query, $options: "i" } }
            ]
        }).select("username profileImage headline").limit(10);

        // Search posts by hashtag
        const posts = await Post.find({
            status: "approved",
            hashtags: { $regex: query, $options: "i" }
        }).populate("userId", "username profileImage").limit(20);

        res.json({ users, posts });
    } catch (error) {
        res.status(500).json({ error: "Search failed" });
    }
};
