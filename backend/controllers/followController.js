const User = require("../models/User");

/**
 * Follow a user
 */
exports.followUser = async (req, res) => {
    try {
        const userToFollow = await User.findById(req.params.id);
        const currentUser = await User.findById(req.user.id);

        if (!userToFollow) {
            return res.status(404).json({ error: "User not found" });
        }

        if (req.params.id === req.user.id) {
            return res.status(400).json({ error: "You cannot follow yourself" });
        }

        if (currentUser.following.includes(req.params.id)) {
            return res.status(400).json({ error: "Already following this user" });
        }

        // Add to following
        currentUser.following.push(req.params.id);
        await currentUser.save();

        // Add to followers
        userToFollow.followers.push(req.user.id);
        await userToFollow.save();

        res.json({ message: "Successfully followed user" });
    } catch (error) {
        res.status(500).json({ error: "Failed to follow user" });
    }
};

/**
 * Unfollow a user
 */
exports.unfollowUser = async (req, res) => {
    try {
        const userToUnfollow = await User.findById(req.params.id);
        const currentUser = await User.findById(req.user.id);

        if (!userToUnfollow) {
            return res.status(404).json({ error: "User not found" });
        }

        const followingIndex = currentUser.following.indexOf(req.params.id);
        if (followingIndex === -1) {
            return res.status(400).json({ error: "Not following this user" });
        }

        // Remove from following
        currentUser.following.splice(followingIndex, 1);
        await currentUser.save();

        // Remove from followers
        const followerIndex = userToUnfollow.followers.indexOf(req.user.id);
        if (followerIndex > -1) {
            userToUnfollow.followers.splice(followerIndex, 1);
            await userToUnfollow.save();
        }

        res.json({ message: "Successfully unfollowed user" });
    } catch (error) {
        res.status(500).json({ error: "Failed to unfollow user" });
    }
};
