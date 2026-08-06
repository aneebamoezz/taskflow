import api from "@/api/axios";
import NewTaskModal from "@/components/NewTaskModal";
import TaskDetailModal from "@/components/TaskDetailModal";
import { LayoutGrid, List } from "lucide-react";
import { useEffect, useState } from "react";
import { useOutletContext, useParams } from "react-router-dom";

export default function TaskPage() {
  const { setHeaderConfig } = useOutletContext();
  const [tasks, setTasks] = useState([]);
  const [view, setView] = useState("kanban");
  const [showModal, setShowModal] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all")
  const [selectedTask, setSelectedTask] = useState(null)
  const { projectId } = useParams();

  const fetchTasks = async () => {
    const res = await api.get(`/tasks?projectId=${projectId}`);
    setTasks(res.data);
  }

  useEffect(() => { fetchTasks(); }, [projectId]);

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
    <div onClick={() => setSelectedTask(task)} className="border rounded-md p-4 bg-card my-2 relative">
      <div className="flex justify-between items-center">
        <h3 className="font-semibold">{task.title}</h3>
        <span className={`px-2 py-1 rounded-md text-xs font-medium ${
          task.priority === "high" ? "text-orange-600 bg-orange-100" :
          task.priority === "med" ? "text-yellow-600 bg-yellow-100" :
          "text-blue-600 bg-blue-100"
        }`}>
          {task.priority === "high" ? "High" : task.priority === "med" ? "Med" : "Low"}
        </span>
      </div>
      <p className="text-sm text-muted-foreground mt-1">{task.description}</p>
      <div className="bg-gray-200 rounded-full h-2 mt-3">
        <div className="bg-green-500 h-2 rounded-full w-1/4"></div>
      </div>
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground mt-2">
        {task.dueDate ? `Due ${new Date(task.dueDate).toLocaleDateString()}` : "No due date"}
      </p>
      <button 
        onClick={() => setSelectedTask(task)}
        className='text-xs text-primary mt-2 hover:underline cursor-pointer'
      >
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
          <div className="bg-gray-100 rounded-lg p-3 min-h-[400px]">
            <div className="flex items-center gap-2 mb-3">
              <span className="w-2 h-2 rounded-full bg-gray-400"></span>
              <h3 className="font-medium text-sm">To do</h3>
              <span className="bg-white text-xs px-2 py-0.5 rounded-full">{todo.length}</span>
            </div>
            {todo.map((task) => <TaskCard key={task._id} task={task} />)}
            <button onClick={() => setShowModal(true)} className="w-full text-left text-sm px-3 py-2 text-muted-foreground hover:bg-accent rounded-md mt-2">
              + Add task
            </button>
          </div>

          <div className="bg-gray-100 rounded-lg p-3 min-h-[400px]">
            <div className="flex items-center gap-2 mb-3">
              <span className="w-2 h-2 rounded-full bg-yellow-400"></span>
              <h3 className="font-medium text-sm">In Progress</h3>
              <span className="bg-white text-xs px-2 py-0.5 rounded-full">{inProgress.length}</span>
            </div>
            {inProgress.map((task) => <TaskCard key={task._id} task={task} />)}
            <button onClick={() => setShowModal(true)} className="w-full text-left text-sm px-3 py-2 text-muted-foreground hover:bg-accent rounded-md mt-2">
              + Add task
            </button>
          </div>

          <div className="bg-gray-100 rounded-lg p-3 min-h-[400px]">
            <div className="flex items-center gap-2 mb-3">
              <span className="w-2 h-2 rounded-full bg-green-500"></span>
              <h3 className="font-medium text-sm">Completed</h3>
              <span className="bg-white text-xs px-2 py-0.5 rounded-full">{completed.length}</span>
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
            <div key={task._id} className="flex items-center justify-between border rounded-md px-4 py-3 bg-card">
              <div className="flex items-center gap-3">
                <span className={`w-2 h-2 rounded-full ${
                  task.status === "todo" ? "bg-gray-400" : 
                  task.status === "inprogress" ? "bg-yellow-400" : "bg-green-500"
                }`} />
                <span className="text-sm font-medium">{task.title}</span>
              </div>
              <div className="flex items-center gap-3">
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
        await fetchTasks();
        const res = await api.get(`/tasks?projectId=${projectId}`);
        const updated = res.data.find(t => t._id === selectedTask._id);
        setSelectedTask(updated)
      }}
      />
    </>
  )
}