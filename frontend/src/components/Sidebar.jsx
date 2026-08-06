import api from '@/api/axios';
import { useAuth } from '@/context/AuthContext'
import { confirmAction } from '@/utils/alert';
import React, { useEffect, useRef, useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { ChevronDown, ChevronRight, Plus, LayoutDashboard, FolderKanban, Users, Settings, LogOut } from 'lucide-react'

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [projects, setProjects] = useState([]);
  const [projectsOpen, setProjectsOpen] = useState(true);
  const [workspaceOpen, setWorkspaceOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const profileRef = useRef(null);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const res = await api.get("/projects");
        setProjects(res.data);
      } catch (error) {
        console.log("Error fetching projects", error);
      }
    }
    fetchProjects();
  }, []);

  // Click outside se dropdown band karo
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    const confirmed = await confirmAction("Are you sure you want to logout?");
    if (confirmed) {
      logout();
      navigate("/login");
    }
  }

  return (
    <div className='w-64 h-screen bg-sidebar text-sidebar-foreground flex flex-col'>

      {/* Logo */}
      <div className='px-4 py-4 border-b'>
        <h1 className='text-lg font-bold'>TaskFlow</h1>
      </div>

      {/* Nav */}
      <nav className='flex flex-col gap-0.5 p-2 flex-1 overflow-y-auto'>

        {/* Dashboard */}
        <NavLink to="/dashboard" className={({ isActive }) =>
          `flex items-center gap-2 px-3 py-2 rounded-md text-sm ${isActive ? "bg-primary text-primary-foreground" : "hover:bg-accent"}`
        }>
          <LayoutDashboard size={15} />
          Dashboard
        </NavLink>

        <div className="my-1 border-t" />
        

      {/* Workspace selector */}
     <div className="px-2 py-2 border-b">
        <button
          onClick={() => setWorkspaceOpen(!workspaceOpen)}
          className="flex items-center gap-2 w-full px-3 py-1.5 rounded-md hover:bg-accent group"
        >
          <span className="text-sm font-medium flex-1 text-left truncate">My Workspace</span>
          <ChevronDown size={13} className="text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
        </button>

        {/* Inline dropdown */}
        {workspaceOpen && (
          <div className="ml-4 mt-0.5 border-l pl-2">
            <button
              onClick={() => { navigate("/projects"); setWorkspaceOpen(false); }}
              className="w-full text-left text-sm px-2 py-1.5 rounded-md hover:bg-accent"
            >
              Projects
            </button>
          </div>
        )}
      </div>
        {/* Projects section */}
        <div>
          <div
            className="flex items-center justify-between px-3 py-2 rounded-md hover:bg-accent cursor-pointer text-sm"
            onClick={() => setProjectsOpen(!projectsOpen)}
          >
            <div className="flex items-center gap-2">
              <FolderKanban size={15} />
              <span className="font-medium">Projects</span>
            </div>
            <div className="flex items-center gap-1">
              <span
                onClick={(e) => { e.stopPropagation(); navigate("/projects"); }}
                className="hover:bg-accent-foreground/10 rounded p-0.5"
              >
                <Plus size={13} />
              </span>
              {projectsOpen ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
            </div>
          </div>

          {projectsOpen && (
            <div className="ml-4 flex flex-col gap-0.5 mt-0.5 border-l pl-2">
              {projects.length === 0 ? (
                <p className="text-xs text-muted-foreground px-2 py-1">No projects yet</p>
              ) : (
                projects.map((project) => (
                  <button
                    key={project._id}
                    onClick={() => navigate(`/projects/${project._id}/tasks`)}
                    className={`text-left font-medium text-sm px-2 py-1.5 rounded-md hover:bg-accent truncate w-full ${
                      location.pathname.includes(project._id) ? "bg-accent font-medium" : ""
                    }`}
                  >
                    {project.name}
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        <div className="my-1 border-t" />

        {/* Team */}
        <NavLink to="/team" className={({ isActive }) =>
          `flex items-center gap-2 px-3 py-2 rounded-md text-sm ${isActive ? "bg-primary text-primary-foreground" : "hover:bg-accent"}`
        }>
          <Users size={15} />
          Team
        </NavLink>

      </nav>

      {/* Profile dropdown — Settings + Logout ki jagah */}
      <div className="p-2 border-t relative" ref={profileRef}>
        <button
          onClick={() => setProfileMenuOpen(!profileMenuOpen)}
          className="flex items-center gap-2 w-full px-2 py-2 rounded-md hover:bg-accent"
        >
          <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold overflow-hidden shrink-0">
            {user?.avatar ? (
              <img src={user.avatar} alt="avatar" className="w-full h-full object-cover" />
            ) : (
              user?.name?.charAt(0).toUpperCase()
            )}
          </div>
          <div className="flex-1 text-left overflow-hidden">
            <p className="text-sm font-medium truncate">{user?.name}</p>
            <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
          </div>
          <ChevronDown
            size={15}
            className={`text-muted-foreground shrink-0 transition-transform ${profileMenuOpen ? "rotate-180" : ""}`}
          />
        </button>

        {/* Dropdown menu */}
        {profileMenuOpen && (
          <div className="absolute bottom-full left-2 right-2 mb-1 bg-card border rounded-md shadow-md overflow-hidden">
            <NavLink
              to="/settings"
              onClick={() => setProfileMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-accent"
            >
              <Settings size={15} />
              Settings
            </NavLink>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 w-full px-3 py-2 text-sm hover:bg-accent text-red-500"
            >
              <LogOut size={15} />
              Sign out
            </button>
          </div>
        )}
      </div>

    </div>
  )
}