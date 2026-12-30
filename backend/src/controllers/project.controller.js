import Project from "../models/Project.js";
import { isAdminOrOwner } from "../utils/access.js";
import { validateProject } from "../utils/validate.js";

export async function getAllProject(req, res) {
    try {
        // Admin/owner sab projects dekhte hain, member sirf apne
        const filter = isAdminOrOwner(req.user)
            ? {}
            : { $or: [{ owner: req.user.id }, { members: req.user.id }] };
        const project = await Project.find(filter).populate("owner", "name email role").populate("members", "name email role").sort({ createdAt: -1 });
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
    const validationError = validateProject(req.body);
    if (validationError) return res.status(400).json({ message: validationError });

    const { name, members, description, status, dueDate } = req.body;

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
        const validationError = validateProject(req.body, true)
        if(validationError) return res.status(400).json({message: validationError})

        const { name, members, description, status, dueDate } = req.body;
        
        const project = await Project.findById(req.params.id)
        if(!project) return res.status(404).json({message: "Project not found"})

        const isProjectOwner = project.owner.toString() === req.user.id 
        
        if(!isProjectOwner && !isAdminOrOwner(req.user)){
            return res.status(403).json({message: "You do not have permission to update this project"})
        }
        await Project.findByIdAndUpdate(req.params.id, {name, members, description, status, dueDate})

        res.status(200).json({message: "Project updated successfully"})
    }   catch (error) {
        console.log("Error in updateProject controller", error);

        res.status(500).json({message: "Internal server error"})
    }
}

export async function deleteProject (req, res){
    try {
        const project = await Project.findById(req.params.id)
        if(!project) return res.status(404).json({message: "Project not found"})

        const isProjectOwner = project.owner.toString() === req.user.id

        if(!isProjectOwner && !isAdminOrOwner(req.user)) {
            return res.status(403).json({message: "You do not have permission to delete this project"})
        }

        await project.deleteOne()
        res.status(200).json({message: "Project deleted successfully"})
    }   catch (error) {
        console.log("Error in deleteProject controller", error);

        res.status(500).json({message: "Internal server error"})
    }
    
}