const dotenv = require('dotenv');
dotenv.config();

const connectDB = require('../config/db');
const ModerationLog = require('../models/ModerationLog');
const Post = require('../models/Post');

(async () => {
    try {
        await connectDB();
        console.log('Connected to DB for moderation log sync.');

        const logs = await ModerationLog.find();
        console.log(`Found ${logs.length} moderation logs.`);

        let updated = 0;

        for (const log of logs) {
            let finalFlagged = false;

            if (log.contentType === 'post') {
                const post = await Post.findById(log.contentId).select('status');
                if (post) finalFlagged = post.status === 'flagged';
            } else if (log.contentType === 'comment') {
                // find the post that has the comment
                const post = await Post.findOne({ 'comments._id': log.contentId }).select('comments.status comments._id');
                if (post) {
                    const comment = post.comments.id(log.contentId);
                    if (comment) finalFlagged = comment.status === 'flagged';
                }
            }

            const autoFlag = !!log.autoFlagged || !!log.flagged; // fallback

            // Update only if different
            if (log.flagged !== finalFlagged || log.autoFlagged !== autoFlag) {
                log.flagged = finalFlagged;
                log.autoFlagged = autoFlag;
                await log.save();
                updated++;
            }
        }

        console.log(`Updated ${updated} moderation logs.`);
        process.exit(0);
    } catch (err) {
        console.error('Sync failed:', err);
        process.exit(1);
    }
})();
