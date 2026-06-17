import Task from "../models/Task.js";

export async function getAllTask(req, res) {
    try {
        const task = await Task.find({ project: req.query.projectId });
        res.status(200).json(task)
    }   catch (error) {
        console.log("Error in getAllTask controller", error);

        res.status(500).json({message: "Internal server error"})
    }
}

export async function getTaskById(req, res) {
    try {
        const task = await Task.findById(req.params.id)
        if(!task) return res.status(404).json({message: "task not found!"})
        res.json(task)
    }catch (error) {
        console.log("Error in getTaskById controller", error);

        res.status(500).json({message: "Internal server error"})
    }
}   

export async function createTask (req, res) {
    try {
    const { title, description, project, assignedTo, status, priority, dueDate } = req.body;

    const task = new Task({
      title,
      description,
      project,
      assignedTo: assignedTo,
      status,
      priority,
      dueDate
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
        const { title, description, project, assignedTo, status, priority, dueDate } = req.body;
        const updatedTask = await Task.findByIdAndUpdate(req.params.id, {title, description, project, assignedTo: assignedTo, status, priority, dueDate}, {
            new: true
        })
        if(!updatedTask) return res.status(404).json({message: "Task not found"})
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