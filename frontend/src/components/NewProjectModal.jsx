import api from '@/api/axios';
import React, { useEffect } from 'react'
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import toast from 'react-hot-toast';
import { CalendarDays, Check, ChevronDown, CircleDashed, Users, X } from 'lucide-react';

export default function NewProjectModal({ isOpen, onClose, onProjectCreated, project }) {
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [status, setStatus] = useState("active");
    const [duedate, setDuedate] = useState("");
    const [loading, setLoading] = useState(false);
    const [users, setUsers] = useState([]);
    const [members, setMembers] = useState([]);
    const [errors, setErrors] = useState({});
    const [membersOpen, setMembersOpen] = useState(false);

    const { user } = useAuth();

    // The project owner is not shown in the members list
    const ownerId = project ? (project.owner?._id || project.owner) : user?.id;

    useEffect(() => {
        if (!isOpen) return;

        const fetchUsers = async () => {
            try {
                const res = await api.get("/auth/users");
                setUsers(res.data)
            } catch (error) {
                console.log("Error fetching users", error);
                toast.error("Failed to load members");
            }
        }
        fetchUsers();
    }, [isOpen])

    useEffect(() => {
        if (project) {
            setName(project.name);
            setDescription(project.description);
            setStatus(project.status);
            setDuedate(project.dueDate?.slice(0, 10) || "");
            setMembers((project.members || []).map((m) => m._id || m));
        } else {
            setName("");
            setDescription("");
            setStatus("active");
            setDuedate("");
            setMembers([]);
        }
        setErrors({});
        setMembersOpen(false);
    }, [project, isOpen]);

    const today = new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD

    const validate = () => {
        const newErrors = {};
        if (!name.trim()) newErrors.name = "Project name is required";
        else if (name.trim().length < 3) newErrors.name = "Name must be at least 3 characters";
        if (!description.trim()) newErrors.description = "Description is required";
        if (!duedate) newErrors.duedate = "Due date is required";
        else if (!project && duedate < today) newErrors.duedate = "Due date cannot be in the past";
        return newErrors;
    };

    const toggleMember = (id) => {
        setMembers((prev) => prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]);
    };

    const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = validate();
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    const payload = { name: name.trim(), description: description.trim(), status, dueDate: duedate, members };

    try {
        setLoading(true);

        if (project) {
            // edit mode
            await api.put(`/projects/${project._id}`, payload);
            toast.success("Project updated successfully!");
        } else {
            // create mode
            await api.post("/projects", payload);
            toast.success("Project created successfully!");
        }

        onProjectCreated();
        onClose();
    } catch (err) {
        toast.error(err.response?.data?.message || "Failed to save project");
    } finally {
        setLoading(false);
    }
}
    // The field border turns red when there is an error
    const inputClass = (field) =>
        `w-full border rounded-md pl-3.5 pr-8 bg-background text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 ${
            errors[field] ? "border-red-500 focus:ring-red-200" : "focus:ring-primary/30"
        }`;
    const pillClass = "flex items-center gap-1.5 border rounded-md px-2.5 h-8 text-sm bg-card hover:bg-accent";
    const pillInputClass = "bg-transparent outline-none cursor-pointer [&>option]:bg-card [&>option]:text-foreground";
    const star = <span className="text-red-500">*</span>;
    const showError = (field) => errors[field] && <p className="text-xs text-red-500 mt-1">{errors[field]}</p>;

    // Clear the field's error when the user starts typing
    const clearError = (field) => setErrors((prev) => ({ ...prev, [field]: undefined }));

    const availableUsers = users.filter((u) => u._id !== ownerId);
    const selectedUsers = availableUsers.filter((u) => members.includes(u._id));

    if (!isOpen) return null;

    return (
        <div onClick={onClose} className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div onClick={(e) => e.stopPropagation()} className="bg-card text-card-foreground rounded-xl shadow-2xl w-full max-w-4xl max-h-full overflow-y-auto">
                <form onSubmit={handleSubmit} noValidate>
                    <div className="px-6 py-5 space-y-4">
                        <h2 className="text-xl font-medium">{project ? "Edit project" : "Create new project"}</h2>

                        <div>
                            <div className="relative">
                                <input type="text" aria-label="Project title" placeholder="Title" value={name}
                                    onChange={(e) => { setName(e.target.value); clearError("name"); }}
                                    className={`${inputClass("name")} h-10`} />
                                <span className="absolute right-3 top-2">{star}</span>
                            </div>
                            {showError("name")}
                        </div>

                        <div>
                            <div className="relative">
                                <textarea aria-label="Description" placeholder="Click to add description" rows={7} value={description}
                                    onChange={(e) => { setDescription(e.target.value); clearError("description"); }}
                                    className={`${inputClass("description")} py-3 resize-none block`} />
                                <span className="absolute right-3 top-2">{star}</span>
                            </div>
                            {showError("description")}
                        </div>
                    </div>

                    {/* Options row */}
                    <div className="border-y px-6 py-3">
                        <div className="flex flex-wrap gap-2">
                            <label className={pillClass}>
                                <CircleDashed size={15} className="text-muted-foreground" />
                                <select aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value)} className={pillInputClass}>
                                    <option value="active">Active</option>
                                    <option value="review">In Review</option>
                                    <option value="done">Completed</option>
                                    <option value="hold">On Hold</option>
                                </select>
                            </label>

                            {/* Members dropdown */}
                            <div className="relative">
                                <button type="button" aria-expanded={membersOpen} onClick={() => setMembersOpen(!membersOpen)} className={`${pillClass} cursor-pointer`}>
                                    <Users size={15} className="text-muted-foreground" />
                                    {selectedUsers.length === 0 ? "Members" : `${selectedUsers.length} selected`}
                                    <ChevronDown size={14} className={`text-muted-foreground transition-transform ${membersOpen ? "rotate-180" : ""}`} />
                                </button>
                                {membersOpen && (
                                    <>
                                        {/* Close the dropdown on outside click */}
                                        <div className="fixed inset-0 z-10" onClick={() => setMembersOpen(false)} />
                                        <div className="absolute left-0 bottom-full mb-1 z-20 w-64 bg-card border rounded-md shadow-lg max-h-48 overflow-y-auto py-1">
                                            {availableUsers.length === 0 ? (
                                                <p className="text-sm text-muted-foreground px-3 py-2">No other members</p>
                                            ) : availableUsers.map((u) => (
                                                <button key={u._id} type="button" aria-pressed={members.includes(u._id)} onClick={() => toggleMember(u._id)}
                                                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-left hover:bg-accent cursor-pointer">
                                                    <span className="w-6 h-6 shrink-0 rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold">
                                                        {u.name?.charAt(0).toUpperCase()}
                                                    </span>
                                                    <span className="flex-1 truncate capitalize">{u.name}</span>
                                                    {members.includes(u._id) && <Check size={16} className="text-primary" />}
                                                </button>
                                            ))}
                                        </div>
                                    </>
                                )}
                            </div>

                            <label className={`${pillClass} ${errors.duedate ? "border-red-500" : ""}`}>
                                <CalendarDays size={15} className="text-muted-foreground" />
                                <span>Due date {star}</span>
                                <input type="date" min={project ? undefined : today} value={duedate}
                                    onChange={(e) => { setDuedate(e.target.value); clearError("duedate"); }}
                                    className={pillInputClass} />
                            </label>
                        </div>
                        {showError("duedate")}

                        {/* Selected members */}
                        {selectedUsers.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 mt-3">
                                {selectedUsers.map((u) => (
                                    <span key={u._id} className="flex items-center gap-1 bg-accent rounded-full pl-2.5 pr-1.5 py-1 text-xs capitalize">
                                        {u.name}
                                        <button type="button" aria-label={`Remove ${u.name}`} onClick={() => toggleMember(u._id)} className="hover:text-red-500 cursor-pointer">
                                            <X size={12} />
                                        </button>
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Footer */}
                    <div className="flex justify-end gap-3 px-6 py-4">
                        <button type="button" onClick={() => onClose(false)} className="px-3 h-8 text-sm font-medium border rounded-md hover:bg-accent cursor-pointer">Discard</button>
                        <button type="submit" disabled={loading} className="px-3 h-8 text-sm font-medium bg-primary text-primary-foreground rounded-md cursor-pointer disabled:opacity-50">
                            {loading ? "Saving..." : "Save"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}
