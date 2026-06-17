import { useAuth } from '@/context/AuthContext'
import { confirmAction } from '@/utils/alert';
import React from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'

export default function Sidebar() {
  const { logout } = useAuth();
  const navigate = useNavigate();


  const handleLogout = async () => {
    const confirmed = await confirmAction("Are you sure you want to logout?");
    if(!confirmed){
      logout();
      navigate("/login");
    }
  }
  return (
    <div className='w-64 h-screen bg-sidebar text-sidebar-foreground flex flex-col p-4'>
        {/* Logo */}
        <h1 className='text-xl font-bold mb-8'>TaskFlow</h1>

        <nav className='flex flex-col gap-2'>
            <NavLink to="/dashboard" className={({isActive}) => 
              isActive ? "bg-primary text-primary-foreground px-3 py-2 rounded-md" : "px-3 py-2 rounded-md hover:bg-accent"
            } >
              Dashboard
            </NavLink>
            <NavLink to="/projects" className={({isActive}) => 
              isActive ? "bg-primary text-primary-foreground px-3 py-2 rounded-md" : "px-3 py-2 rounded-md hover:bg-accent"
            } >
              Projects
            </NavLink>
            <NavLink to="/tasks" className={({isActive}) => 
              isActive ? "bg-primary text-primary-foreground px-3 py-2 rounded-md" : "px-3 py-2 rounded-md hover:bg-accent"
            } >
              My Tasks
            </NavLink>
            <NavLink to="/team" className={({isActive}) => 
              isActive ? "bg-primary text-primary-foreground px-3 py-2 rounded-md" : "px-3 py-2 rounded-md hover:bg-accent"
            } >
              Team
            </NavLink>
            <NavLink to="/settings" className={({isActive}) => 
              isActive ? "bg-primary text-primary-foreground px-3 py-2 rounded-md" : "px-3 py-2 rounded-md hover:bg-accent"
            } >
              Settings
            </NavLink>
        </nav>
        <button 
  onClick={handleLogout}
  className="mt-auto text-left px-3 py-2 rounded-md hover:bg-accent text-muted-foreground"
>
  Logout
</button>
    </div>
  )
}
