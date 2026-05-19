const mongoose = require("mongoose");

const moderationLogSchema = new mongoose.Schema({
    contentId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true
    },
    contentType: {
        type: String,
        enum: ["post", "comment"],
        required: true
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    text: {
        type: String,
        required: true
    },
    decision: {
        type: String,
        enum: ["approved", "flagged", "rejected"],
        required: true
    },
    categories: {
        type: Object,
        default: {}
    },
    categoryScores: {
        type: Object,
        default: {}
    },
    flagged: {
        type: Boolean,
        default: false
    },
    autoFlagged: {
        type: Boolean,
        default: false
    },
    isError: {
        type: Boolean,
        default: false
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model("ModerationLog", moderationLogSchema);
