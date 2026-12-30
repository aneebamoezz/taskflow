import api from '@/api/axios';
import { useAuth } from '@/context/AuthContext';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import Field from './Field';

export default function DeleteAccountSection() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showModal, setShowModal] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);

  const isOwner = user?.role === "owner";
  const closeModal = () => { setShowModal(false); setPassword(""); setError(""); };

  const handleDelete = async (e) => {
    e.preventDefault();
    if (!password) return setError("Password is required");
    try {
      setDeleting(true);
      await api.delete("/auth/delete-account", { data: { password } });
      toast.success("Account deleted");
      logout();
      navigate("/login");
    } catch (err) {
      console.log("Error deleting account", err);
      setError(err.response?.data?.message || "Failed to delete account");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="bg-card rounded-lg p-5 border border-red-200 shadow-sm flex justify-between items-center gap-4">
      <div>
        <p className="text-sm font-medium">Delete account</p>
        <p className="text-xs text-muted-foreground">
          {isOwner ? "The owner account cannot be deleted." : "Permanently delete your account. Your projects and tasks will stay."}
        </p>
      </div>
      <button type="button" disabled={isOwner} onClick={() => setShowModal(true)} className="shrink-0 border border-red-500 text-red-500 rounded-md px-3 h-9 text-sm font-medium cursor-pointer hover:bg-red-500/10 disabled:opacity-50 disabled:cursor-not-allowed">
        Delete account
      </button>

      {showModal && (
        <div onClick={closeModal} className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <form onSubmit={handleDelete} noValidate onClick={(e) => e.stopPropagation()} className="bg-card rounded-xl p-6 w-full max-w-md">
            <h2 className="font-bold text-lg mb-2">Delete account</h2>
            <p className="bg-red-50 border border-red-200 rounded-md p-3 text-sm text-red-700 mb-4">This action cannot be undone.</p>
            <Field label="Enter your password to confirm" type="password" value={password} onChange={(value) => { setPassword(value); setError(""); }} error={error} autoComplete="current-password" />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={closeModal} className="border rounded-md px-4 h-9 text-sm font-medium cursor-pointer hover:bg-accent">Cancel</button>
              <button type="submit" disabled={deleting} className="bg-red-500 text-white px-4 h-9 rounded-md text-sm font-medium cursor-pointer hover:bg-red-600 disabled:opacity-50">
                {deleting ? "Deleting..." : "Delete account"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
