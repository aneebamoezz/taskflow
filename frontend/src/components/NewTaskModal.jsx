import api from '@/api/axios';
import React, { useEffect } from 'react'
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import toast from 'react-hot-toast';

export default function NewTaskModal({ isOpen, onClose, onTaskCreated, task, project }) {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [priority, setPriority] = useState("high");
    const [duedate, setDuedate] = useState("");
    const [loading, setLoading] = useState(false);
    const [users, setUsers] = useState([]);
    const [assignedTo, setAssignedTo] = useState("");

    const { user } = useAuth();

    useEffect(() => {
        const fetchUsers = async () => {
            const res = await api.get("/auth/users")
            setUsers(res.data);
        };
        fetchUsers();
    }, []);

    useEffect(() => {
        if (task) {
            setTitle(task.title);
            setDescription(task.description);
            setPriority(task.priority);
            setDuedate(task.dueDate?.slice(0, 10));
            setAssignedTo(task.assignedTo?._id || "")
        } else {
            setTitle("");
            setDescription("");
            setPriority("high");
            setDuedate("");
            setAssignedTo("");
        }
    }, [task, isOpen]);


    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!title.trim() || !description.trim() || !priority.trim() || !duedate.trim()) {
            toast.error("Please fill all fields");
            return;
        }
        try {
            setLoading(true);
            if (task) {
                await api.put(`/tasks/${task._id}`, { title, description, priority, dueDate: duedate, assignedTo });
                toast.success("Task updated successfully!");
            } else {
                await api.post("/tasks", { title, description, priority, dueDate: duedate, project: project._id, assignedTo });
                toast.success("Task created successfully!");
            }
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
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-card text-card-foreground p-6 rounded-xl w-full max-w-8/12">
                        <form onSubmit={handleSubmit}>
                            <div className="flex justify-between items-center mb-4">
                                <div className='flex flex-col'>
                                    <h2 className="text-xl font-bold gap-2">Create new work item</h2>
                                </div>
                                {/* <button onClick={() => onClose(false)} className="text-muted-foreground hover:text-foreground cursor-pointer">✕</button> */}
                            </div>
                            <div className="space-y-4">
                                <input type="text" placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full border p-2 rounded bg-background text-foreground placeholder:text-muted-foreground" />
                                <div className='flex flex-col'>
                                    <textarea
                                        value={description}
                                        onChange={(e) => setDescription(e.target.value)}
                                        onInput={(e) => {
                                            e.target.style.height = 'auto';
                                            e.target.style.height = e.target.scrollHeight + 'px';
                                        }}
                                        placeholder="Description"
                                        className="w-full border p-2 rounded bg-background text-foreground placeholder:text-muted-foreground text-sm resize-none overflow-y-hidden"
                                        rows={4}
                                    />
                                </div>
                                {/* <textarea placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} className="w-full border p-2 rounded bg-background text-foreground placeholder:text-muted-foreground" rows={3} /> */}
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
                                    <label className="text-xs mb-1">Add Team</label>
                                    <select value={assignedTo} onChange={(e) => setAssignedTo(e.target.value)} className="w-full border p-2 rounded bg-background text-foreground">
                                        <option value="">Select member...</option>
                                        {users.map((u) => (
                                            <option key={u._id} value={u._id}>{u.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="flex gap-3 justify-end">
                                    <button onClick={() => onClose(false)} className="text-sm p-0.5 border rounded hover:bg-accent cursor-pointer">Discard</button>
                                    <button type="submit" className="text-sm bg-primary p-0.5 text-primary-foreground rounded cursor-pointer">Save</button>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    )
}
