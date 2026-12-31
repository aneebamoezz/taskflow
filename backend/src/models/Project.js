import mongoose from "mongoose";

const projectSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
        },
        members: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "User"
            }
        ],
        description: {
            type: String,
            required: true,
        },
        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        workspace: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Workspace"
        },
        status: {
            type: String,
            enum: ["active", "review", "done", "hold"],
            default: "active"
        },
        dueDate: {
            type: Date,
        },
    },
    { timestamps: true }
)

const Project = mongoose.model("Project", projectSchema)
export default Project;