import api from '@/api/axios';
import { useAuth } from '@/context/AuthContext';
import { Eye, EyeOff } from 'lucide-react';
import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom';

export default function RegisterPage() {
  const [name, setName] = useState();
  const [email, setEmail] = useState();
  const [password, setPassword] = useState();
  const [showPassword, setShowPassword] = useState(false);
  const [confirmShowPassword, setConfirmShowPassword] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState();
  const [error, setError] = useState();
  const [loading, setLoading] = useState();

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log("Submit clicked", email, password);
    if(password !== confirmPassword){
       setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    setError("");
    try {
        const res = await api.post("/auth/register", { name, email, password, confirmPassword });
        login(res.data.user, res.data.token);
        navigate("/dashboard");
    } catch (err) {
        console.log("Error:", err); 
        setError("Invalid email or password");
    } finally {
        setLoading(false);
    }
    };

  return (
    <>
            <div className="min-h-screen flex items-center justify-center bg-gray-100">
                <div className="bg-white p-8 rounded-l-lg shadow-md w-full max-w-md">
                    <h1 className="text-2xl font-bold mb-6 text-center">Register to TaskFlow</h1>
                    {error && <p className="text-red-500 mb-4 text-sm">{error}</p>}
                    <form onSubmit={handleSubmit} className="space-y-4">
                      <input 
                            type="text" 
                            placeholder="Enter your name" 
                            value={name} 
                            onChange={(e) => setName(e.target.value)} 
                            className="w-full border p-2 rounded" 
                            autoComplete="off"
                            required 
                        />
                        <input 
                            type="email" 
                            placeholder="Email" 
                            value={email} 
                            onChange={(e) => setEmail(e.target.value)} 
                            className="w-full border p-2 rounded" 
                            autoComplete="off"
                            required 
                        />
                        <div className="relative">
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        placeholder="Password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)} 
                                        className="w-full border p-2 rounded bg-background text-foreground placeholder:text-muted-foreground pr-10"
                                        autoComplete="off"
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                                    >
                                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                        {/* <input 
                            type="password" 
                            placeholder="Password" 
                            value={password} 
                            onChange={(e) => setPassword(e.target.value)} 
                            className="w-full border p-2 rounded" 
                            autoComplete="off"
                            required 
                        /> */}
                        <div className="relative">
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        placeholder="Confirm your password" 
                                        value={confirmPassword} 
                                        onChange={(e) => setConfirmPassword(e.target.value)} 
                                        className="w-full border p-2 rounded bg-background text-foreground placeholder:text-muted-foreground pr-10"
                                        autoComplete="off"
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setConfirmShowPassword(!confirmShowPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                                    >
                                        {confirmShowPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                        <button 
                            type="submit"
                            disabled={loading}
                            className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700">
                            {loading ? "Creating account..." : "Create Account"}
                        </button>
                    </form>
                    <p className="mt-4 text-center text-sm">
                        Already have an account?{" "}
                        <Link to="/login" className="text-blue-600 hover:underline">
                            Create Account
                        </Link>
                    </p>
                </div>
            </div>
        </>
  )
}
