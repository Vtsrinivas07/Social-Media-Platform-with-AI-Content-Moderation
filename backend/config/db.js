const mongoose = require("mongoose");

const DEFAULT_LOCAL_URI = "mongodb://127.0.0.1:27017/socialai";

const resolveMongoUris = () => {
    const uris = [process.env.MONGO_URI, DEFAULT_LOCAL_URI].filter(Boolean);
    return [...new Set(uris)];
};

const connectToMongo = async (mongoUri) => {
    if (mongoose.connection.readyState !== 0) {
        await mongoose.disconnect();
    }

    await mongoose.connect(mongoUri, {
        serverSelectionTimeoutMS: 5000,
    });
};

module.exports = async () => {
    const mongoUris = resolveMongoUris();

    if (!process.env.MONGO_URI) {
        console.warn(`MONGO_URI is not set. Trying local MongoDB at ${DEFAULT_LOCAL_URI}.`);
    }

    let lastError = null;

    for (let index = 0; index < mongoUris.length; index += 1) {
        const mongoUri = mongoUris[index];

        try {
            await connectToMongo(mongoUri);

            if (index === 0) {
                console.log("MongoDB connected successfully");
            } else {
                console.warn(`MongoDB connected using fallback URI: ${mongoUri}`);
            }

            return;
        } catch (error) {
            lastError = error;
            console.error(`MongoDB connection error for ${mongoUri}:`, error.message || error);
        }
    }

    if (lastError) {
        console.warn(
            "Continuing without an active MongoDB connection. Set MONGO_URI to a valid Atlas URI or start MongoDB locally."
        );
    }
};

module.exports.resolveMongoUris = resolveMongoUris;
