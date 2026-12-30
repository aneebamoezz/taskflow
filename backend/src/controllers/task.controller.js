import mongoose from "mongoose";
import Task from "../models/Task.js";
import Project from "../models/Project.js";
import User from "../models/User.js";
import { getNextTaskNumber } from "../models/Counter.js";
import { canAccessProject, canBeAssigned, isAdminOrOwner } from "../utils/access.js";
import { validateComment, validateTask } from "../utils/validate.js";

export async function getAllTask(req, res) {
    try {
        const { projectId } = req.query;
        let filter = {};

        if (projectId) {
            if (!mongoose.isValidObjectId(projectId)) return res.status(400).json({ message: "Invalid project" });

            const project = await Project.findById(projectId);
            if (!project) return res.status(404).json({ message: "Project not found" });
            if (!canAccessProject(req.user, project)) {
                return res.status(403).json({ message: "You do not have access to this project" });
            }
            filter = { project: projectId };
        } else if (!isAdminOrOwner(req.user)) {
            // Member ko sirf apne projects ke tasks
            const projectIds = await Project.find({
                $or: [{ owner: req.user.id }, { members: req.user.id }]
            }).distinct("_id");
            filter = { project: { $in: projectIds } };
        }

        const task = await Task.find(filter)
            .populate("project", "name")
            .populate("assignedTo", "name")
            .populate("comments.user", "name")
            .populate("activity.user", "name");
        res.status(200).json(task)
    } catch (error) {
        console.log("Error in getAllTask controller", error);
        res.status(500).json({message: "Internal server error"})
    }
}
export async function getTaskById(req, res) {
    try {
        const task = await Task.findById(req.params.id)
        .populate("assignedTo", "name email")
        .populate("comments.user", "name")
        .populate("activity.user", "name")
        if(!task) return res.status(404).json({message: "task not found!"})

        const project = await Project.findById(task.project);
        if (!canAccessProject(req.user, project)) {
            return res.status(403).json({ message: "You do not have access to this task" });
        }
        res.json(task)
    }catch (error) {
        console.log("Error in getTaskById controller", error);

        res.status(500).json({message: "Internal server error"})
    }
}

export async function addComment(req, res) {
    try {
        const validationError = validateComment(req.body);
        if (validationError) return res.status(400).json({ message: validationError });

        const { text } = req.body;
        const task = await Task.findById(req.params.id);
        if (!task) return res.status(404).json({ message: "Task not found" });

        const project = await Project.findById(task.project);
        if (!canAccessProject(req.user, project)) {
            return res.status(403).json({ message: "You do not have access to this task" });
        }

        task.comments.push({ user: req.user.id, text });
        task.activity.push({ user: req.user.id, action: "Added a comment" });
        await task.save();

        const updated = await Task.findById(req.params.id)
            .populate("comments.user", "name")
            .populate("activity.user", "name");
        res.status(201).json(updated);
    } catch (error) {
        console.log("addComment error:", error); // ← yeh add karo
        res.status(500).json({ message: "Internal server error" });
    }
}

export async function createTask (req, res) {
    try {
    const validationError = validateTask(req.body);
    if (validationError) return res.status(400).json({ message: validationError });

    const { title, description, project, assignedTo, status, priority, dueDate } = req.body;

    const taskProject = await Project.findById(project);
    if (!taskProject) return res.status(404).json({ message: "Project not found" });
    if (!canAccessProject(req.user, taskProject)) {
      return res.status(403).json({ message: "You do not have access to this project" });
    }

    if (assignedTo && !canBeAssigned(assignedTo, taskProject)) {
      return res.status(400).json({ message: "Assignee must be a member of this project" });
    }

    const task = new Task({
      number: await getNextTaskNumber(),
      title,
      description,
      project,
      assignedTo: assignedTo,
      status,
      priority,
      dueDate,
      activity: [{ user: req.user.id, action: "Task created" }]
    });

    const savedTask = await task.save();
    res.status(201).json(savedTask);
  } catch (error) {
    console.log("Error in createTask controller", error);
    res.status(500).json({ message: "Internal server error" });
  }
}

export async function updateTask (req, res){
    try {
        const validationError = validateTask(req.body, true)
        if(validationError) return res.status(400).json({message: validationError})

        const { title, description, project, assignedTo, status, priority, dueDate } = req.body;

        const task = await Task.findById(req.params.id)
        if(!task) return res.status(404).json({message: "Task not found"})

        const taskProject = await Project.findById(task.project)

        const isAssigned = task.assignedTo?.toString() === req.user.id

        if(!canAccessProject(req.user, taskProject) && !isAssigned) {
            return res.status(403).json({message: "You do not have permission to update this task"})
        }

        let targetProject = taskProject
        // Task doosre project mein bhejna ho to us project tak bhi pohanch honi chahiye
        if(project && project.toString() !== task.project.toString()) {
            const newProject = await Project.findById(project)
            if(!newProject) return res.status(404).json({message: "Project not found"})
            if(!canAccessProject(req.user, newProject)) {
                return res.status(403).json({message: "You do not have access to that project"})
            }
            targetProject = newProject
        }

        // Purana assignee waisa hi rahe to check nahi, sirf naya assignee ya naya project ho to
        const newAssignee = assignedTo === undefined ? task.assignedTo : assignedTo
        const assigneeChanged = newAssignee?.toString() !== task.assignedTo?.toString()
        if(newAssignee && (assigneeChanged || targetProject !== taskProject)) {
            if(!targetProject || !canBeAssigned(newAssignee, targetProject)) {
                return res.status(400).json({message: "Assignee must be a member of this project"})
            }
        }

        await Task.findByIdAndUpdate(req.params.id, {title, description, project, assignedTo, status, priority, dueDate})
        res.status(200).json({message: "Task updated successfully"})
    }   catch (error) {
        console.log("Error in updateTask controller", error);

        res.status(500).json({message: "Internal server error"})
    }
}

export async function deleteTask (req, res){
    try {
        const deletedTask = await Task.findByIdAndDelete(req.params.id)
        if(!deletedTask) return res.status(404).json({message: "Task not found"})
        res.status(200).json({message: "Task deleted successfully"})
    }   catch (error) {
        console.log("Error in deleteTask controller", error);

        res.status(500).json({message: "Internal server error"})
    }
    
}

export async function deleteComment(req, res) {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });

    const comment = task.comments.find(
        c => c._id.toString() === req.params.commentId
    );
    if (!comment) return res.status(404).json({ message: "Comment not found" });

    const isAuthor = comment.user.toString() === req.user.id;

    if (!isAuthor && !isAdminOrOwner(req.user)) {
      return res.status(403).json({ message: "You do not have permission to delete this comment" });
    }

    task.comments = task.comments.filter(
      c => c._id.toString() !== req.params.commentId
    );

    await task.save();
    res.status(200).json({ message: "Comment deleted successfully" });
  } catch (error) {
    console.log("Error in deleteComment controller", error);
    res.status(500).json({ message: "Internal server error" });
  }
}

export async function editComment(req, res) {
  try {
    const validationError = validateComment(req.body);
    if (validationError) return res.status(400).json({ message: validationError });

    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });

    const comment = task.comments.find(
        c => c._id.toString() === req.params.commentId
    );

    if(!comment) return res.status(404).json({message: "Comment not found"});

    if (comment.user.toString() !== req.user.id) {
      return res.status(403).json({ message: "You can only edit your own comment" });
    }

    comment.text = req.body.text;

    await task.save();
    res.status(200).json({ message: "Comment edit successfully" });
  } catch (error) {
    console.log("Error in editComment controller", error);
    res.status(500).json({ message: "Internal server error" });
  }
}