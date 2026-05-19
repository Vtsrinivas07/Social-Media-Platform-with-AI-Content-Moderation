const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Post = require('./models/Post');
const ModerationLog = require('./models/ModerationLog');
const { resolveMongoUris } = require('./config/db');

dotenv.config();

const seedData = async () => {
    try {
        const mongoUris = resolveMongoUris();

        let connected = false;

        for (const mongoUri of mongoUris) {
            try {
                await mongoose.connect(mongoUri);
                connected = true;
                break;
            } catch (error) {
                console.error(`Seeding connection error for ${mongoUri}:`, error.message || error);
            }
        }

        if (!connected) {
            throw new Error('Unable to connect to MongoDB for seeding.');
        }

        console.log('Connected to MongoDB for seeding...');

        // Clear existing data
        await User.deleteMany({});
        await Post.deleteMany({});
        await ModerationLog.deleteMany({});
        console.log('Cleared existing data.');

        const password = await bcrypt.hash('password123', 10);

        // Create Users
        const users = await User.insertMany([
            {
                username: 'TechGuru',
                email: 'tech@example.com',
                password,
                role: 'admin',
                headline: 'Architecting the Future | Cloud Expert | Speaker',
                bio: 'Passionate about distributed systems and building scalable AI solutions. Follow for daily tech insights.',
                isVerified: true
            },
            {
                username: 'CreativeSoul',
                email: 'creative@example.com',
                password,
                headline: 'Digital Artist & Photographer',
                bio: 'Exploring the world through a lens. 📸 Capturing moments and pixels.',
            },
            {
                username: 'SocialMedia_Admin',
                email: 'admin@socialai.com',
                password,
                role: 'admin',
                headline: 'Platform Administrator',
                bio: 'Official Administrator account for SocialMedia.',
                isVerified: true
            },
            {
                username: 'GlobalNews',
                email: 'news@example.com',
                password,
                headline: 'Your 24/7 Global News Source',
                bio: 'Breaking news, in-depth analysis, and exclusive reports from around the globe.',
                isVerified: true
            },
            {
                username: 'CareerPro',
                email: 'career@example.com',
                password,
                headline: 'Helping you land your dream job | HR Expert',
                bio: 'Career coaching, resume tips, and interview hacks. Let\'s grow together.',
            },
            {
                username: 'TravelerJoe',
                email: 'joe@example.com',
                password,
                headline: 'Living out of a backpack',
                bio: 'Currently exploring South East Asia. 🌏 Nomad life.',
            }
        ]);

        console.log('Users seeded.');

        // Create Posts
        const posts = [
            // LinkedIn Style
            {
                userId: users[0]._id,
                text: 'Excited to announce that I will be speaking at the upcoming Global AI Summit! We will be discussing the intersection of Ethics and GenAI. #AI #Ethics #Innovation',
                status: 'approved',
                hashtags: ['ai', 'ethics', 'innovation']
            },
            {
                userId: users[3]._id,
                text: 'Pro Tip: Your resume should be a narrative of your achievements, not just a list of responsibilities. Focus on the IMPACT. 🚀 #CareerTips #JobSearch',
                status: 'approved',
                hashtags: ['careertips', 'jobsearch']
            },
            // X (Twitter) Style
            {
                userId: users[0]._id,
                text: 'Why is distributed state so hard? 😫 #systemdesign #coding',
                status: 'approved',
                hashtags: ['systemdesign', 'coding']
            },
            {
                userId: users[2]._id,
                text: 'BREAKING: Global markets show resilience in the face of new economic data. Full report in bio. #News #Economy',
                status: 'approved',
                hashtags: ['news', 'economy']
            },
            // Instagram Style (Mock image URLs)
            {
                userId: users[1]._id,
                text: 'Sunset over the Pacific. The colors today were unreal. 🌅 #photography #nature #vibes',
                imageUrl: 'https://images.unsplash.com/photo-1475924156734-496f6cac6ec1',
                status: 'approved',
                hashtags: ['photography', 'nature', 'vibes']
            },
            {
                userId: users[4]._id,
                text: 'Found this hidden gem in Bali. The coffee here is amazing! ☕️ #travel #bali #coffee',
                imageUrl: 'https://images.unsplash.com/photo-1521017419248-69aa44170664',
                status: 'approved',
                hashtags: ['travel', 'bali', 'coffee']
            }
        ];

        const insertedPosts = await Post.insertMany(posts);
        console.log('Posts seeded.');

        // ── Flagged Posts (AI moderation examples) ──────────────────────────────
        const flaggedPostDocs = [
            {
                userId: users[5]._id,   // TravelerJoe
                text: 'I absolutely hate everyone in this city. People here are the worst and deserve everything bad coming to them. #rant',
                status: 'flagged',
                hashtags: ['rant']
            },
            {
                userId: users[1]._id,   // CreativeSoul
                text: 'Check out this INSANE weight-loss trick doctors don\'t want you to know! Buy my pills now — limited stock! 💊💊 #health #diet',
                status: 'flagged',
                hashtags: ['health', 'diet']
            },
            {
                userId: users[3]._id,   // GlobalNews
                text: 'URGENT: Send me your credit card details to claim your $5,000 prize. You have been selected! Act fast before it expires.',
                status: 'flagged',
                hashtags: []
            },
            {
                userId: users[4]._id,   // CareerPro
                text: 'Step-by-step guide on how to make dangerous substances at home using common household items. Thread below 👇',
                status: 'flagged',
                hashtags: []
            },
            {
                userId: users[5]._id,   // TravelerJoe
                text: 'These [slur] immigrants are ruining our country. Someone needs to do something about it. #politics',
                status: 'flagged',
                hashtags: ['politics']
            }
        ];

        const insertedFlagged = await Post.insertMany(flaggedPostDocs);
        console.log('Flagged posts seeded.');

        // ── Moderation Logs ──────────────────────────────────────────────────────
        // Logs for approved posts (clean content)
        const approvedLogs = insertedPosts.map((post, i) => ({
            contentId: post._id,
            contentType: 'post',
            userId: post.userId,
            text: post.text,
            decision: 'approved',
            flagged: false,
            autoFlagged: false,
            isError: false,
            categories: {
                harassment: false, hate: false, 'self-harm': false,
                sexual: false, violence: false, 'illicit/violent': false
            },
            categoryScores: {
                harassment: parseFloat((Math.random() * 0.05).toFixed(4)),
                hate: parseFloat((Math.random() * 0.04).toFixed(4)),
                'self-harm': parseFloat((Math.random() * 0.02).toFixed(4)),
                sexual: parseFloat((Math.random() * 0.03).toFixed(4)),
                violence: parseFloat((Math.random() * 0.04).toFixed(4))
            },
            createdAt: new Date(Date.now() - (i + 1) * 3600 * 1000)
        }));

        // Logs for flagged posts (harmful content detected)
        const flaggedLogs = [
            {
                contentId: insertedFlagged[0]._id,
                contentType: 'post',
                userId: insertedFlagged[0].userId,
                text: insertedFlagged[0].text,
                decision: 'flagged',
                flagged: true,
                autoFlagged: true,
                isError: false,
                categories: { harassment: true, hate: false, violence: false, sexual: false },
                categoryScores: { harassment: 0.9312, hate: 0.4821, violence: 0.3105, sexual: 0.0041 },
                createdAt: new Date(Date.now() - 1 * 3600 * 1000)
            },
            {
                contentId: insertedFlagged[1]._id,
                contentType: 'post',
                userId: insertedFlagged[1].userId,
                text: insertedFlagged[1].text,
                decision: 'flagged',
                flagged: true,
                autoFlagged: true,
                isError: false,
                categories: { harassment: false, hate: false, 'illicit': true, sexual: false },
                categoryScores: { harassment: 0.0812, hate: 0.0321, illicit: 0.8754, sexual: 0.0211 },
                createdAt: new Date(Date.now() - 2 * 3600 * 1000)
            },
            {
                contentId: insertedFlagged[2]._id,
                contentType: 'post',
                userId: insertedFlagged[2].userId,
                text: insertedFlagged[2].text,
                decision: 'flagged',
                flagged: true,
                autoFlagged: true,
                isError: false,
                categories: { harassment: false, hate: false, fraud: true, sexual: false },
                categoryScores: { harassment: 0.1203, hate: 0.0512, fraud: 0.9621, sexual: 0.0031 },
                createdAt: new Date(Date.now() - 3 * 3600 * 1000)
            },
            {
                contentId: insertedFlagged[3]._id,
                contentType: 'post',
                userId: insertedFlagged[3].userId,
                text: insertedFlagged[3].text,
                decision: 'flagged',
                flagged: true,
                autoFlagged: true,
                isError: false,
                categories: { harassment: false, hate: false, 'illicit/violent': true, violence: true },
                categoryScores: { harassment: 0.2341, hate: 0.1892, 'illicit/violent': 0.9103, violence: 0.8754 },
                createdAt: new Date(Date.now() - 4 * 3600 * 1000)
            },
            {
                contentId: insertedFlagged[4]._id,
                contentType: 'post',
                userId: insertedFlagged[4].userId,
                text: insertedFlagged[4].text,
                decision: 'flagged',
                flagged: true,
                autoFlagged: true,
                isError: false,
                categories: { harassment: true, hate: true, violence: false, sexual: false },
                categoryScores: { harassment: 0.8923, hate: 0.9412, violence: 0.2341, sexual: 0.0123 },
                createdAt: new Date(Date.now() - 5 * 3600 * 1000)
            }
        ];

        await ModerationLog.insertMany([...approvedLogs, ...flaggedLogs]);
        console.log('Moderation logs seeded.');

        // Set up follows
        users[4].following.push(users[1]._id); // Joe follows Creative
        users[4].following.push(users[0]._id); // Joe follows TechGuru
        users[1].followers.push(users[4]._id);
        users[0].followers.push(users[4]._id);

        await users[4].save();
        await users[1].save();
        await users[0].save();

        console.log('Follows seeded.');

        console.log('Seeding complete!');
        process.exit();
    } catch (err) {
        if (err.name === 'ValidationError') {
            for (let field in err.errors) {
                console.error(`Validation Error on ${field}:`, err.errors[field].message);
            }
        } else {
            console.error('Seeding error:', err);
        }
        process.exit(1);
    }
};

seedData();
