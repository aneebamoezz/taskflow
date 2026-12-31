// Creates the owner's workspace and puts all existing users, projects and tasks in it.
// Safe to run again: anything that already has a workspace is not changed.
// Only for data from before workspaces, so it stops unless there is exactly one owner.
// To run, from the backend folder:  node src/scripts/addWorkspace.js "Agency name"
import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import Project from "../models/Project.js";
import Task from "../models/Task.js";
import User from "../models/User.js";
import Workspace from "../models/Workspace.js";

const name = process.argv[2]?.trim();
if (!name) {
    console.log('Usage: node src/scripts/addWorkspace.js "Agency name"');
    process.exit(1);
}

dotenv.config();
await connectDB();

try {
    const owners = await User.find({ role: "owner" }).select("_id");
    if (owners.length !== 1) {
        throw new Error(`Expected exactly 1 owner but found ${owners.length}. Nothing was changed.`);
    }

    const owner = owners[0]._id;
    const workspace = await Workspace.findOne({ owner }) || await Workspace.create({ name, owner });
    console.log(`Workspace: ${workspace.name}`);

    for (const Model of [User, Project, Task]) {
        // null also matches documents that do not have the field at all
        const result = await Model.updateMany(
            { workspace: null },
            { $set: { workspace: workspace._id } },
            { timestamps: false }
        );
        console.log(`${Model.modelName}: ${result.modifiedCount} updated`);
    }
} catch (error) {
    console.log("Error in addWorkspace:", error.message);
    process.exitCode = 1;
} finally {
    await mongoose.disconnect();
}
