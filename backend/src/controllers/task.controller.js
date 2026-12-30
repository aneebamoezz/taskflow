import Task from "../models/Task.js";
import Project from "../models/Project.js";
import User from "../models/User.js";
import { getNextTaskNumber } from "../models/Counter.js";
import { validateComment, validateTask } from "../utils/validate.js";

export async function getAllTask(req, res) {
    try {
        const filter = req.query.projectId 
            ? { project: req.query.projectId }
            : {};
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

        const isAdminOrOwner = ["owner", "admin"].includes(req.user.role)
        const isProjectOwner = taskProject?.owner.toString() === req.user.id
        const isProjectMember = taskProject?.members.some(m => m.toString() === req.user.id)
        const isAssigned = task.assignedTo?.toString() === req.user.id

        if(!isAdminOrOwner && !isProjectOwner && !isProjectMember && !isAssigned) {
            return res.status(403).json({message: "You do not have permission to update this task"})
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
    const isAdminOrOwner = ["owner", "admin"].includes(req.user.role);

    if (!isAuthor && !isAdminOrOwner) {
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