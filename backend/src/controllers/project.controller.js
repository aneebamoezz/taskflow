import Project from "../models/Project.js";

export async function getAllProject(req, res) {
    try {
        const project = await Project.find({
            $or: [
                { owner: req.user.id },
                { members: req.user.id }
            ]
        }).populate("owner", "name email role").populate("members", "name email role").sort({ createdAt: -1 });
        res.status(200).json(project)
    }   catch (error) {
        console.log("Error in getAllProject controller", error);

        res.status(500).json({message: "Internal server error"})
    }
}

export async function getProjectById(req, res) {
    try {
        const project = await Project.findById(req.params.id)
        if(!project) return res.status(404).json({message: "project not found!"})
        res.json(project)
    }catch (error) {
        console.log("Error in getProjectById controller", error);

        res.status(500).json({message: "Internal server error"})
    }
}   

export async function createProject (req, res) {
    try {
    const { name, members, description, owner, status, dueDate } = req.body;

    const project = new Project({
      name,
      members,
      description,
      owner: req.user.id,
      status,
      dueDate
    });

    const savedProject = await project.save();
    res.status(201).json(savedProject);
  } catch (error) {
    console.log("Error in createProject controller", error);
    res.status(500).json({ message: "Internal server error" });
  }
}

export async function updateProject (req, res){
    try {
        const { name, members, description, owner, status, dueDate } = req.body;
        const updatedProject = await Project.findByIdAndUpdate(req.params.id, {name, members, description, owner: req.user.id, status, dueDate}, {
            new: true
        })
        if(!updatedProject) return res.status(404).json({message: "Project not found"})
        res.status(200).json({message: "Project updated successfully"})
    }   catch (error) {
        console.log("Error in updateProject controller", error);

        res.status(500).json({message: "Internal server error"})
    }
}

export async function deleteProject (req, res){
    try {
        const deletedProject = await Project.findByIdAndDelete(req.params.id)
        if(!deletedProject) return res.status(404).json({message: "Project not found"})
        res.status(200).json({message: "Project deleted successfully"})
    }   catch (error) {
        console.log("Error in deleteProject controller", error);

        res.status(500).json({message: "Internal server error"})
    }
    
}