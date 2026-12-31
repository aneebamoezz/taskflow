import api from "@/api/axios";
import NewTaskModal from "@/components/NewTaskModal";
import TaskCode from "@/components/TaskCode";
import TaskDetailModal from "@/components/TaskDetailModal";
import { useAuth } from "@/context/AuthContext";
import { confirmAction } from "@/utils/alert";
import { Calendar, ChevronRight, FolderKanban, LayoutGrid, List, MoreVertical, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useOutletContext, useParams } from "react-router-dom";

const priorityStyles = {
  high: { label: "High", className: "bg-red-100 text-red-600" },
  med: { label: "Medium", className: "bg-orange-100 text-orange-600" },
  low: { label: "Low", className: "bg-green-100 text-green-600" },
};

const columns = [
  { status: "todo", label: "To do", dot: "bg-gray-400" },
  { status: "inprogress", label: "In Progress", dot: "bg-yellow-400" },
  { status: "done", label: "Completed", dot: "bg-green-500" },
];

const getInitials = (name) => name ? name.split(" ").map((word) => word[0]).join("").slice(0, 2).toUpperCase() : "?";

// A completed task is never overdue, and a task due today is not overdue yet
const isOverdue = (task) => {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  return task.status !== "done" && Boolean(task.dueDate) && new Date(task.dueDate) < startOfToday;
};

export default function TaskPage() {
  const { setHeaderConfig } = useOutletContext();
  const { user } = useAuth();
  const canDelete = ["owner", "admin"].includes(user?.role);
  const [tasks, setTasks] = useState([]);
  const [view, setView] = useState("kanban");
  const [projects, setProjects] = useState([]);
  const [newTaskStatus, setNewTaskStatus] = useState(null); // status for the new task modal, null = closed
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all")
  const [selectedTask, setSelectedTask] = useState(null) // detail panel
  const [editTask, setEditTask] = useState(null) // edit modal
  const [isOpenModal, setIsOpenModal] = useState(false);
  const [openId, setOpenId] = useState(null);
  const [dragOverStatus, setDragOverStatus] = useState(null); // column under the dragged card
  const { projectId } = useParams();
  const projectName = projects.find((p) => p._id === projectId)?.name;

  const fetchTasks = async () => {
    try {
      const res = await api.get(`/tasks?projectId=${projectId}`);
      setTasks(res.data);
      return res.data;
    } catch (error) {
      console.log("Error fetching tasks", error);
      setTasks([]);
      toast.error(error.response?.data?.message || "Failed to load tasks");
      return null;
    }
  }

  useEffect(() => { fetchTasks(); }, [projectId]);

  // The header needs the project name even when the project has no tasks yet
  useEffect(() => {
    api.get("/projects")
      .then((res) => setProjects(res.data))
      .catch((error) => console.log("Error fetching projects", error));
  }, [projectId]);

  const handleDelete = async (e, id) => {
      const confirmed = await confirmAction("Are you sure you want to delete this task?");
      if (!confirmed) return;
  
      try {
        await api.delete(`/tasks/${id}`);
        setTasks((prev) => prev.filter((p) => p._id !== id));
        toast.success("Task deleted successfully!")
      } catch (error) {
        console.log("Error in handleDelete", error);
        toast.error(error.response?.data?.message || "Failed to delete Task")
      }
    }

  const handleStatusChange = async (id, status) => {
    const previous = tasks.find((t) => t._id === id)?.status;
    const setStatus = (value) => setTasks((prev) => prev.map((t) => t._id === id ? { ...t, status: value } : t));

    setStatus(status); // move the card to the new column right away
    try {
      await api.put(`/tasks/${id}`, { status });
      toast.success("Status updated!");
    } catch (error) {
      console.log("Error in handleStatusChange", error);
      setStatus(previous); // move the card back if saving fails
      toast.error(error.response?.data?.message || "Failed to update status");
    }
  }

  const handleDrop = (e, status) => {
    e.preventDefault();
    setDragOverStatus(null);
    const task = tasks.find((t) => t._id === e.dataTransfer.getData("text/plain"));
    // Nothing to save if the card was dropped back in its own column
    if (!task || task.status === status) return;
    handleStatusChange(task._id, status);
  };

  const statusSelect = (task) => (
    <select aria-label="Status" value={task.status} onChange={(e) => handleStatusChange(task._id, e.target.value)}
      className="border rounded-md px-2 h-7 text-xs bg-card text-foreground cursor-pointer">
      <option value="todo">To do</option>
      <option value="inprogress">In Progress</option>
      <option value="done">Completed</option>
    </select>
  );

  const filterTasks = tasks.filter(task => {
    const matchSearch = task.title.toLowerCase().includes(search.toLowerCase());
    const matchFilter = 
      filter === "all" ? true :
      filter === "high" ? task.priority === "high" : 
      filter === "today" ? new Date(task.dueDate).toDateString() === new Date().toDateString() : true;
      return matchSearch && matchFilter;
  });

  // A plain function, not a component: a component defined here would be rebuilt on every render and break dragging
  const renderCard = (task) => (
    <div key={task._id} draggable
      onDragStart={(e) => { e.dataTransfer.setData("text/plain", task._id); e.dataTransfer.effectAllowed = "move"; }}
      onDragEnd={() => setDragOverStatus(null)}
      className="border rounded-lg p-3 bg-card shadow-sm my-2 relative cursor-grab active:cursor-grabbing">
      <div className="flex justify-between items-center min-h-6">
        <TaskCode number={task.number} projectName={task.project?.name} />
        <button aria-label="Task options" onClick={() => setOpenId(openId === task._id ? null : task._id)}
          className="ml-auto text-muted-foreground hover:text-foreground p-1 rounded hover:bg-accent cursor-pointer">
          <MoreVertical size={16} />
        </button>

        {openId === task._id && (
          <div className='absolute right-3 top-10 bg-card border rounded-md shadow-md z-20 w-32 overflow-hidden'>
            <button onClick={() => { setEditTask(task); setIsOpenModal(true); setOpenId(null); }} className='w-full text-left px-3 py-2 text-sm hover:bg-accent cursor-pointer'>Edit</button>
            {canDelete && <button onClick={(e) => { setOpenId(null); handleDelete(e, task._id); }}
              className='w-full text-left px-3 py-2 text-sm text-red-500 hover:bg-accent cursor-pointer'>Delete</button>}
          </div>
        )}
      </div>
      <button onClick={() => setSelectedTask(task)} className="block w-full text-left text-sm font-medium first-letter:uppercase break-words mt-1 hover:text-primary cursor-pointer">
        {task.title}
      </button>
      <div className="flex flex-wrap items-center gap-2 mt-3">
        {statusSelect(task)}
        <span className={`flex items-center h-7 px-2 rounded-md text-xs font-medium ${(priorityStyles[task.priority] || priorityStyles.low).className}`}>
          {(priorityStyles[task.priority] || priorityStyles.low).label}
        </span>
        {task.dueDate && (
          <span title={isOverdue(task) ? "Overdue" : "Due date"}
            className={`flex items-center gap-1 h-7 px-2 border rounded-md text-xs ${isOverdue(task) ? "text-red-500 border-red-500/50" : "text-muted-foreground"}`}>
            <Calendar size={13} />
            {new Date(task.dueDate).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
          </span>
        )}
        <span title={task.assignedTo?.name || "Unassigned"} className="ml-auto w-6 h-6 rounded-full bg-purple-200 text-purple-600 flex items-center justify-center text-[10px] font-medium">
          {getInitials(task.assignedTo?.name)}
        </span>
      </div>
    </div>
  );

  const viewToggle = (
    <div className="flex border rounded-md overflow-hidden">
      <button
        onClick={() => setView("kanban")}
        className={`px-3 py-1.5 ${view === "kanban" ? "bg-primary text-primary-foreground" : "hover:bg-accent"}`}
      >
        <LayoutGrid size={16} />
      </button>
      <button
        onClick={() => setView("list")}
        className={`px-3 py-1.5 ${view === "list" ? "bg-primary text-primary-foreground" : "hover:bg-accent"}`}
      >
        <List size={16} />
      </button>
    </div>
  );

  useEffect(() => {
    setHeaderConfig({
      title: (
        <span className="flex items-center gap-2 text-base">
          <FolderKanban size={16} className="text-muted-foreground" />
          <span className="capitalize text-muted-foreground">{projectName || "Project"}</span>
          <ChevronRight size={14} className="text-muted-foreground" />
          Tasks
          <span className="bg-primary/15 text-primary text-xs px-2 py-0.5 rounded-full">{tasks.length}</span>
        </span>
      ),
      viewToggle: viewToggle,
      actionButton: (
        <button onClick={() => setNewTaskStatus("todo")} className="border rounded-md overflow-hidden bg-primary text-primary-foreground cursor-pointer px-3 py-1.5 text-sm m-2">
          + Add task
        </button>
      )
    });
  }, [view, projectName, tasks.length]);

  return (
    <div className="h-full flex flex-col">
    {openId && (
      <div className="fixed inset-0 z-0" onClick={() => setOpenId(null)} />
    )}
      <div className="flex items-center gap-2 mb-4">
        <input type="text" placeholder="Search..." 
        value={search}
        onChange={(e) => setSearch(e.target.value)} className="border rounded-md px-3 py-1.5 text-sm w-40" />
        {["all", "high", "today"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 text-sm rounded-md border ${filter === f ? "bg-primary text-primary-foreground" : "hover:bg-accent cursor-pointer"}`}
          >
            {f === "all" ? "All" : f === "high" ? "High priority" : "Due today"}
          </button>
        ))}
      </div>

      {view === "kanban" && (
        <div className="flex-1 min-h-0 grid grid-cols-3 grid-rows-1 gap-4">
          {columns.map(({ status, label, dot }) => {
            const columnTasks = filterTasks.filter((t) => t.status === status);
            return (
              <div key={status}
                onDragOver={(e) => { e.preventDefault(); setDragOverStatus(status); }}
                onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setDragOverStatus(null); }}
                onDrop={(e) => handleDrop(e, status)}
                className={`bg-muted rounded-lg flex flex-col min-h-0 ${dragOverStatus === status ? "ring-2 ring-primary" : ""}`}>
                <div className="flex items-center gap-2 px-3 pt-3 pb-1">
                  <span className={`w-2 h-2 rounded-full ${dot}`}></span>
                  <h3 className="font-medium text-sm">{label}</h3>
                  <span className="bg-card text-xs px-2 py-0.5 rounded-full">{columnTasks.length}</span>
                  <button aria-label={`Add task to ${label}`} onClick={() => setNewTaskStatus(status)}
                    className="ml-auto text-muted-foreground hover:text-foreground p-1 rounded hover:bg-accent cursor-pointer">
                    <Plus size={16} />
                  </button>
                </div>
                {/* Only this part scrolls, so the column title stays visible */}
                <div className="flex-1 min-h-0 overflow-y-auto px-3 pb-3">
                  {columnTasks.map(renderCard)}
                  <button onClick={() => setNewTaskStatus(status)} className="w-full text-left text-sm px-3 py-2 text-muted-foreground hover:bg-accent rounded-md mt-2 cursor-pointer">
                    + Add task
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {view === "list" && (
        <div className="flex flex-col gap-2">
          {filterTasks.map((task) => (
            <div key={task._id} className="flex items-center justify-between border rounded-md px-4 py-3 bg-card relative">
              <div className="flex items-center gap-3">
                <span className={`w-2 h-2 rounded-full ${
                  task.status === "todo" ? "bg-gray-400" : 
                  task.status === "inprogress" ? "bg-yellow-400" : "bg-green-500"
                }`} />
                <TaskCode number={task.number} projectName={task.project?.name} />
                <button onClick={() => setSelectedTask(task)} className="text-sm font-medium capitalize hover:underline cursor-pointer">{task.title}</button>
              </div>
              <div className="flex items-center gap-3">
                {statusSelect(task)}
                <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                  task.priority === "high" ? "text-orange-600 bg-orange-100" :
                  task.priority === "med" ? "text-yellow-600 bg-yellow-100" :
                  "text-blue-600 bg-blue-100"
                }`}>
                  {task.priority === "high" ? "High" : task.priority === "med" ? "Med" : "Low"}
                </span>
                <span className="text-xs text-muted-foreground">
                  {task.dueDate ? `Due ${new Date(task.dueDate).toLocaleDateString()}` : "No due date"}
                </span>
                <button onClick={() => setOpenId(openId === task._id ? null : task._id)}
                      className="text-muted-foreground hover:text-foreground p-1 rounded hover:bg-accent">
                      <MoreVertical size={16} />
                    </button>

                    {openId === task._id && (
                      <div className='absolute right-0 top-8 bg-card border rounded-md shadow-md z-20 w-32'>
                        <button onClick={() => { setEditTask(task); setIsOpenModal(true); setOpenId(null); }} className='w-full text-left px-3 py-2 text-sm hover:bg-accent'>Edit</button>
                        {canDelete && <button onClick={(e) => handleDelete(e, task._id)}
                          className='w-full text-left px-3 py-2 text-sm text-red-500 hover:bg-accent'>Delete</button>}
                      </div>
                    )}
              </div>
            </div>
          ))}
        </div>
      )}

      {newTaskStatus && (
        <NewTaskModal
          isOpen
          defaultStatus={newTaskStatus}
          onClose={() => setNewTaskStatus(null)}
          onTaskCreated={fetchTasks}
          project={{ _id: projectId }}
        />
      )}

      <TaskDetailModal task={selectedTask} onClose={() => setSelectedTask(null)} 
      onCommentAdded={async ()=> {
        const latest = await fetchTasks();
        const updated = latest?.find(t => t._id === selectedTask._id);
        if (updated) setSelectedTask(updated)
      }}
      />
      <NewTaskModal
       isOpen={isOpenModal}
       onClose={() => {setIsOpenModal(false); setEditTask(null); }}
       onTaskCreated={fetchTasks}
       task={editTask}
      />
    </div>
  )
}