import api from '@/api/axios';
import { useEffect, useState } from 'react';
import { CalendarDays, CircleDashed, FolderKanban, Signal, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import { getAssignableUsers } from '@/utils/assignableUsers';

export default function NewTaskModal({ isOpen, onClose, onTaskCreated, task, project, defaultStatus = "todo" }) {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [priority, setPriority] = useState("high");
    const [status, setStatus] = useState("todo");
    const [duedate, setDuedate] = useState("");
    const [assignedTo, setAssignedTo] = useState("");
    const [projects, setProjects] = useState([]);
    const [errors, setErrors] = useState({});
    const [createMore, setCreateMore] = useState(false);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!isOpen) return;

        const fetchData = async () => {
            try {
                const res = await api.get("/projects");
                setProjects(res.data);
            } catch (error) {
                console.log("Error fetching form data", error);
                toast.error("Failed to load members");
            }
        };
        fetchData();
    }, [isOpen]);

    useEffect(() => {
        if (task) {
            setTitle(task.title);
            setDescription(task.description);
            setPriority(task.priority);
            setStatus(task.status);
            setDuedate(task.dueDate?.slice(0, 10) || "");
            setAssignedTo(task.assignedTo?._id || "")
        } else {
            setTitle("");
            setDescription("");
            setPriority("high");
            setStatus(defaultStatus);
            setDuedate("");
            setAssignedTo("");
        }
        setErrors({});
    }, [task, isOpen, defaultStatus]);

    const today = new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD
    const currentProject = projects.find((p) => p._id === (task?.project?._id || project?._id));
    const projectName = task?.project?.name || currentProject?.name;
    const users = getAssignableUsers(currentProject);

    const validate = () => {
        const newErrors = {};
        if (!title.trim()) newErrors.title = "Title is required";
        if (!description.trim()) newErrors.description = "Description is required";
        if (!duedate) newErrors.duedate = "Due date is required";
        else if (!task && duedate < today) newErrors.duedate = "Due date cannot be in the past";
        return newErrors;
    };

    // Clear the field's error when the user starts typing
    const clearError = (field) => setErrors((prev) => ({ ...prev, [field]: undefined }));

    const handleSubmit = async (e) => {
        e.preventDefault();
        const newErrors = validate();
        setErrors(newErrors);
        if (Object.keys(newErrors).length > 0) return;

        // Send null instead of "" when nobody is selected, because "" is not a valid ObjectId
        const payload = {
            title: title.trim(), description: description.trim(), priority, status,
            dueDate: duedate, assignedTo: assignedTo || null
        };

        try {
            setLoading(true);
            if (task) {
                await api.put(`/tasks/${task._id}`, payload);
                toast.success("Task updated successfully!");
            } else {
                await api.post("/tasks", { ...payload, project: project._id });
                toast.success("Task created successfully!");
            }
            onTaskCreated();

            if (!task && createMore) {
                // Keep the form open and only clear title and description for the next task
                setTitle("");
                setDescription("");
            } else {
                onClose();
            }
        } catch (err) {
            toast.error(err.response?.data?.message || "Failed to save task");
        } finally {
            setLoading(false);
        }
    }

    if (!isOpen) return null;

    const inputClass = (field) =>
        `w-full border rounded-md pl-3.5 pr-8 bg-background text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 ${
            errors[field] ? "border-red-500 focus:ring-red-200" : "focus:ring-primary/30"
        }`;
    const pillClass = "flex items-center gap-1.5 border rounded-md px-2.5 h-8 text-sm bg-card hover:bg-accent";
    const pillInputClass = "bg-transparent outline-none cursor-pointer [&>option]:bg-card [&>option]:text-foreground";
    const star = <span className="text-red-500">*</span>;
    const showError = (field) => errors[field] && <p className="text-xs text-red-500 mt-1">{errors[field]}</p>;

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-card text-card-foreground rounded-xl shadow-2xl w-full max-w-4xl max-h-full overflow-y-auto">
                <form onSubmit={handleSubmit} noValidate>
                    <div className="px-6 pt-5 pb-5 space-y-4">
                        <h2 className="text-xl font-medium">{task ? "Edit work item" : "Create new work item"}</h2>

                        {projectName && (
                            <div className="inline-flex items-center gap-2 border rounded-md px-2.5 h-8 text-sm font-medium">
                                <FolderKanban size={15} className="text-red-400" />
                                <span className="capitalize">{projectName}</span>
                            </div>
                        )}

                        <div>
                            <div className="relative">
                                <input type="text" aria-label="Title" placeholder="Title" value={title}
                                    onChange={(e) => { setTitle(e.target.value); clearError("title"); }}
                                    className={`${inputClass("title")} h-10`} />
                                <span className="absolute right-3 top-2">{star}</span>
                            </div>
                            {showError("title")}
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
                                    <option value="todo">To do</option>
                                    <option value="inprogress">In Progress</option>
                                    <option value="done">Completed</option>
                                </select>
                            </label>

                            <label className={pillClass}>
                                <Signal size={15} className="text-muted-foreground" />
                                <select aria-label="Priority" value={priority} onChange={(e) => setPriority(e.target.value)} className={pillInputClass}>
                                    <option value="high">High</option>
                                    <option value="med">Medium</option>
                                    <option value="low">Low</option>
                                </select>
                            </label>

                            <label className={pillClass}>
                                <Users size={15} className="text-muted-foreground" />
                                <select aria-label="Assignee" value={assignedTo} onChange={(e) => setAssignedTo(e.target.value)} className={`${pillInputClass} max-w-40`}>
                                    <option value="">Assignee</option>
                                    {/* Current assignee who is no longer a member */}
                                    {task?.assignedTo && !users.some((u) => u._id === task.assignedTo._id) && (
                                        <option value={task.assignedTo._id}>{task.assignedTo.name}</option>
                                    )}
                                    {users.map((u) => (
                                        <option key={u._id} value={u._id}>{u.name}</option>
                                    ))}
                                </select>
                            </label>

                            <label className={`${pillClass} ${errors.duedate ? "border-red-500" : ""}`}>
                                <CalendarDays size={15} className="text-muted-foreground" />
                                <span>Due date {star}</span>
                                <input type="date" min={task ? undefined : today} value={duedate}
                                    onChange={(e) => { setDuedate(e.target.value); clearError("duedate"); }}
                                    className={pillInputClass} />
                            </label>
                        </div>
                        {showError("duedate")}
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-end gap-3 px-6 py-4">
                        {!task && (
                            <label className="flex items-center gap-2 text-sm cursor-pointer mr-1">
                                <input type="checkbox" role="switch" checked={createMore} onChange={(e) => setCreateMore(e.target.checked)} className="sr-only peer" />
                                <span className={`w-8 h-4.5 rounded-full p-0.5 transition-colors peer-focus-visible:ring-2 ${createMore ? "bg-primary" : "bg-gray-400"}`}>
                                    <span className={`block w-3.5 h-3.5 rounded-full bg-white transition-transform ${createMore ? "translate-x-3.5" : ""}`} />
                                </span>
                                Create more
                            </label>
                        )}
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
