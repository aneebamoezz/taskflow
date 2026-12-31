// Makes an existing user the owner. Does nothing if the app already has an owner.
// To run, from the backend folder:  node src/scripts/makeOwner.js you@example.com
import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import User from "../models/User.js";

const email = process.argv[2]?.trim();
if (!email) {
    console.log("Usage: node src/scripts/makeOwner.js you@example.com");
    process.exit(1);
}

dotenv.config();
await connectDB();

try {
    const owner = await User.findOne({ role: "owner" });
    if (owner) {
        console.log(`No change: the app already has an owner (${owner.email})`);
    } else {
        const user = await User.findOneAndUpdate({ email }, { $set: { role: "owner" } });
        if (user) {
            console.log(`${email} is now the owner. Log out and log in again.`);
        } else {
            console.log(`No user found with email ${email}`);
            process.exitCode = 1;
        }
    }
} catch (error) {
    console.log("Error in makeOwner", error);
    process.exitCode = 1;
} finally {
    await mongoose.disconnect();
}
