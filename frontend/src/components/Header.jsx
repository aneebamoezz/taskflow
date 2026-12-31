import { BellIcon, PanelLeft } from 'lucide-react';
import { useTheme } from '../context/ThemeContext'
import React from 'react'

export default function Header({ setIsOpenModal, title, actionButton, viewToggle, onOpenSidebar }) {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className='flex justify-between items-center px-4 min-h-14 border-b'>
      <div className='flex items-center gap-3'>
        {/* Only shown while the sidebar is closed */}
        {onOpenSidebar && (
          <button onClick={onOpenSidebar} aria-label="Open sidebar" title="Open sidebar"
            className="text-muted-foreground hover:text-foreground p-1 rounded hover:bg-accent cursor-pointer">
            <PanelLeft size={16} />
          </button>
        )}
        <h1 className='text-xl font-medium'>{title}</h1>
      </div>
      <div className='items-center flex gap-2'>

        <div>
          <BellIcon className='cursor-pointer' size={18} />
        </div>

        <button
          onClick={toggleTheme}
          aria-label="Toggle theme"
          className={`relative w-11 h-6 rounded-full border-none cursor-pointer transition-colors duration-300 ${
            theme === "dark" ? "bg-[#1E3A5F]" : "bg-amber-200"
          }`}
        >
          <span
            className={`absolute top-[2px] w-[18px] h-[18px] rounded-full bg-white flex items-center justify-center text-[10px] ${
              theme === "dark" ? "left-[24px]" : "left-[2px]"
            }`}
            style={{ transition: "left 0.3s cubic-bezier(0.34,1.56,0.64,1)" }}
          >
            {theme === "dark" ? "🌙" : "☀️"}
          </span>
        </button>

        {viewToggle}
        {/* Action button passed by the current page */}
        {actionButton}
        
        {/* Show the New Project button only when there is no actionButton */}
        {!actionButton && setIsOpenModal && (
          <button onClick={() => setIsOpenModal(true)} className='bg-primary text-sm m-2 p-2 text-primary-foreground rounded-md cursor-pointer'>
            Add Project
          </button>
        )}
      </div>
    </div>
  )
}