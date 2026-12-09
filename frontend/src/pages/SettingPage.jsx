import api from '@/api/axios';
import ProfilePictureSection from '@/components/settings/ProfilePictureSection'
import { useAuth } from '@/context/AuthContext';
import { Eye, EyeOff } from 'lucide-react';
import React, { useEffect, useState } from 'react'
import toast from 'react-hot-toast';
import { useNavigate, useOutletContext } from 'react-router-dom';

export default function SettingPage() {
  const { setHeaderConfig } = useOutletContext();

  useEffect(() => {
    setHeaderConfig({ title: "Settings", actionButton: null, viewToggle: null });
  }, []);


  const [activeTab, setActiveTab] = useState("profile");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirm, setShowPasswordConfirm] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);


  const navigate = useNavigate(); 
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleting, setDeleting] = useState(false);

  const { user, updateUser, logout } = useAuth();

  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");

  const handelChangePassword = async () => {
    if (newPassword !== confirmPassword) {
      toast.error("New password and confirm password do not match");
      return;
    } try {
      const res = await api.put("/auth/change-password", {
        currentPassword,
        newPassword
      });
      toast.success(res.data.message);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      console.log("Error changing password", error);
      toast.error(error.response?.data?.message || "Failed to update password");
    }
  }

  const handleCancelPassword = () => {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setShowPassword(false);
    setShowPasswordConfirm(false);
  };

  const handleUpdateProfile = async () => {
    try {
      setSavingProfile(true);
      const res = await api.put("/auth/change-profile", {name, email});
      updateUser(res.data);
    } catch (error) {
      console.log("Error updating profile", error);
      toast.error("Failed to update profile");
    } finally {
      setSavingProfile(false);
    }
  }

  const handleDeleteAccount = async () => {
    if(!deletePassword){
      toast.error("Please enter your password");
      return;
    }

    try {
      setDeleting(true);
      await api.delete("/auth/delete-account", {data: {password: deletePassword} });
      toast.success("Account deleted");
      logout();
      navigate("/login");
    } catch(error){
      console.log("Error deleting account", error);
      toast.error(error.response?.data?.message || "Failed to delete account");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <div className='grid grid-cols-[200px_1fr] gap-8 p-4'>

        {/* LEFT NAV */}
        <div className='flex flex-col gap-1'>
          <p className='text-xs text-muted-foreground font-semibold px-2 mb-1'>ACCOUNT</p>
          <button onClick={() => setActiveTab("profile")} className={`text-left px-3 py-2 rounded-md text-sm ${activeTab === "profile" ? "bg-primary/10 font-medium" : "hover:bg-muted"}`}>Profile</button>
          <button onClick={() => setActiveTab("password")} className={`text-left px-3 py-2 rounded-md text-sm ${activeTab === "password" ? "bg-primary/10 font-medium" : "hover:bg-muted"}`}>Password</button>
          <button onClick={() => setActiveTab("notifications")} className={`text-left px-3 py-2 rounded-md text-sm ${activeTab === "notifications" ? "bg-primary/10 font-medium" : "hover:bg-muted"}`}>Notifications</button>

          <p className='text-xs text-muted-foreground font-semibold px-2 mt-4 mb-1'>WORKSPACE</p>
          <button onClick={() => setActiveTab("general")} className={`text-left px-3 py-2 rounded-md text-sm ${activeTab === "general" ? "bg-primary/10 font-medium" : "hover:bg-muted"}`}>General</button>
          <button onClick={() => setActiveTab("members")} className={`text-left px-3 py-2 rounded-md text-sm ${activeTab === "members" ? "bg-primary/10 font-medium" : "hover:bg-muted"}`}>Members</button>
          {/* <button onClick={() => setActiveTab("billing")} className={`text-left px-3 py-2 rounded-md text-sm ${activeTab === "billing" ? "bg-primary/10 font-medium" : "hover:bg-muted"}`}>Billing</button> */}

          <p className='text-xs text-muted-foreground font-semibold px-2 mt-4 mb-1'>DANGER</p>
          <button onClick={() => setActiveTab("delete")} className={`text-left px-3 py-2 rounded-md text-sm ${activeTab === "delete" ? "bg-primary/10 font-medium" : "hover:bg-muted"}`}>Delete account</button>
        </div>

        {/* RIGHT CONTENT */}
        <div className='max-w-xl'>

          {/* Profile Picture */}
          {activeTab === "profile" &&
            <>
              {/* Header */}
              <div className='mb-5'>
                <h1 className='font-bold text-xl'>Profile settings</h1>
                <p className='text-sm text-muted-foreground'>Update your personal information and avatar</p>
              </div>
              <ProfilePictureSection />

            </>}

          {activeTab === "password" && (
            <>
              <div className='mb-5'>
                <h1 className='font-bold text-xl'>Change password</h1>
                <p className='text-sm text-muted-foreground'>Update your account password</p>
              </div>

              <div className='bg-card rounded-md p-4 border'>
                <div className='bg-muted rounded-md px-3 py-2 text-xs mb-4'>
                  Last changed: 3 months ago
                </div>

                <label className='text-xs text-muted-foreground'>Current password</label>
                <input type='password' value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className='w-full border rounded-md px-3 py-2 text-sm mb-3 mt-1' />

                <label className='text-xs text-muted-foreground'>New password</label>
                <div className='relative mt-1'>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder='Min 8 characters'
                    className='w-full border rounded-md px-3 py-2 pr-10 text-sm'
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>

                <label className='text-xs text-muted-foreground'>Confirm new password</label>
                <div className='relative mt-1'>
                  <input type={showPasswordConfirm ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className='w-full border rounded-md px-3 py-2 pr-10 text-sm'
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasswordConfirm(!showPasswordConfirm)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    {showPasswordConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>

                <div className='flex justify-end gap-2 mt-6'>
                  <button onClick={handleCancelPassword} className='border rounded-md px-4 py-2 text-sm cursor-pointer'>Cancel</button>
                  <button onClick={handelChangePassword} className=' cursor-pointer bg-primary text-primary-foreground px-4 py-2 rounded-md text-sm'>Update password</button>
                </div>
              </div>
            </>
          )}

          {/* Personal Information */}
          {activeTab === "general" &&
            <>
              <div className='bg-card rounded-md p-4 border mb-5'>
                <h2 className='font-bold mb-3'>Personal information</h2>

                <label className='text-xs text-muted-foreground'>Full name</label>
                <input
                  type='text'
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  defaultValue='Aneeba Moezz'
                  className='w-full border rounded-md px-3 py-2 text-sm mb-3 mt-1'
                />

                <label className='text-xs text-muted-foreground'>Email address</label>
                <input
                  type='email'
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  defaultValue='aneeba@gmail.com'
                  className='w-full border rounded-md px-3 py-2 text-sm mb-3 mt-1'
                />

                <label className='text-xs text-muted-foreground'>Role</label>
                <input
                  type='text'
                  defaultValue='Admin'
                  disabled
                  className='w-full border rounded-md px-3 py-2 text-sm mb-4 mt-1 bg-muted'
                />

                <div className='flex justify-end'>
                  <button 
                    onClick={handleUpdateProfile}
                    disabled={savingProfile}
                    className='bg-primary text-primary-foreground px-4 py-2 rounded-md text-sm cursor-pointer hover:opacity-90 transition-opacity disabled:opacity-60 disabled:cursor-not-allowed'
                  >
                    {savingProfile ? "Saving..." : "Save changes"}
                  </button>
                </div>
              </div>
            </>
          }

          {/* Members */}
          {activeTab === "members" && (
            <>
              <div className='mb-5'>
                <h1 className='font-bold text-xl'>Workspace members</h1>
                <p className='text-sm text-muted-foreground'>Manage who has access to this workspace</p>
              </div>

              <div className='bg-card rounded-md p-4 border'>
                <p className='text-sm text-muted-foreground'>Member list yahan aayegi — Team page se reuse karenge.</p>
              </div>
            </>
          )}

          {/* Billing */}
          {activeTab === "billing" && (
            <>
              <div className='mb-5'>
                <h1 className='font-bold text-xl'>Billing</h1>
                <p className='text-sm text-muted-foreground'>Manage your subscription and payment details</p>
              </div>

              <div className='bg-card rounded-md p-4 border'>
                <p className='text-sm font-medium'>Current plan: Free</p>
                <p className='text-xs text-muted-foreground mb-3'>Upgrade to unlock more features</p>
                <button className='bg-primary text-primary-foreground px-4 py-2 rounded-md text-sm'>
                  Upgrade plan
                </button>
              </div>
            </>
          )}


          {/* Notification Preferences */}
          {activeTab === "notifications" &&
            <>
              <div className='bg-card rounded-md p-4 border mb-5'>
                <h2 className='font-bold mb-3'>Notification preferences</h2>

                <div className='flex justify-between items-center py-3 border-b'>
                  <div>
                    <p className='text-sm font-medium'>Task assigned to me</p>
                    <p className='text-xs text-muted-foreground'>Get notified when a task is assigned to you</p>
                  </div>
                  <input type='checkbox' defaultChecked className='w-10 h-5' />
                </div>

                <div className='flex justify-between items-center py-3 border-b'>
                  <div>
                    <p className='text-sm font-medium'>Task due date reminder</p>
                    <p className='text-xs text-muted-foreground'>Receive reminder 24 hours before due date</p>
                  </div>
                  <input type='checkbox' defaultChecked className='w-10 h-5' />
                </div>

                <div className='flex justify-between items-center py-3 border-b'>
                  <div>
                    <p className='text-sm font-medium'>Project updates</p>
                    <p className='text-xs text-muted-foreground'>Notify when project status changes</p>
                  </div>
                  <input type='checkbox' className='w-10 h-5' />
                </div>

                <div className='flex justify-between items-center py-3'>
                  <div>
                    <p className='text-sm font-medium'>New team member joined</p>
                    <p className='text-xs text-muted-foreground'>Alert when someone joins your workspace</p>
                  </div>
                  <input type='checkbox' defaultChecked className='w-10 h-5' />
                </div>
              </div>
            </>
          }


          {/* Danger Zone */}
          {activeTab === "delete" &&
            <>
              <div className='bg-card rounded-md p-4 border border-red-200'>
                <h2 className='font-bold text-red-500 mb-3'>Danger zone</h2>
                <div className='flex justify-between items-center'>
                  <div>
                    <p className='text-sm font-medium'>Delete account</p>
                    <p className='text-xs text-muted-foreground'>Permanently delete your account and all data</p>
                  </div>
                  <button 
                    onClick={() => setShowDeleteModal(true)}
                    className='border border-red-500 text-red-500 rounded-md px-3 py-2 text-sm cursor-pointer hover:bg-red-50 transition-colors'
                  >
                    Delete account
                  </button>
                </div>
              </div>
            </>
          }
        </div>
      </div>

      {showDeleteModal && (
  <div onClick={() => setShowDeleteModal(false)} className='fixed inset-0 bg-black/50 z-50 flex items-center justify-center'>
    <div onClick={(e) => e.stopPropagation()} className='bg-card rounded-xl p-6 w-full max-w-md'>
      <h2 className='font-bold text-lg mb-2'>Delete account</h2>
      <div className='bg-red-50 border border-red-200 rounded-md p-3 text-sm text-red-700 mb-4'>
        ⚠️ This action cannot be undone. All your data will be permanently removed.
      </div>

      <label className='text-xs text-muted-foreground'>Enter your password to confirm</label>
      <input
        type='password'
        value={deletePassword}
        onChange={(e) => setDeletePassword(e.target.value)}
        className='w-full border rounded-md px-3 py-2 text-sm mt-1 mb-4'
      />

      <div className='flex justify-end gap-2'>
        <button 
          onClick={() => { setShowDeleteModal(false); setDeletePassword(""); }}
          className='border rounded-md px-4 py-2 text-sm cursor-pointer hover:bg-accent transition-colors'
        >
          Cancel
        </button>
        <button 
          onClick={handleDeleteAccount}
          disabled={deleting}
          className='bg-red-500 text-white px-4 py-2 rounded-md text-sm cursor-pointer hover:bg-red-600 transition-colors disabled:opacity-60'
        >
          {deleting ? "Deleting..." : "Delete account"}
        </button>
      </div>
    </div>
  </div>
)}
    </>
  )
}