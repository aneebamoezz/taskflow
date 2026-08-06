import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';

export default function Layout() {
  const [headerConfig, setHeaderConfig] = useState({
    title: '',
    actionButton: null,
    viewToggle: null,
    onProjectCreated: null,
    setIsOpenModal: null,
  });

  return (
    <div className='flex h-screen'>
      {/* left */}
      <div>
        <Sidebar />
      </div>
      {/* right + header + content */}
      <div className='flex flex-1 flex-col'>
        <Header {...headerConfig} />
        <main className='flex-1 p-6 overflow-auto'>
          <Outlet context={{ setHeaderConfig }} />
        </main>
      </div>
    </div>
  )
}