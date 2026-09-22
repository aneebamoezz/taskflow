import api from '@/api/axios';
import NewProjectModal from '@/components/NewProjectModal';
import { confirmAction } from '@/utils/alert';
import { MoreVertical } from 'lucide-react';
import React, { useEffect, useState } from 'react'
import toast from 'react-hot-toast';
import { useOutletContext } from 'react-router-dom';

export default function DashboardPage() {
  const { setHeaderConfig } = useOutletContext();

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [openId, setOpenId] = useState(null);
  const [selectedProject, setSelectedProject] = useState(null);
  const [isOpenModal, setIsOpenModal] = useState(false);

  const [tasks, setTasks] = useState([]);
  const [teamMembers, setTeamMembers] = useState([]);

  const fetchDashboardData = async () => {
    try{
      const [res1, res2] = await Promise.all([api.get("/tasks"), api.get("/auth/users")]);
      setTasks(res1.data);
      setTeamMembers(res2.data);

    } catch (error) {
      console.log(error ,"Error fetching data");
    }
  }

  const activeTasksCount = tasks.filter(t => t.status !== "done").length;

  const completedPercent = tasks.length > 0 
  ? Math.round((tasks.filter(t => t.status === "done").length / tasks.length) * 100) : 0; 

  const fetchProjects = async () => {
    try {
      const res = await api.get("/projects");
      console.log(res.data);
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
      toast.success("Project deleted successfully!")
    } catch (error) {
      console.log("Error in handleDelete", error);
      toast.error("Failed to delete Project")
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

  return (
    <>
      {openId && (
      <div className="fixed inset-0 z-10" onClick={() => setOpenId(null)} />
    )}
      <h1>Welcome to dashboard</h1>
      <div className='flex gap-3'>
        <div className='bg-card p-2 border border-gray-500 rounded-md flex-1 text-left'>
          <h3>Total projects</h3>
          <span className='font-bold text-xl'>{projects.length}</span>
          <p>2 added this week</p>
        </div>
        <div className='bg-card  p-2 border border-gray-500 rounded-md flex-1 text-left'>
          <h3>Active task</h3>
          <span className='font-bold text-xl'>{activeTasksCount}</span>
          <p>6 due date</p>
        </div>
        <div className='bg-card  p-2 border border-gray-500 rounded-md flex-1 text-left'>
          <h3>Completed</h3>
          <span className='font-bold text-xl'>{completedPercent}</span>
          <p>this month</p>
        </div>
        <div className='bg-card  p-2 border border-gray-500 rounded-md flex-1 text-left'>
          <h3>Team members</h3>
          <span className='font-bold text-xl'>{teamMembers.length}</span>
          <p>2 invite pending</p>
        </div>
      </div>
      <div className="mt-6">
        <h2 className="text-xl font-bold mb-3">Active Projects</h2>
        {projects.length === 0 ? (
          <div className="text-center py-10 text-muted-foreground">
            <p className="text-lg">No projects yet</p>
            <p className="text-sm">Click "+ New Project" to create one</p>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-4">
            {projects.filter(p => p.status === "active").map((project) => (
              <div key={project._id} className="border rounded-md p-4 bg-card relative">
                <div className="flex justify-between items-center">
                  <h3 className="font-semibold">{project.name}</h3>
                  <div className="flex items-center gap-2">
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
                        <button onClick={() => { setSelectedProject(project); setIsOpenModal(true); }} className='w-full text-left px-3 py-2 text-sm hover:bg-accent'>Edit</button>
                        <button onClick={(e) => handleDelete(e, project._id)}
                          className='w-full text-left px-3 py-2 text-sm text-red-500 hover:bg-accent'>Delete</button>
                      </div>
                    )}
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mt-1">{project.description}</p>
                <div className="bg-gray-200 rounded-full h-2 mt-3">
                  <div className="bg-green-500 h-2 rounded-full w-1/4"></div>
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <div className="flex items-center">
                    {project.members.length > 0 ? project.members.map((member, i) => (
                      <div key={i} className="w-6 h-6 rounded-full bg-purple-200 text-purple-500 border border-white flex items-center justify-center text-xs -ml-1">
                        {member.name?.slice(0, 2).toUpperCase()}
                      </div>
                    )) : <span className="text-xs text-muted-foreground">No members</span>}
                  </div>
                  <p className="text-sm text-muted-foreground">Due {new Date(project.dueDate).toLocaleDateString()}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <div className='mt-6'>
        <h2 className='text-xl font-bold mb-3'>Recent Tasks</h2>
        <div className='border border-gray-600 rounded-md p-3 bg-card'>
          <div className='flex justify-between px-2 py-3 border-b mb-4'>
            <h3>Set up authentication middleware</h3>
            <div className='flex items-center gap-2'>
              <span className='bg-red-50 text-red-500 rounded-sm p-1 text-xs'>high</span>
              <div className="w-6 h-6 rounded-full bg-purple-200 text-purple-500 border border-white flex items-center justify-center text-xs">
                AM
              </div>
            </div>
          </div>
          <div className='flex justify-between px-2 py-3 border-b mb-4'>
            <h3>Create project Schema in MongoDB</h3>
            <div className='flex items-center gap-2'>
              <span className='bg-orange-100 text-orange-500 rounded-sm p-1 text-xs'>Med</span>
              <div className="w-6 h-6 rounded-full bg-green-200 text-green-500 border border-white flex items-center justify-center text-xs">
                ZK
              </div>
            </div>
          </div>
          <div className='flex justify-between px-2 py-3 border-b mb-4'>
            <h3>Build task assignment UI</h3>
            <div className='flex items-center gap-2'>
              <span className='bg-orange-100 text-orange-500 rounded-sm p-1 text-xs'>Med</span>
              <div className="w-6 h-6 rounded-full bg-pink-200 text-pink-500 border border-white flex items-center justify-center text-xs">
                AS
              </div>
            </div>
          </div>
          <div className='flex justify-between px-2 py-3 border-b mb-4'>
            <h3>Deploy backend to AWS  EC2</h3>
            <div className='flex items-center gap-2'>
              <span className='bg-green-100 text-green-500 rounded-sm p-1 text-xs'>Low</span>
              <div className="w-6 h-6 rounded-full bg-orange-200 text-orange-500 border border-white flex items-center justify-center text-xs">
                HR
              </div>
            </div>
          </div>
          <div className='flex justify-between px-2 py-3 border-b mb-4'>
            <h3>Add file upload to Cloudinary</h3>
            <div className='flex items-center gap-2'>
              <span className='bg-red-50 text-red-500 rounded-sm p-1 text-xs'>high</span>
              <div className="w-6 h-6 rounded-full bg-purple-200 text-purple-500 border border-white flex items-center justify-center text-xs">
                MA
              </div>
            </div>
          </div>
        </div>
      </div>
      <NewProjectModal 
        isOpen={isOpenModal}
        onClose={() => { setIsOpenModal(false); setSelectedProject(null); setOpenId(null);  }}
        onProjectCreated={fetchProjects}
        project={selectedProject}
      />
    </>
  )
}