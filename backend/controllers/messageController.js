const Message = require("../models/Message");
const User = require("../models/User");

// Send a message
exports.sendMessage = async (req, res) => {
    try {
        const { receiverId, text } = req.body;
        const senderId = req.user.id;

        if (!text || !receiverId) {
            return res.status(400).json({ error: "Missing required fields" });
        }

        const message = await Message.create({
            senderId,
            receiverId,
            text
        });

        await message.populate("senderId receiverId", "username profileImage");

        res.status(201).json(message);
    } catch (error) {
        res.status(500).json({ error: "Failed to send message" });
    }
};

// Get conversation with a specific user
exports.getConversation = async (req, res) => {
    try {
        const { userId } = req.params;
        const currentUserId = req.user.id;

        const messages = await Message.find({
            $or: [
                { senderId: currentUserId, receiverId: userId },
                { senderId: userId, receiverId: currentUserId }
            ]
        })
            .sort({ createdAt: 1 })
            .populate("senderId receiverId", "username profileImage");

        res.json(messages);
    } catch (error) {
        res.status(500).json({ error: "Failed to get conversation" });
    }
};

// Get list of conversations (users chatted with)
exports.getConversationsList = async (req, res) => {
    try {
        const currentUserId = req.user.id;

        // Find all unique users exchanged messages with
        const messages = await Message.find({
            $or: [{ senderId: currentUserId }, { receiverId: currentUserId }]
        })
            .sort({ createdAt: -1 })
            .populate("senderId receiverId", "username profileImage");

        const conversationsMap = new Map();

        messages.forEach(msg => {
            const isSender = msg.senderId._id.toString() === currentUserId;
            const otherUser = isSender ? msg.receiverId : msg.senderId;
            const otherUserId = otherUser._id.toString();

            if (!conversationsMap.has(otherUserId)) {
                conversationsMap.set(otherUserId, {
                    user: otherUser,
                    lastMessage: msg
                });
            }
        });

        res.json(Array.from(conversationsMap.values()));
    } catch (error) {
        res.status(500).json({ error: "Failed to get conversations" });
    }
};
