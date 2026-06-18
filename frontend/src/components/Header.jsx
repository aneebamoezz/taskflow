import { useTheme } from '../context/ThemeContext'
import React from 'react'

export default function Header({ onProjectCreated, setIsOpenModal, title }) {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className='flex justify-between items-center p-4 border-b'>
      <h1 className='text-2xl font-bold'>{title}</h1>
      <div className='items-center flex gap-2'>
        <button
          onClick={toggleTheme}
          aria-label="Toggle theme"
          className={`relative w-14 h-7 rounded-full border-none cursor-pointer transition-colors duration-300 ${
            theme === "dark" ? "bg-[#1E3A5F]" : "bg-amber-200"
          }`}
        >
          <span
            className={`absolute top-[3px] w-[22px] h-[22px] rounded-full bg-white flex items-center justify-center text-[13px] ${
              theme === "dark" ? "left-[31px]" : "left-[3px]"
            }`}
            style={{ transition: "left 0.3s cubic-bezier(0.34,1.56,0.64,1)" }}
          >
            {theme === "dark" ? "🌙" : "☀️"}
          </span>
        </button>
        <button onClick={() => setIsOpenModal(true)} className='bg-primary text-primary-foreground px-4 py-2 rounded-md cursor-po'>
          + New Project
        </button>
      </div>
    </div>
  )
}