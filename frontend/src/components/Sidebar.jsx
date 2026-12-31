import api from '@/api/axios';
import { useAuth } from '@/context/AuthContext'
import { confirmAction } from '@/utils/alert';
import React, { useEffect, useRef, useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { ChevronDown, ChevronRight, Plus, LayoutDashboard, FolderKanban, PanelLeft, Users, Settings, LogOut } from 'lucide-react'

const linkClass = ({ isActive }) =>
  `flex items-center gap-2 px-3 py-1.5 rounded-md text-sm ${isActive ? "bg-accent text-accent-foreground font-medium" : "hover:bg-accent/60"}`;

export default function Sidebar({ onAddProject, refreshKey, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [projects, setProjects] = useState([]);
  const [projectsOpen, setProjectsOpen] = useState(true);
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
  }, [refreshKey]);

  // Close the dropdown on outside click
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
    <div className='w-64 h-screen bg-sidebar text-sidebar-foreground border-r flex flex-col'>

      {/* Logo and close button */}
      <div className='flex items-center justify-between px-4 min-h-14 border-b'>
        <h1 className='text-lg font-bold'>TaskFlow</h1>
        <button onClick={onClose} aria-label="Close sidebar" title="Close sidebar"
          className="text-muted-foreground hover:text-foreground p-1 rounded hover:bg-accent cursor-pointer">
          <PanelLeft size={16} />
        </button>
      </div>

      {/* Nav */}
      <nav className='flex flex-col gap-0.5 p-2 flex-1 overflow-y-auto'>
        <NavLink to="/dashboard" className={linkClass}>
          <LayoutDashboard size={16} />
          Dashboard
        </NavLink>
        {/* "end" keeps this link inactive while a single project is open */}
        <NavLink to="/projects" end className={linkClass}>
          <FolderKanban size={16} />
          Projects
        </NavLink>
        <NavLink to="/team" className={linkClass}>
          <Users size={16} />
          Team
        </NavLink>

        {/* Projects list */}
        <div className="flex items-center gap-1 mt-4 pl-3 pr-1 text-muted-foreground">
          <button onClick={() => setProjectsOpen(!projectsOpen)} aria-expanded={projectsOpen}
            className="flex flex-1 items-center justify-between py-1 text-xs font-medium hover:text-foreground cursor-pointer">
            Your projects
            {projectsOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          </button>
          <button onClick={() => onAddProject?.()} aria-label="Add project" title="Add project"
            className="p-1 rounded hover:bg-accent hover:text-foreground cursor-pointer">
            <Plus size={14} />
          </button>
        </div>

        {projectsOpen && (projects.length === 0 ? (
          <p className="text-xs text-muted-foreground px-3 py-1">No projects yet</p>
        ) : (
          projects.map((project) => (
            <NavLink key={project._id} to={`/projects/${project._id}/tasks`} className={linkClass}>
              <span className="w-5 h-5 shrink-0 rounded bg-primary/15 text-primary flex items-center justify-center text-[11px] font-semibold">
                {project.name?.charAt(0).toUpperCase()}
              </span>
              <span className="truncate capitalize">{project.name}</span>
            </NavLink>
          ))
        ))}
      </nav>

      {/* Profile dropdown with Settings and Logout */}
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
            <p className="text-sm font-medium truncate capitalize">{user?.name}</p>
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