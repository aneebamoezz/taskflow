import React from 'react';
import Sidebar from './Sidebar';
import Header from './Header';

export default function Layout({ children, onProjectCreated, setIsOpenModal, title, actionButton, viewToggle  }) {
  return (
    <div className='flex h-screen'>
        {/* left */}
        <div>
            <Sidebar />
        </div>
        {/* right + header + content*/}
        <div className='flex flex-1 flex-col'>
            <Header onProjectCreated={onProjectCreated} setIsOpenModal={setIsOpenModal} title={title} actionButton={actionButton} viewToggle={viewToggle} />
            <main className='flex-1 p-6 overflow-auto'>
                {children}
            </main>
        </div>
    </div>
  )
}
