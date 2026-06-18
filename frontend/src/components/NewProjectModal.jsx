import api from '@/api/axios';
import React, { useEffect } from 'react'
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import toast from 'react-hot-toast';

export default function NewProjectModal({ isOpen, onClose, onProjectCreated, project }) {
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [status, setStatus] = useState("active");
    const [duedate, setDuedate] = useState("");
    const [loading, setLoading] = useState(false);
    const [users, setUsers] = useState([]);

    const { user } = useAuth();

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                const res = await api.get("/users");

                console.log(res.data);
                setUsers(res.data)
            } catch (error) {
                console.log("Error fetching data");
                console.log(error);
                toast.success("Project created successfully!");
                onProjectCreated();
                onClose();
            }
            finally {
                setLoading(false)
            }
        }
        fetchUsers();
    }, [])

    useEffect(() => {
        if (project) {
            setName(project.name);
            setDescription(project.description);
            setStatus(project.status);
            setDuedate(project.dueDate?.slice(0, 10));
        } else {
            setName("");
            setDescription("");
            setStatus("active");
            setDuedate("");
        }
    }, [project, isOpen]);

    const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !description.trim() || !status.trim() || !duedate.trim()) {
        toast.error("Please fill all fields");
        return;
    }

    try {
        setLoading(true);

        if (project) {
            // edit mode
            await api.put(`/projects/${project._id}`, { name, description, status, dueDate: duedate });
            toast.success("Project updated successfully!");
        } else {
            // create mode
            await api.post("/projects", { name, description, status, dueDate: duedate, owner: user._id });
            toast.success("Project created successfully!");
        }

        onProjectCreated();
        onClose();
    } catch (err) {
        toast.error(err.response?.data?.message || "Failed to create project");
    } finally {
        setLoading(false);
    }
}
    return (
        <>
            {isOpen && (
                <div onClick={onClose} className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div onClick={(e) => e.stopPropagation()} className="bg-card text-card-foreground p-6 rounded-xl w-full max-w-md">
                        <form onSubmit={handleSubmit}>
                            <div className="flex justify-between items-center mb-4">
                                <div className='flex flex-col'>
                                    <h2 className="text-xl font-bold gap-2">Create new project</h2>
                                    <span className='text-xs'>PROJECT DETAILS</span>
                                </div>
                                <button onClick={() => onClose(false)} className="text-muted-foreground hover:text-foreground cursor-pointer">✕</button>
                            </div>
                            <div className="space-y-4">
                                <label className='text-xs'>Project name <span>*</span></label>
                                <input type="text" placeholder="Project name" value={name} onChange={(e) => setName(e.target.value)} className="w-full border p-2 rounded bg-background text-foreground placeholder:text-muted-foreground" />
                                <label className='text-xs'>Description <span>*</span></label>
                                <textarea placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} className="w-full border p-2 rounded bg-background text-foreground placeholder:text-muted-foreground" rows={3} />
                                <div className="flex gap-3">
                                    <div className="flex-1 flex flex-col">
                                        <label className="text-xs mb-1">
                                            Status <span>*</span>
                                        </label>

                                        <select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full border p-2 rounded bg-background text-foreground">
                                            <option value="active">Active</option>
                                            <option value="review">In Review</option>
                                            <option value="done">Done</option>
                                            <option value="hold">On Hold</option>
                                        </select>
                                    </div>

                                    <div className="flex-1 flex flex-col">
                                        <label className="text-xs mb-1">
                                            Due Date <span>*</span>
                                        </label>

                                        <input value={duedate} onChange={(e) => setDuedate(e.target.value)}
                                            type="date"
                                            className="w-full border p-2 rounded bg-background text-foreground"
                                        />
                                    </div>
                                </div>
                                <div className="flex flex-col">
                                    <label className="text-xs mb-1">Add Members</label>
                                    <select className="w-full border p-2 rounded bg-background text-foreground">
                                        <option value="">Select member...</option>
                                        {users.map((u) => (
                                            <option key={u._id} value={u._id}>{u.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="flex gap-3 justify-end">
                                    <button onClick={() => onClose(false)} className="px-4 py-2 border rounded hover:bg-accent cursor-pointer">Cancel</button>
                                    <button className="px-4 py-2 bg-primary text-primary-foreground rounded cursor-pointer">Create project</button>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    )
}
