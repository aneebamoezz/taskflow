import api from "@/api/axios";
import NewTaskModal from "@/components/NewTaskModal";
import TaskCode from "@/components/TaskCode";
import TaskDetailModal from "@/components/TaskDetailModal";
import { useAuth } from "@/context/AuthContext";
import { confirmAction } from "@/utils/alert";
import { LayoutGrid, List, MoreVertical } from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useOutletContext, useParams } from "react-router-dom";

export default function TaskPage() {
  const { setHeaderConfig } = useOutletContext();
  const { user } = useAuth();
  const canDelete = ["owner", "admin"].includes(user?.role);
  const [tasks, setTasks] = useState([]);
  const [view, setView] = useState("kanban");
  const [showModal, setShowModal] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all")
  const [selectedTask, setSelectedTask] = useState(null) // detail panel
  const [editTask, setEditTask] = useState(null) // edit modal
  const [isOpenModal, setIsOpenModal] = useState(false);
  const [openId, setOpenId] = useState(null);
  const { projectId } = useParams();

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

  const todo = filterTasks.filter(t => t.status === "todo");
  const inProgress = filterTasks.filter(t => t.status === "inprogress");
  const completed = filterTasks.filter(t => t.status === "done");

  const TaskCard = ({ task }) => (
    <div className="border rounded-lg p-3 bg-card shadow-sm my-2 relative">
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
      <h3 className="font-semibold capitalize break-words mt-1">{task.title}</h3>
      <div className="flex items-center justify-between mt-3">
        {statusSelect(task)}
        <button onClick={() => setSelectedTask(task)} className='text-xs text-primary hover:underline cursor-pointer'>
          View detail →
        </button>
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
      title: "My Tasks",
      viewToggle: viewToggle,
      actionButton: (
        <button onClick={() => setShowModal(true)} className="border rounded-md overflow-hidden bg-primary text-primary-foreground cursor-pointer px-3 py-1.5 text-sm m-2">
          + Add task
        </button>
      )
    });
  }, [view]);

  return (
    <>
    {openId && (
      <div className="fixed inset-0 z-0" onClick={() => setOpenId(null)} />
    )}
      <div className="flex items center gap-2 mb-4">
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
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-muted rounded-lg p-3 min-h-[400px]">
            <div className="flex items-center gap-2 mb-3">
              <span className="w-2 h-2 rounded-full bg-gray-400"></span>
              <h3 className="font-medium text-sm">To do</h3>
              <span className="bg-card text-xs px-2 py-0.5 rounded-full">{todo.length}</span>
            </div>
            {todo.map((task) => <TaskCard key={task._id} task={task} />)}
            <button onClick={() => setShowModal(true)} className="w-full text-left text-sm px-3 py-2 text-muted-foreground hover:bg-accent rounded-md mt-2">
              + Add task
            </button>
          </div>

          <div className="bg-muted rounded-lg p-3 min-h-[400px]">
            <div className="flex items-center gap-2 mb-3">
              <span className="w-2 h-2 rounded-full bg-yellow-400"></span>
              <h3 className="font-medium text-sm">In Progress</h3>
              <span className="bg-card text-xs px-2 py-0.5 rounded-full">{inProgress.length}</span>
            </div>
            {inProgress.map((task) => <TaskCard key={task._id} task={task} />)}
            <button onClick={() => setShowModal(true)} className="w-full text-left text-sm px-3 py-2 text-muted-foreground hover:bg-accent rounded-md mt-2">
              + Add task
            </button>
          </div>

          <div className="bg-muted rounded-lg p-3 min-h-[400px]">
            <div className="flex items-center gap-2 mb-3">
              <span className="w-2 h-2 rounded-full bg-green-500"></span>
              <h3 className="font-medium text-sm">Completed</h3>
              <span className="bg-card text-xs px-2 py-0.5 rounded-full">{completed.length}</span>
            </div>
            {completed.map((task) => <TaskCard key={task._id} task={task} />)}
            <button onClick={() => setShowModal(true)} className="w-full text-left text-sm px-3 py-2 text-muted-foreground hover:bg-accent rounded-md mt-2">
              + Add task
            </button>
          </div>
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

      {showModal && (
        <NewTaskModal
          isOpen={showModal}
          onClose={() => setShowModal(false)}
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
    </>
  )
}