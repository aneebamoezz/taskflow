import api from '@/api/axios';
import NewProjectModal from '@/components/NewProjectModal';
import { getProgress } from '@/utils/progress';
import { confirmAction } from '@/utils/alert';
import { MoreVertical } from 'lucide-react';
import React, { useEffect, useState } from 'react'
import toast from 'react-hot-toast';
import { useLocation, useNavigate, useOutletContext } from 'react-router-dom';

export default function ProjectPage() {
  const { setHeaderConfig, refreshProjects } = useOutletContext();

  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]); // used for progress
  const [loading, setLoading] = useState(false);
  const [openId, setOpenId] = useState(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all")
  const [selectedProject, setSelectedProject] = useState(null);
  const [isOpenModal, setIsOpenModal] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  // Open the modal when coming from the Sidebar "+", then clear the state so it does not reopen on refresh
  useEffect(() => {
    if (location.state?.openModal) {
      setIsOpenModal(true);
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.state]);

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

  const fetchTasks = async () => {
    try {
      const res = await api.get("/tasks");
      setTasks(res.data);
    } catch (error) {
      console.log("Error fetching tasks", error);
      toast.error("Failed to load progress");
    }
  }

  const handleDelete = async (e, id) => {
    const confirmed = await confirmAction("Are you sure you want to delete this project?");
    if (!confirmed) return;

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

  const filteredProjects = projects.filter(project => {
    const matchSearch = project.name.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === "all" ? true : project.status === filter;
    return matchSearch && matchFilter;
  });

  useEffect(() => {
    fetchProjects();
    fetchTasks();
  }, []);

  useEffect(() => {
    setHeaderConfig({
      title: "Projects",
      onProjectCreated: fetchProjects,
      setIsOpenModal: setIsOpenModal,
      actionButton: (
        <button className="border rounded-md overflow-hidden bg-primary text-primary-foreground cursor-pointer px-3 py-1.5 text-sm m-2" onClick={() => setIsOpenModal(true)}>
          + New Project
        </button>
      )
    });
  }, []);

  return (
    <>
      {openId && (
        <div className="fixed inset-0 z-10" onClick={() => setOpenId(null)} />
      )}
      <div className="flex items center gap-2 mb-4">
        <input type="search" placeholder='Search project' value={search}
          className="border rounded-md px-3 py-1.5 text-sm w-40"
          onChange={(e) => setSearch(e.target.value)} />
        {["all", "active", "review", "done", "hold"].map((f) => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-3 py-1.5 text-sm rounded-md border ${filter === f ? "bg-primary text-primary-foreground" : "hover:bg-accent cursor-pointer"}`}
          >
            {f === "all" ? "All" : f === "active" ? "Active" : f === "review" ? "In Review" : f === "done" ? "Completed" : "On Hold"}
          </button>
        ))}
      </div>
      <div className="mt-6">
        {projects.length === 0 ? (
          <div className="text-center py-10 text-muted-foreground">
            <p className="text-lg">No projects yet</p>
            <p className="text-sm">Click "+ New Project" to create one</p>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-4">
            {filteredProjects.map((project) => (
              <div key={project._id} onClick={() => navigate(`/projects/${project._id}/tasks`)} className="border rounded-md p-4 bg-card relative">
                <div className="flex justify-between items-center">
                  <h3 className="font-semibold capitalize">{project.name}</h3>
                  <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                    <span className={`px-2 py-1 rounded-md text-xs font-medium ${project.status === "active" ? "text-green-600 bg-green-100" :
                      project.status === "review" ? "text-orange-600 bg-orange-100" :
                        project.status === "done" ? "text-blue-600 bg-blue-100" :
                          "text-gray-600 bg-gray-100"
                      }`}>
                      {project.status === "review" ? "In Review" :
                        project.status === "active" ? "Active" :
                          project.status === "done" ? "Completed" : "On Hold"}
                    </span>
                    <button onClick={() => setOpenId(openId === project._id ? null : project._id)}
                      className="text-muted-foreground hover:text-foreground p-1 rounded hover:bg-accent">
                      <MoreVertical size={16} />
                    </button>

                    {openId === project._id && (
                      <div className='absolute right-0 top-8 bg-card border rounded-md shadow-md z-20 w-32'>
                        <button onClick={() => { setSelectedProject(project); setIsOpenModal(true); setOpenId(null); }} className='w-full text-left px-3 py-2 text-sm hover:bg-accent'>Edit</button>
                        <button onClick={(e) => handleDelete(e, project._id)}
                          className='w-full text-left px-3 py-2 text-sm text-red-500 hover:bg-accent'>Delete</button>
                      </div>
                    )}
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mt-1 first-letter:uppercase">{project.description}</p>
                <div className="flex justify-between text-xs text-muted-foreground mt-3 mb-1">
                  <span>Progress</span>
                  <span>{getProgress(tasks, project._id)}%</span>
                </div>
                <div className="bg-muted rounded-full h-1.5 overflow-hidden">
                  <div className="bg-green-500 h-full rounded-full" style={{ width: `${getProgress(tasks, project._id)}%` }}></div>
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <div className="flex items-center">
                    {project.members.length > 0 ? project.members.map((member, i) => (
                      <div key={i} className="w-6 h-6 rounded-full bg-purple-200 text-purple-500 border border-white flex items-center justify-center text-xs -ml-1">
                        {member.name?.slice(0, 2).toUpperCase()}
                      </div>
                    )) : <span className="text-xs text-muted-foreground">No members</span>}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {project.status === "done" ? "Done" : `Due ${new Date(project.dueDate).toLocaleDateString()}`}
                  </p>
                </div>
              </div>
            ))}
            <div onClick={() => setIsOpenModal(true)} className="border-2 border-dashed rounded-md p-4 flex flex-col items-center justify-center cursor-pointer hover:bg-accent min-h-[120px]">
              <span className='text-2xl text-muted-foreground'>+</span>
              <p className='text-sm text-muted-foreground mt-1'>Create New Project</p>
            </div>
          </div>
        )}
      </div>
      <NewProjectModal
        isOpen={isOpenModal}
        onClose={() => { setIsOpenModal(false); setSelectedProject(null); }}
        onProjectCreated={() => { fetchProjects(); refreshProjects(); }}
        project={selectedProject}
      />
    </>
  )
}