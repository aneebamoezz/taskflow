// Gives existing tasks a number (oldest first). Safe to run again:
// tasks that already have a number are not changed.
// To run, from the backend folder:  node src/scripts/addTaskNumbers.js
import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import Task from "../models/Task.js";
import { getNextTaskNumber } from "../models/Counter.js";

dotenv.config();
await connectDB();

try {
    const tasks = await Task.find({ number: { $exists: false } }).sort({ createdAt: 1 }).select("_id");
    for (const task of tasks) {
        const number = await getNextTaskNumber();
        await Task.updateOne({ _id: task._id }, { $set: { number } });
    }
    console.log(`${tasks.length} tasks were given a number`);
} catch (error) {
    console.log("Error in addTaskNumbers", error);
    process.exitCode = 1;
} finally {
    await mongoose.disconnect();
}
