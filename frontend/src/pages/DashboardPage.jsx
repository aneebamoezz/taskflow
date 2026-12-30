import api from '@/api/axios';
import NewProjectModal from '@/components/NewProjectModal';
import TaskDetailModal from '@/components/TaskDetailModal';
import { formatTaskCode } from '@/utils/taskCode';
import { confirmAction } from '@/utils/alert';
import { AlertCircle, CheckCircle2, FolderKanban, ListTodo, MoreVertical, Plus, Users } from 'lucide-react';
import React, { useEffect, useState } from 'react'
import toast from 'react-hot-toast';
import { useNavigate, useOutletContext } from 'react-router-dom';

export default function DashboardPage() {
  const { setHeaderConfig, refreshProjects } = useOutletContext();

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [openId, setOpenId] = useState(null);
  const [selectedProject, setSelectedProject] = useState(null);
  const [isOpenModal, setIsOpenModal] = useState(false);

  const [selectedTask, setSelectedTask] = useState(null);
  const navigate = useNavigate();

  const [tasks, setTasks] = useState([]);
  const [teamMembers, setTeamMembers] = useState([]);

  const fetchDashboardData = async () => {
    try{
      const [res1, res2] = await Promise.all([api.get("/tasks"), api.get("/auth/users")]);
      setTasks(res1.data);
      setTeamMembers(res2.data);
      return res1.data;

    } catch (error) {
      console.log(error ,"Error fetching data");
    }
  }

  const activeTasksCount = tasks.filter(t => t.status !== "done").length;

  const completedPercent = tasks.length > 0 
  ? Math.round((tasks.filter(t => t.status === "done").length / tasks.length) * 100) : 0; 

  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);
  const addedThisWeek = (items) => items.filter(item => new Date(item.createdAt) >= weekAgo).length;

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const overdueCount = tasks.filter(t => t.status !== "done" && t.dueDate && new Date(t.dueDate) < startOfToday).length;

  const activeProjects = projects.filter(p => p.status === "active");

  // Project ke kitne % tasks complete hain
  const getProgress = (projectId) => {
    const projectTasks = tasks.filter(t => t.project?._id === projectId);
    if (projectTasks.length === 0) return 0;
    return Math.round((projectTasks.filter(t => t.status === "done").length / projectTasks.length) * 100);
  }

  const recentTasks = [...tasks].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5);

  const fetchProjects = async () => {
    try {
      const res = await api.get("/projects");
      setProjects(res.data);
    } catch (error) {
      console.log("Error fetching data");
      console.log(error);
    }
    finally {
      setLoading(false)
    }
  }

  const handleDelete = async (e, id) => {
    const confirmed = await confirmAction("Are you sure you want to delete this project?");
    if(!confirmed) return;

    try {
      await api.delete(`/projects/${id}`);
      setProjects((prev) => prev.filter((p) => p._id !== id));
      refreshProjects();
      toast.success("Project deleted successfully!")
    } catch (error) {
      console.log("Error in handleDelete", error);
      toast.error(error.response?.data?.message || "Failed to delete Project")
    }
  }

  useEffect(() => {
    fetchProjects();
    fetchDashboardData();
  }, []);

  useEffect(() => {
    setHeaderConfig({
      title: "Dashboard",
      onProjectCreated: fetchProjects,
      setIsOpenModal: setIsOpenModal,
      actionButton: null,
      viewToggle: null,
    });
  }, []);

  const stats = [
    { label: "Total projects", value: projects.length, note: `${addedThisWeek(projects)} added this week`, icon: FolderKanban, color: "text-blue-600 bg-blue-100" },
    { label: "Active tasks", value: activeTasksCount, note: `${overdueCount} overdue`, icon: ListTodo, color: "text-orange-600 bg-orange-100" },
    { label: "Completed", value: `${completedPercent}%`, note: "of all tasks", icon: CheckCircle2, color: "text-green-600 bg-green-100" },
    { label: "Team members", value: teamMembers.length, note: `${addedThisWeek(teamMembers)} joined this week`, icon: Users, color: "text-purple-600 bg-purple-100" },
  ];

  const priorityStyles = {
    high: { label: "High", className: "bg-red-100 text-red-600" },
    med: { label: "Medium", className: "bg-orange-100 text-orange-600" },
    low: { label: "Low", className: "bg-green-100 text-green-600" },
  };
  const statusLabels = { todo: "To do", inprogress: "In Progress", done: "Completed" };

  const getInitials = (name) => name ? name.split(" ").map(word => word[0]).join("").slice(0, 2).toUpperCase() : "?";
  const formatDate = (date) => date ? new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "No due date";

  return (
    <>
      {openId && (
        <div className="fixed inset-0 z-10" onClick={() => setOpenId(null)} />
      )}

      {/* Stats */}
      <div className='grid grid-cols-2 lg:grid-cols-4 gap-4'>
        {stats.map(({ label, value, note, icon: Icon, color }) => (
          <div key={label} className='bg-card border rounded-lg p-4 shadow-sm'>
            <div className='flex items-center justify-between'>
              <p className='text-sm text-muted-foreground'>{label}</p>
              <span className={`p-1.5 rounded-md ${color}`}><Icon size={16} /></span>
            </div>
            <p className='font-bold text-2xl mt-1'>{value}</p>
            <p className='text-xs text-muted-foreground mt-1'>{note}</p>
          </div>
        ))}
      </div>

      {/* Active projects */}
      <div className="mt-8">
        <h2 className="text-lg font-semibold mb-3">Active Projects</h2>
        {activeProjects.length === 0 ? (
          <div className="text-center py-10 border border-dashed rounded-lg text-muted-foreground">
            <p>{projects.length === 0 ? "No projects yet" : "No active projects"}</p>
            <button onClick={() => setIsOpenModal(true)} className="mt-3 inline-flex items-center gap-1 bg-primary text-primary-foreground text-sm px-4 py-2 rounded-md cursor-pointer">
              <Plus size={15} /> Create project
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {activeProjects.map((project) => (
              <div key={project._id} onClick={() => navigate(`/projects/${project._id}/tasks`)} className="border rounded-lg p-4 bg-card shadow-sm relative cursor-pointer hover:shadow-md transition-shadow">
                <div className="flex justify-between items-center gap-2">
                  <h3 className="font-semibold capitalize truncate">{project.name}</h3>
                  {/* Menu par click karne se project na khule */}
                  <div onClick={(e) => e.stopPropagation()}>
                    <button aria-label="Project options" onClick={() => setOpenId(openId === project._id ? null : project._id)}
                      className="text-muted-foreground hover:text-foreground p-1 rounded hover:bg-accent cursor-pointer">
                      <MoreVertical size={16} />
                    </button>
                    {openId === project._id && (
                      <div className='absolute right-3 top-11 bg-card border rounded-md shadow-md z-20 w-32 overflow-hidden'>
                        <button onClick={() => { setSelectedProject(project); setIsOpenModal(true); setOpenId(null); }} className='w-full text-left px-3 py-2 text-sm hover:bg-accent cursor-pointer'>Edit</button>
                        <button onClick={(e) => { setOpenId(null); handleDelete(e, project._id); }}
                          className='w-full text-left px-3 py-2 text-sm text-red-500 hover:bg-accent cursor-pointer'>Delete</button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex justify-between text-xs text-muted-foreground mt-4 mb-1">
                  <span>Progress</span>
                  <span>{getProgress(project._id)}%</span>
                </div>
                <div className="bg-gray-200 rounded-full h-1.5 overflow-hidden">
                  <div className="bg-green-500 h-full rounded-full" style={{ width: `${getProgress(project._id)}%` }}></div>
                </div>

                <div className="mt-4 flex items-center justify-between">
                  <div className="flex items-center pl-1">
                    {project.members.length > 0 ? project.members.map((member) => (
                      <div key={member._id} title={member.name} className="w-6 h-6 rounded-full bg-purple-200 text-purple-600 border border-white flex items-center justify-center text-[10px] font-medium -ml-1">
                        {getInitials(member.name)}
                      </div>
                    )) : <span className="text-xs text-muted-foreground">No members</span>}
                  </div>
                  <p className="text-xs text-muted-foreground">{formatDate(project.dueDate)}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent tasks: click karne par detail panel khulta hai */}
      <div className='mt-8'>
        <h2 className='text-lg font-semibold mb-3'>Recent Tasks</h2>
        <div className='border rounded-lg bg-card shadow-sm overflow-hidden divide-y'>
          {recentTasks.length === 0 ? (
            <p className='text-sm text-muted-foreground p-4'>No tasks yet. Open a project to add one.</p>
          ) : (
            recentTasks.map((task) => {
              const priority = priorityStyles[task.priority] || priorityStyles.low;
              const isOverdue = task.status !== "done" && task.dueDate && new Date(task.dueDate) < startOfToday;
              return (
                <button key={task._id} onClick={() => setSelectedTask(task)} className='w-full flex items-center justify-between gap-4 px-4 py-3 text-left hover:bg-accent cursor-pointer'>
                  <div className='min-w-0'>
                    <p className="text-sm font-medium truncate first-letter:uppercase">{task.title}</p>
                    <p className='text-xs text-muted-foreground truncate capitalize'>
                      {formatTaskCode(task.number, task.project?.name) || task.project?.name}
                    </p>
                  </div>
                  <div className='flex items-center gap-3 shrink-0 text-xs'>
                    <span className={`flex items-center gap-1 ${isOverdue ? "text-red-500" : "text-muted-foreground"}`}>
                      {isOverdue && <AlertCircle size={13} />}{formatDate(task.dueDate)}
                    </span>
                    <span className='border rounded px-2 py-0.5 w-22 text-center'>{statusLabels[task.status]}</span>
                    <span className={`rounded px-2 py-0.5 w-16 text-center font-medium ${priority.className}`}>{priority.label}</span>
                    <span title={task.assignedTo?.name || "Unassigned"} className="w-6 h-6 rounded-full bg-purple-200 text-purple-600 flex items-center justify-center text-[10px] font-medium">
                      {getInitials(task.assignedTo?.name)}
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      <TaskDetailModal
        task={selectedTask}
        onClose={() => setSelectedTask(null)}
        onCommentAdded={async () => {
          const latest = await fetchDashboardData();
          const updated = latest?.find(t => t._id === selectedTask._id);
          if (updated) setSelectedTask(updated);
        }}
      />
      <NewProjectModal
        isOpen={isOpenModal}
        onClose={() => { setIsOpenModal(false); setSelectedProject(null); setOpenId(null); }}
        onProjectCreated={() => { fetchProjects(); refreshProjects(); }}
        project={selectedProject}
      />
    </>
  )
}
