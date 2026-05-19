const Post = require("../models/Post");
const ModerationLog = require("../models/ModerationLog");
const moderateText = require("../utils/moderate");
const cloudinary = require("../config/cloudinary");

/**
 * Create a new post with AI moderation
 */
exports.createPost = async (req, res) => {
    try {
        const { text } = req.body;

        if (!text || text.trim().length === 0) {
            return res.status(400).json({ error: "Post text is required" });
        }

        // Moderate the text content
        const moderationResult = await moderateText(text);

        // Fail-closed policy: if moderation API errors, or the API flags the content,
        // or any category score exceeds threshold, mark as "flagged" so admins review.
        const FLAG_SCORE_THRESHOLD = parseFloat(process.env.MODERATION_FLAG_THRESHOLD) || 0.7;
        const scores = moderationResult.category_scores || {};
        const anyHighScore = Object.values(scores).some(s => typeof s === 'number' && s > FLAG_SCORE_THRESHOLD);
        const isError = moderationResult.isError === true;
        const status = (isError || moderationResult.flagged || anyHighScore) ? "flagged" : "approved";

        // Extract hashtags
        const hashtags = text.match(/#[\w\u0080-\uFFFF]+/g)?.map(tag => tag.slice(1).toLowerCase()) || [];

        // Handle media upload if present (image or video)
        let imageUrl = "";
        let videoUrl = "";

        if (req.file) {
            const isVideo = req.file.mimetype.startsWith('video/');
            const folder = isVideo ? "social-media-videos" : "social-media-posts";
            const resourceType = isVideo ? "video" : "image";

            const result = await new Promise((resolve, reject) => {
                const uploadStream = cloudinary.uploader.upload_stream(
                    {
                        folder: folder,
                        resource_type: resourceType
                    },
                    (error, result) => {
                        if (error) reject(error);
                        else resolve(result);
                    }
                );
                uploadStream.end(req.file.buffer);
            });

            if (isVideo) {
                videoUrl = result.secure_url;
            } else {
                imageUrl = result.secure_url;
            }
        }

        // Create post
        const post = await Post.create({
            userId: req.user.id,
            text,
            imageUrl,
            videoUrl,
            status,
            hashtags
        });

        // Log moderation decision
        await ModerationLog.create({
            contentId: post._id,
            contentType: "post",
            userId: req.user.id,
            text,
            decision: status,
            categories: moderationResult.categories,
            categoryScores: moderationResult.category_scores,
            // `flagged` reflects the final stored status (approved/flagged/rejected)
            flagged: status === "flagged",
            // preserve the original API flag for audit
            autoFlagged: moderationResult.flagged,
            isError: moderationResult.isError || false
        });

        // Populate user info
        await post.populate("userId", "username profileImage");

        res.status(201).json(post);
    } catch (error) {
        res.status(500).json({ error: "Failed to create post" });
    }
};

/**
 * Get all approved posts
 */
exports.getPosts = async (req, res) => {
    try {
        const { feedType } = req.query;
        let query = { status: "approved" };

        if (feedType === "following" && req.user) {
            const user = await require("../models/User").findById(req.user.id);
            query.userId = { $in: user.following };
        }

        const posts = await Post.find(query)
            .populate("userId", "username profileImage headline")
            .populate("comments.userId", "username profileImage")

            .sort({ createdAt: -1 })
            .limit(50);

        res.json(posts);
    } catch (error) {
        res.status(500).json({ error: "Failed to get posts" });
    }
};

/**
 * Get a single post by ID
 */
exports.getPostById = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id)
            .populate("userId", "username profileImage")
            .populate("comments.userId", "username profileImage");

        if (!post) {
            return res.status(404).json({ error: "Post not found" });
        }

        res.json(post);
    } catch (error) {
        res.status(500).json({ error: "Failed to get post" });
    }
};

/**
 * Add a comment to a post with AI moderation
 */
exports.addComment = async (req, res) => {
    try {
        const { text } = req.body;
        const { id } = req.params;

        if (!text || text.trim().length === 0) {
            return res.status(400).json({ error: "Comment text is required" });
        }

        // Moderate the comment
        const moderationResult = await moderateText(text);

        // Apply same fail-closed policy for comments
        const FLAG_SCORE_THRESHOLD = parseFloat(process.env.MODERATION_FLAG_THRESHOLD) || 0.7;
        const scores = moderationResult.category_scores || {};
        const anyHighScore = Object.values(scores).some(s => typeof s === 'number' && s > FLAG_SCORE_THRESHOLD);
        const isError = moderationResult.isError === true;
        const status = (isError || moderationResult.flagged || anyHighScore) ? "flagged" : "approved";

        // Find post and add comment
        const post = await Post.findById(id);
        if (!post) {
            return res.status(404).json({ error: "Post not found" });
        }

        const comment = {
            userId: req.user.id,
            text,
            status,
            createdAt: new Date()
        };

        post.comments.push(comment);
        await post.save();

        // Log moderation decision
        await ModerationLog.create({
            contentId: post.comments[post.comments.length - 1]._id,
            contentType: "comment",
            userId: req.user.id,
            text,
            decision: status,
            categories: moderationResult.categories,
            categoryScores: moderationResult.category_scores,
            // reflect final status in logs
            flagged: status === "flagged",
            autoFlagged: moderationResult.flagged,
            isError: moderationResult.isError || false
        });

        await post.populate("userId", "username profileImage");
        await post.populate("comments.userId", "username profileImage");

        res.status(201).json(post);
    } catch (error) {
        res.status(500).json({ error: "Failed to add comment" });
    }
};

/**
 * Like/unlike a post
 */
exports.toggleLike = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) {
            return res.status(404).json({ error: "Post not found" });
        }

        const likeIndex = post.likes.indexOf(req.user.id);

        if (likeIndex > -1) {
            // Unlike
            post.likes.splice(likeIndex, 1);
        } else {
            // Like
            post.likes.push(req.user.id);
        }

        await post.save();
        res.json(post);
    } catch (error) {
        res.status(500).json({ error: "Failed to toggle like" });
    }
};

/**
 * Delete a post (only by owner or admin)
 */
exports.deletePost = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);

        if (!post) {
            return res.status(404).json({ error: "Post not found" });
        }

        // Check authorization
        if (post.userId.toString() !== req.user.id && req.user.role !== "admin") {
            return res.status(403).json({ error: "Not authorized" });
        }

        await Post.findByIdAndDelete(req.params.id);
        res.json({ message: "Post deleted successfully" });
    } catch (error) {
        res.status(500).json({ error: "Failed to delete post" });
    }
};
