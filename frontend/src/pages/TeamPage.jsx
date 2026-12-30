import api from '@/api/axios';
import { useOutletContext } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { confirmAction } from '@/utils/alert';
import React, { useEffect, useState } from 'react'
import toast from 'react-hot-toast';
import NewProjectModal from '@/components/NewProjectModal';
import AddMemberModal from '@/components/AddMemberModal';

export default function TeamPage() {
    const { setHeaderConfig, refreshProjects } = useOutletContext();

    const [isOpenModal, setIsOpenModal] = useState(false);
    const [showAddMember, setShowAddMember] = useState(false);
    const { user: currentUser } = useAuth();
    const canAddMember = ["owner", "admin"].includes(currentUser?.role);

    const fetchProjects = async () => {
        const projectData = await api.get("/projects");
        setProjects(projectData.data);
    };

    useEffect(() => {
        setHeaderConfig({
            title: "Team",
            onProjectCreated: fetchProjects,
            setIsOpenModal,
            viewToggle: null,
            // Sirf admin/owner naya member bana sakte hain
            actionButton: canAddMember ? (
                <button onClick={() => setShowAddMember(true)} className="bg-primary text-primary-foreground rounded-md cursor-pointer px-3 py-1.5 text-sm m-2">
                    + Add member
                </button>
            ) : null,
        });
    }, [canAddMember]);


    const [users, setUsers] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [projects, setProjects] = useState([]);
    const [selectedMember, setSelectedMember] = useState(null);

    useEffect(() => {
        const fetchData = async () => {
            const res = await api.get("/auth/users");
            setUsers(res.data);
            const taskData = await api.get("/tasks");
            setTasks(taskData.data);
            const projectData = await api.get("/projects");
            setProjects(projectData.data);
        }
        fetchData();
    }, [])

    const totalMembers = users.length;
    const totakTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.status === "done").length;
    const avgCompletion = totakTasks > 0 ? Math.round((completedTasks / totakTasks) * 100) : 0;

    const userProjectCount = (userId) => 
    projects.filter(p => 
        p.members.some(m => m._id === userId || m === userId)
    ).length;

    const userTaskCount = (userId) => 
        tasks.filter(t => t.assignedTo === userId || t.assignedTo?._id === userId).length;

    const userDoneCount = (userId) =>
        tasks.filter(t => (t.assignedTo === userId || t.assignedTo?._id === userId) && t.status === "done").length;

    const memberTask = selectedMember ? 
        tasks.filter(t => t.assignedTo === selectedMember._id || t.assignedTo?._id === selectedMember._id) : [];  

        const adminCount = users.filter(m => m.role === "admin").length;
        const memberCount  = users.filter(m => m.role === "member").length;

    const handleRemoveUser = async (e, id) => {

    const confirmed = await confirmAction("Are you sure you want to delete this user?");
        if (!confirmed) return;

        try {
        await api.delete(`/auth/users/${id}`);
        setUsers((prev) => prev.filter((p) => p._id !== id));
        toast.success("User deleted successfully!")
        } catch (error) {
        console.log("Error in handleRemoveUser", error);
        toast.error(error.response?.data?.message || "Failed to delete User")
        }
    }

  return (
    <>
        <div className='grid grid-cols-3 gap-4 mb-6'>
            <div className='border rounded-md p-4 bg-card'>
                <p className='text-xs text-muted-foreground'>Total Members</p>
                <p className='text-2xl font-bold'>{totalMembers}</p>
            <div className="text-sm text-gray-500 mt-1">
            {adminCount} admin · {memberCount} members
            </div>
            </div>
            <div className='border rounded-md p-4 bg-card'>
                <p className='text-xs text-muted-foreground'>Tasks assigned</p>
                <p className='text-2xl font-bold'>{totakTasks}</p>
                <p className='text-xs text-muted-foreground mt-1'>across all members</p>
            </div>
            <div className='border rounded-md p-4 bg-card'>
                <p className='text-xs text-muted-foreground'>Avg completion</p>
                <p className='text-2xl font-bold'>{avgCompletion}%</p>
                <p className='text-xs text-muted-foreground mt-1'>this month</p>
            </div>
        </div>
        <div className='mb-4'>
            <h2 className='font-bold'>Active Members</h2>
        </div>
        <div className='grid grid-cols-3 gap-4'>
        {users.map((user) => (
        <div key={user._id} className='border rounded-md p-4 bg-card text-center'>
            {/* avatar */}
            <div className='w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center text-lg font-bold mx-auto mb-2'>
            {user.name?.charAt(0).toUpperCase()}
            </div>
            <p className='font-semibold capitalize'>{user.name}</p>
            <span className={`text-xs px-2 py-0.5 rounded-full ${
                user.role === 'admin' 
                    ? 'bg-purple-100 text-purple-700' 
                    : 'bg-green-100 text-green-700'
                }`}>
                {user.role}
            </span>
            
            {/* Stats row — yahan */}
            <div className='flex justify-around my-3'>
            <div>
                <p className='font-bold'>{userProjectCount(user._id)}</p>
                <p className='text-xs text-muted-foreground'>projects</p>
            </div>
            <div>
                <p className='font-bold'>{userTaskCount(user._id)}</p>
                <p className='text-xs text-muted-foreground'>tasks</p>
            </div>
            <div>
                <p className='font-bold'>
                {userTaskCount(user._id) > 0 
                    ? Math.round((userDoneCount(user._id) / userTaskCount(user._id)) * 100) 
                    : 0}%
                </p>
                <p className='text-xs text-muted-foreground'>done</p>
            </div>
            </div>

            {/* Buttons */}
            <div className='flex gap-2 justify-center mt-2'>
            <button onClick={() => setSelectedMember(user)} className='cursor-pointer border rounded px-3 py-1 text-xs'>View tasks</button>
            {(currentUser?.role === "owner" || (currentUser?.role === "admin" && user.role !== "owner")) && currentUser?.id !== user._id && (
                <button onClick={(e) => handleRemoveUser(e, user._id)} className='cursor-pointer border border-red-200 text-red-500 rounded px-3 py-1 text-xs'>
                    Remove
                </button>
            )}
            </div>
        </div>
        ))}
        </div>
        {selectedMember && (
            <div onClick={() => setSelectedMember(null)} className='fixed inset-0 bg-black/50 z-50 flex items-center justify-center'>
                <div onClick={e => e.stopPropagation()} className='bg-card rounded-xl p-6 w-full max-w-lg'>
                    <h2 className='font-bold mb-4'>{selectedMember.name}</h2>
                    {memberTask.length === 0 
                        ? <p className='text-sm text-muted-foreground'>No tasks assigned</p>
                        : memberTask.map(t => (
                            <div key={t._id} className='border rounded-md p-3 mb-2'>
                                <p className='text-sm font-medium'>{t.title}</p>
                                <p className='text-xs text-muted-foreground'>{t.status} · {t.priority}</p>
                            </div>
                        ))
                    }
                    <button onClick={() => setSelectedMember(null)} className='mt-4 border rounded px-3 py-1 text-xs'>Close</button>
                </div>
            </div>
        )}
        <AddMemberModal
            isOpen={showAddMember}
            onClose={() => setShowAddMember(false)}
            onMemberAdded={(newUser) => setUsers((prev) => [...prev, newUser])}
        />
        <NewProjectModal
            isOpen={isOpenModal}
            onClose={() => setIsOpenModal(false)}
            onProjectCreated={() => { fetchProjects(); refreshProjects(); }}
            project={null}
        />
    </>
  )
}
