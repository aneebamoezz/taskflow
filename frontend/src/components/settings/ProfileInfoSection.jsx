import api from '@/api/axios';
import { useAuth } from '@/context/AuthContext';
import { useState } from 'react';
import toast from 'react-hot-toast';
import Field from './Field';

export default function ProfileInfoSection() {
  const { user, updateUser } = useAuth();
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const hasChanges = name.trim() !== user?.name || email.trim() !== user?.email;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};
    if (!name.trim()) newErrors.name = "Name is required";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) newErrors.email = "Enter a valid email";
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    try {
      setSaving(true);
      const res = await api.put("/auth/change-profile", { name: name.trim(), email: email.trim() });
      updateUser(res.data);
      toast.success("Profile updated!");
    } catch (error) {
      console.log("Error updating profile", error);
      toast.error(error.response?.data?.message || "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="bg-card rounded-lg p-5 border shadow-sm">
      <h2 className="font-semibold mb-4">Personal information</h2>
      <Field label="Full name" value={name} onChange={setName} error={errors.name} autoComplete="name" />
      <Field label="Email address" type="email" value={email} onChange={setEmail} error={errors.email} autoComplete="email" />
      <Field label="Role" value={user?.role ? user.role[0].toUpperCase() + user.role.slice(1) : ""} onChange={() => {}} required={false} disabled />
      <div className="flex justify-end">
        <button type="submit" disabled={saving || !hasChanges} className="bg-primary text-primary-foreground px-4 h-9 rounded-md text-sm font-medium cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed">
          {saving ? "Saving..." : "Save changes"}
        </button>
      </div>
    </form>
  );
}
