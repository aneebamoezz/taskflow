import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import NewProjectModal from './NewProjectModal';

export default function Layout() {
  const [headerConfig, setHeaderConfig] = useState({
    title: '',
    actionButton: null,
    viewToggle: null,
    onProjectCreated: null,
    setIsOpenModal: null,
  });

  const [showNewProject, setShowNewProject] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0)

  // Saved in localStorage so the sidebar stays closed after a page refresh
  const [sidebarOpen, setSidebarOpen] = useState(localStorage.getItem("sidebarOpen") !== "false");
  const changeSidebar = (open) => {
    setSidebarOpen(open);
    localStorage.setItem("sidebarOpen", open);
  };

  // When the key changes, Sidebar fetches the projects again
  const refreshProjects = () => setRefreshKey((key) => key + 1);

  return (
    <div className='flex h-screen'>
      {/* left */}
      <div className={sidebarOpen ? '' : 'hidden'}>
        <Sidebar onClose={() => changeSidebar(false)} refreshKey={refreshKey} onAddProject={() => setShowNewProject(true)} />
      </div>
      {/* right + header + content */}
      <div className='flex flex-1 flex-col'>
        <Header {...headerConfig} onOpenSidebar={sidebarOpen ? null : () => changeSidebar(true)} />
        <main className='flex-1 p-6 overflow-auto'>
          <Outlet context={{ setHeaderConfig, refreshProjects }} />
        </main>
      </div>
      <NewProjectModal
        isOpen={showNewProject}
        onClose={() => setShowNewProject(false)}
        onProjectCreated={() => {
          refreshProjects();
          headerConfig.onProjectCreated?.();
        }}
        project={null}
      />
    </div>
  )
}