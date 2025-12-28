const User = require("../models/User");
const Post = require("../models/Post");
const moderateText = require("../utils/moderate");
const cloudinary = require("../config/cloudinary");

/**
 * Get user profile by username
 */
exports.getProfile = async (req, res) => {
    try {
        const user = await User.findOne({ username: req.params.username })
            .select("-password")
            .populate("followers", "username profileImage")
            .populate("following", "username profileImage");

        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }

        // Get user's posts
        const posts = await Post.find({ userId: user._id, status: "approved" })
            .populate("userId", "username profileImage")
            .sort({ createdAt: -1 });

        res.json({ user, posts });
    } catch (error) {
        res.status(500).json({ error: "Failed to get profile" });
    }
};

/**
 * Update user profile
 */
exports.updateProfile = async (req, res) => {
    try {
        const { bio, headline, removeImage } = req.body;
        const userId = req.user.id;

        // Moderate bio and headline
        if (bio) {
            const bioModeration = await moderateText(bio);
            if (bioModeration.flagged) {
                return res.status(400).json({ error: "Bio content violates community standards" });
            }
        }

        if (headline) {
            const headlineModeration = await moderateText(headline);
            if (headlineModeration.flagged) {
                return res.status(400).json({ error: "Headline content violates community standards" });
            }
        }

        let profileImage = undefined;
        if (req.file) {
            const result = await new Promise((resolve, reject) => {
                const uploadStream = cloudinary.uploader.upload_stream(
                    { folder: "social-media-profiles" },
                    (error, result) => {
                        if (error) reject(error);
                        else resolve(result);
                    }
                );
                uploadStream.end(req.file.buffer);
            });
            profileImage = result.secure_url;
        }

        const updateData = { bio, headline };
        if (profileImage) {
            updateData.profileImage = profileImage;
        }

        // Handle image removal
        if (removeImage === 'true') {
            updateData.profileImage = ""; // Or undefined, but likely empty string is better to overwrite
        }

        const updatedUser = await User.findByIdAndUpdate(
            userId,
            updateData,
            { new: true }
        ).select("-password");

        res.json(updatedUser);
    } catch (error) {
        res.status(500).json({ error: "Failed to update profile" });
    }
};
