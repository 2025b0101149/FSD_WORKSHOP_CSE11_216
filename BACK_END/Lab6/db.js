import mongoose from "mongoose";
const connectDB = async () => {
    const connectionString = process.env.MONGODB_URI || process.env.MONGO_URI;
    if (!connectionString) {
        throw new Error("Set MONGODB_URI or MONGO_URI in the environment");
    }

    const parsedUri = new URL(connectionString);
    if (!["mongodb:", "mongodb+srv:"].includes(parsedUri.protocol)) {
        throw new Error("MongoDB URI must start with mongodb:// or mongodb+srv://");
    }

    const username = process.env.MONGODB_USERNAME;
    const password = process.env.MONGODB_PASSWORD;
    if (username || password) {
        if (!username || !password) {
            throw new Error("Set both MONGODB_USERNAME and MONGODB_PASSWORD");
        }
        parsedUri.username = username;
        parsedUri.password = password;
    } else if (!parsedUri.username || !parsedUri.password) {
        throw new Error(
            "MongoDB credentials are missing. Set MONGODB_USERNAME and MONGODB_PASSWORD in .env or provide a complete authenticated MongoDB URI."
        );
    }

    await mongoose.connect(parsedUri.toString());
    console.log("MongoDB connected successfully.");
};
export default connectDB;