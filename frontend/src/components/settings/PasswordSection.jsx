import api from '@/api/axios';
import { useState } from 'react';
import toast from 'react-hot-toast';
import Field from './Field';

const empty = { current: "", next: "", confirm: "" };

export default function PasswordSection({ account, onAccountChange }) {
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const setField = (field) => (value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const reset = () => { setForm(empty); setErrors({}); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};
    if (!form.current) newErrors.current = "Current password is required";
    if (form.next.length < 8) newErrors.next = "Password must be at least 8 characters";
    else if (form.next === form.current) newErrors.next = "New password must be different";
    if (!form.confirm) newErrors.confirm = "Please confirm your new password";
    else if (form.confirm !== form.next) newErrors.confirm = "Passwords do not match";
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    try {
      setSaving(true);
      const res = await api.put("/auth/change-password", { currentPassword: form.current, newPassword: form.next });
      toast.success(res.data.message);
      onAccountChange({ passwordChangedAt: res.data.passwordChangedAt });
      reset();
    } catch (error) {
      console.log("Error changing password", error);
      toast.error(error.response?.data?.message || "Failed to update password");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="bg-card rounded-lg p-5 border shadow-sm">
      {account?.passwordChangedAt && (
        <p className="bg-muted rounded-md px-3 py-2 text-xs mb-4">
          Last changed: {new Date(account.passwordChangedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
        </p>
      )}
      <Field label="Current password" type="password" value={form.current} onChange={setField("current")} error={errors.current} autoComplete="current-password" />
      <Field label="New password" type="password" value={form.next} onChange={setField("next")} error={errors.next} placeholder="Min 8 characters" autoComplete="new-password" />
      <Field label="Confirm new password" type="password" value={form.confirm} onChange={setField("confirm")} error={errors.confirm} autoComplete="new-password" />
      <div className="flex justify-end gap-2">
        <button type="button" onClick={reset} className="border rounded-md px-4 h-9 text-sm font-medium hover:bg-accent cursor-pointer">Cancel</button>
        <button type="submit" disabled={saving} className="bg-primary text-primary-foreground px-4 h-9 rounded-md text-sm font-medium cursor-pointer disabled:opacity-50">
          {saving ? "Saving..." : "Update password"}
        </button>
      </div>
    </form>
  );
}
