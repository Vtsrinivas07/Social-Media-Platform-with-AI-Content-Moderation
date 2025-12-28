const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Post = require('./models/Post');
const ModerationLog = require('./models/ModerationLog');

dotenv.config();

const seedData = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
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
                status: 'approved'
            },
            {
                userId: users[3]._id,
                text: 'Pro Tip: Your resume should be a narrative of your achievements, not just a list of responsibilities. Focus on the IMPACT. 🚀 #CareerTips #JobSearch',
                status: 'approved'
            },
            // X (Twitter) Style
            {
                userId: users[0]._id,
                text: 'Why is distributed state so hard? 😫 #systemdesign #coding',
                status: 'approved'
            },
            {
                userId: users[2]._id,
                text: 'BREAKING: Global markets show resilience in the face of new economic data. Full report in bio. #News #Economy',
                status: 'approved'
            },
            // Instagram Style (Mock image URLs)
            {
                userId: users[1]._id,
                text: 'Sunset over the Pacific. The colors today were unreal. 🌅 #photography #nature #vibes',
                imageUrl: 'https://images.unsplash.com/photo-1475924156734-496f6cac6ec1',
                status: 'approved'
            },
            {
                userId: users[4]._id,
                text: 'Found this hidden gem in Bali. The coffee here is amazing! ☕️ #travel #bali #coffee',
                imageUrl: 'https://images.unsplash.com/photo-1521017419248-69aa44170664',
                status: 'approved'
            }
        ];

        await Post.insertMany(posts);
        console.log('Posts seeded.');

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
