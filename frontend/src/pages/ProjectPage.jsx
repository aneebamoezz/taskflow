import api from '@/api/axios';
import Layout from '@/components/Layout'
import NewProjectModal from '@/components/NewProjectModal';
import { confirmAction } from '@/utils/alert';
import { MoreVertical, SearchIcon } from 'lucide-react';
import React, { useEffect, useState } from 'react'
import toast from 'react-hot-toast';

export default function ProjectPage() {

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [openId, setOpenId] = useState(null);
  const [activeFilter, setActiveFilter] = useState("all");
  const [searchQuery, setSerachQuery] = useState("");
  const [selectedProject, setSelectedProject] = useState(null);
  const [isOpenModal, setIsOpenModal] = useState(false);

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
    if (!confirmed) return;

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
  }, []);

  return (
    <Layout onProjectCreated={fetchProjects} setIsOpenModal={setIsOpenModal} title="Projects">
      {openId && (
        <div className="fixed inset-0 z-10" onClick={() => setOpenId(null)} />
      )}
      <div className='flex gap-3 items-center'>
        <div className='flex items-center'>
          <input type="search" placeholder='Search project' className='border rounded-lg px-3 py-1 text-sm' onChange={(e) => setSerachQuery(e.target.value)} />
          <SearchIcon size={16} className=' -ml-6' />
        </div>
        <button className='text-sm py-1 border rounded-lg px-2 cursor-pointer' onClick={() => setActiveFilter("all")}>All</button>
        <button className='text-sm py-1 border rounded-lg px-2 cursor-pointer' onClick={() => setActiveFilter("active")}>Active</button>
        <button className='text-sm py-1 border rounded-lg px-2 cursor-pointer' onClick={() => setActiveFilter("review")}>In Review</button>
        <button className='text-sm py-1 border rounded-lg px-2 cursor-pointer' onClick={() => setActiveFilter("done")}>Completed</button>
      </div>
      {/* Active Projects */}
      <div className="mt-6">
        {projects.length === 0 ? (
          <div className="text-center py-10 text-muted-foreground">
            <p className="text-lg">No projects yet</p>
            <p className="text-sm">Click "+ New Project" to create one</p>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-4">
            {/* ek project card */}
            {projects.filter((project) =>
              activeFilter === "all" ? true : project.status === activeFilter
                && project.name.toLowerCase().includes(searchQuery.toLocaleLowerCase())
            ).map((project) => (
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
                    {/* 3 dots button */}
                    <button onClick={() => setOpenId(openId === project._id ? null : project._id)}
                      className="text-muted-foreground hover:text-foreground p-1 rounded hover:bg-accent">
                      <MoreVertical size={16} />
                    </button>

                    {openId === project._id && (
                      <div className='absolute right-0 top-8 bg-card border rounded-md shadow-md z-20 w-32'>
                        <button onClick={() => { setSelectedProject(project); setIsOpenModal(true); setOpenId(null);}} className='w-full text-left px-3 py-2 text-sm hover:bg-accent'>Edit</button>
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
                  <p className="text-sm text-muted-foreground">
                    {project.status === "done" ? "Done" : `Due ${new Date(project.dueDate).toLocaleDateString()}`}
                  </p>
                </div>
              </div>
            ))}
            {/*create new project*/}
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
        onProjectCreated={fetchProjects}
        project={selectedProject}
      />
    </Layout>
  )
}
