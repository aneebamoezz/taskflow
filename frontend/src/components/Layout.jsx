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

  // When the key changes, Sidebar fetches the projects again
  const refreshProjects = () => setRefreshKey((key) => key + 1);

  return (
    <div className='flex h-screen'>
      {/* left */}
      <div>
        <Sidebar refreshKey={refreshKey} onAddProject={() => setShowNewProject(true)} />
      </div>
      {/* right + header + content */}
      <div className='flex flex-1 flex-col'>
        <Header {...headerConfig} />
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