import mongoose from "mongoose";

const commentSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    text: {
        type: String,
        required: true
    }
}, { timestamps: true });

const activitySchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },
    action: {
        type: String,
        required: true
    }
}, { timestamps: true });

const taskSchema = new mongoose.Schema(
    {
        number: {
            type: Number,
            unique: true,
            sparse: true
        },
        title: {
            type: String,
            required: true
        },
        description: {
            type: String,
            required: true,
        },
        project: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Project",
        required: true
        },
        workspace: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Workspace"
        },
        assignedTo: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        },
        status: {
            type: String,
            enum: ["todo", "inprogress", "done"],
            default: "todo"
        },
        priority: {
            type: String,
            enum: ["low", "med", "high"],
            default: "low"
        },
        dueDate: {
            type: Date,
        },
        comments: [commentSchema],
        activity: [activitySchema]
    },
    { timestamps: true }
)

const Task = mongoose.model('Task', taskSchema)
export default Task;


