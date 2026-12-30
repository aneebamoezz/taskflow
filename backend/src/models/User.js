import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true
        },
        email: {
            type: String,
            required: true,
            unique: true,
        },
        password: {
            type: String,
            required: true,
        },
        role: {
            type: String,
            enum: ["owner", "admin", "member"],
            default: "member",
        }, 
        workspace: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Workspace"
        },
        avatar: {
            type: String,
        },
        passwordChangedAt: {
            type: Date,
        },
        notifications: {
            taskAssigned: { type: Boolean, default: true },
            dueReminder: { type: Boolean, default: true },
            projectUpdates: { type: Boolean, default: false },
            memberJoined: { type: Boolean, default: true },
        },
    },
    { timestamps: true }
);

const User = mongoose.model("User", userSchema)
export default User;