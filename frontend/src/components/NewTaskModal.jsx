import api from '@/api/axios';
import React, { useEffect } from 'react'
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import toast from 'react-hot-toast';

export default function NewTaskModal({ isOpen, onClose, onTaskCreated, project }) {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [priority, setPriority] = useState("active");
    const [duedate, setDuedate] = useState("");
    const [loading, setLoading] = useState(false);
    const [users, setUsers] = useState([]);
   
    const { user } = useAuth();


    const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || !priority.trim() || !duedate.trim()) {
        toast.error("Please fill all fields");
        return;
    }
    try {
        setLoading(true);
        await api.post("/tasks", { title, description, priority, dueDate: duedate, project: project._id });
        toast.success("Task created successfully!");
        onTaskCreated();
        onClose();
    } catch (err) {
        toast.error(err.response?.data?.message || "Failed to create task");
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
                                    <h2 className="text-xl font-bold gap-2">Create new task</h2>
                                    <span className='text-xs'>TASK DETAILS</span>
                                </div>
                                <button onClick={() => onClose(false)} className="text-muted-foreground hover:text-foreground cursor-pointer">✕</button>
                            </div>
                            <div className="space-y-4">
                                <label className='text-xs'>Task title <span>*</span></label>
                                <input type="text" placeholder="Project name" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full border p-2 rounded bg-background text-foreground placeholder:text-muted-foreground" />
                                <label className='text-xs'>Description <span>*</span></label>
                                <textarea placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} className="w-full border p-2 rounded bg-background text-foreground placeholder:text-muted-foreground" rows={3} />
                                <div className="flex gap-3">
                                    <div className="flex-1 flex flex-col">
                                        <label className="text-xs mb-1">
                                            Status <span>*</span>
                                        </label>

                                        <select value={priority} onChange={(e) => setPriority(e.target.value)} className="w-full border p-2 rounded bg-background text-foreground">
                                            <option value="high">High</option>
                                            <option value="low">Low</option>
                                            <option value="med">Medium</option>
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
                                    <button className="px-4 py-2 bg-primary text-primary-foreground rounded cursor-pointer">Create Task</button>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    )
}
