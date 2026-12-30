import { useRef, useState } from 'react'
import api from '@/api/axios'
import toast from 'react-hot-toast'
import { useAuth } from '@/context/AuthContext';
import { confirmAction } from '@/utils/alert';

export default function ProfilePictureSection() {

  const { user, updateUser } = useAuth();
  const fileInputRef = useRef(null);

  const [uploading, setUploading] = useState(false);

  const handleUploadClick = () => {
    fileInputRef.current.click();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    e.target.value = ""; // so onChange also runs when the same file is picked again
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/gif"].includes(file.type)) return toast.error("Only JPG, PNG or GIF allowed");
    if (file.size > 2 * 1024 * 1024) return toast.error("Photo must be smaller than 2MB");

    const formData = new FormData();
    formData.append("avatar", file);

    try {
      setUploading(true);
      const res = await api.put("/auth/avatar", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      updateUser(res.data);
      toast.success("Profile picture updated!");
    } catch (error) {
      console.log("Error uploading avatar", error);
      toast.error("Failed to upload photo");
    } finally {
      setUploading(false);
    }
  };

  const handleRemovePhoto = async () => {

    const confirmed = await confirmAction("Are you sure you want to remove your profile photo?");
    if(!confirmed) return;

    try {
      const res = await api.delete("/auth/avatar");
      updateUser(res.data);
      toast.success("Profile photo removed!");
    } catch (error) {
      console.log("Error removing avatar", error);
      toast.error("Failed to remove photo");
    }
  }

  return (
    <div className='bg-card rounded-md p-4 border mb-5'>
      <h2 className='font-bold mb-3'>Profile picture</h2>
      <div className='flex items-center gap-4'>

        <div className='w-14 h-14 rounded-full bg-primary/20 flex items-center justify-center font-bold text-lg overflow-hidden'>
          {user?.avatar ? (
            <img src={user.avatar} alt="avatar" className='w-full h-full object-cover' />
          ) : (
            user?.name?.charAt(0).toUpperCase()
          )}
        </div>

        <input
          type="file"
          accept="image/jpeg,image/png,image/gif"
          ref={fileInputRef}
          onChange={handleFileChange}
          className='hidden'
        />

        <button
          onClick={handleUploadClick}
          disabled={uploading}
          className='border rounded-md px-3 py-1.5 text-sm cursor-pointer hover:bg-accent'
        >
          {uploading ? "Uploading..." : "Upload new photo"}
        </button>

        {user?.avatar && <button onClick={handleRemovePhoto} className=' border border-red-500 rounded-md px-3 py-1.5 text-sm cursor-pointer text-red-500 hover:bg-red-500/10'>Remove photo</button>}
      </div>
      <p className='text-xs text-muted-foreground mt-3'>JPG, PNG or GIF · Max 2MB</p>
    </div>
  )
}