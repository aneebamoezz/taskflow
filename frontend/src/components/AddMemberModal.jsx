import api from '@/api/axios';
import Field from '@/components/settings/Field';
import { useAuth } from '@/context/AuthContext';
import { useState } from 'react';
import toast from 'react-hot-toast';

const empty = { name: "", email: "", password: "", role: "member" };

export default function AddMemberModal({ isOpen, onClose, onMemberAdded }) {
  const { user } = useAuth();
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  if (!isOpen) return null;

  const setField = (field) => (value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleClose = () => { setForm(empty); setErrors({}); onClose(); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = "Name is required";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) newErrors.email = "Enter a valid email";
    if (form.password.length < 8) newErrors.password = "Password must be at least 8 characters";
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    try {
      setSaving(true);
      const res = await api.post("/auth/users", { ...form, name: form.name.trim(), email: form.email.trim() });
      onMemberAdded(res.data);
      toast.success("Member account created!");
      handleClose();
    } catch (error) {
      console.log("Error creating member", error);
      toast.error(error.response?.data?.message || "Failed to create member");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div onClick={handleClose} className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <form onSubmit={handleSubmit} noValidate onClick={(e) => e.stopPropagation()} className="bg-card text-card-foreground rounded-xl shadow-2xl p-6 w-full max-w-md max-h-full overflow-y-auto">
        <h2 className="text-xl font-medium">Add member</h2>
        <p className="text-sm text-muted-foreground mb-5">Share the email and password with them. They can change the password in Settings.</p>

        <Field label="Full name" value={form.name} onChange={setField("name")} error={errors.name} autoComplete="off" />
        <Field label="Email address" type="email" value={form.email} onChange={setField("email")} error={errors.email} autoComplete="off" />
        <Field label="Temporary password" type="password" value={form.password} onChange={setField("password")} error={errors.password} placeholder="Min 8 characters" autoComplete="new-password" />

        {/* Admin sirf member bana sakta hai, is liye role ka option sirf owner ko */}
        {user?.role === "owner" && (
          <label className="block mb-4">
            <span className="block text-sm font-medium mb-1">Role <span className="text-red-500">*</span></span>
            <select value={form.role} onChange={(e) => setField("role")(e.target.value)} className="w-full border rounded-md px-3 h-10 text-sm bg-background text-foreground outline-none focus:ring-2 focus:ring-primary/30">
              <option value="member">Member</option>
              <option value="admin">Admin</option>
            </select>
          </label>
        )}

        <div className="flex justify-end gap-2">
          <button type="button" onClick={handleClose} className="border rounded-md px-4 h-9 text-sm font-medium hover:bg-accent cursor-pointer">Cancel</button>
          <button type="submit" disabled={saving} className="bg-primary text-primary-foreground px-4 h-9 rounded-md text-sm font-medium cursor-pointer disabled:opacity-50">
            {saving ? "Creating..." : "Create account"}
          </button>
        </div>
      </form>
    </div>
  );
}
