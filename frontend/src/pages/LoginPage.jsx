import { useAuth } from "@/context/AuthContext";
import { use, useState } from "react"
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios";
import { Eye, EyeIcon, EyeOff } from "lucide-react";

const LoginPage = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false)
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        console.log("Submit clicked", email, password); // yeh add karo
        setLoading(true);
        setError("");
        try {
            const res = await api.post("/auth/login", { email, password });
            login(res.data.user, res.data.token);
            navigate("/dashboard");
        } catch (err) {
            console.log("Error:", err); // yeh bhi add karo
            setError("Invalid email or password");
        } finally {
            setLoading(false);
        }
    };
    return (
        <>
            <div className="grid grid-cols-2 min-h-screen">
                {/* Left Panel */}
                <div className="bg-[#1a1a3e] p-10 flex flex-col justify-center">
                    <h1 className="text-white font-bold text-3xl mb-4">
                        Task<span className="text-purple-400">Flow</span>
                    </h1>
                    <p className="text-purple-300 mb-8">Project management for teams that ship</p>
                    <ul className="space-y-4">
                        <li className="flex items-start gap-3 text-white">
                            <span className="text-purple-400 mt-1">●</span>
                            Manage projects and tasks in one place
                        </li>
                        <li className="flex items-start gap-3 text-white">
                            <span className="text-purple-400 mt-1">●</span>
                            Assign tasks to team members instantly
                        </li>
                        <li className="flex items-start gap-3 text-white">
                            <span className="text-purple-400 mt-1">●</span>
                            Track progress with visual dashboards
                        </li>
                        <li className="flex items-start gap-3 text-white">
                            <span className="text-purple-400 mt-1">●</span>
                            Role-based access — admin and member
                        </li>
                        {/* <li className="flex items-start gap-3 text-white">
                            <span className="text-purple-400 mt-1">●</span>
                            Built for Pakistani freelance agencies
                        </li> */}
                    </ul>
                </div>

                {/* Right Panel — form yahan aayega */}
                <div className="bg-background flex items-center justify-center p-10">

                    <div className="bg-card text-card-foreground p-8 rounded-xl shadow-lg w-full max-w-md">
                            <h1 className="text-2xl font-bold mb-6 text-center">Login to TaskFlow</h1>
                            {error && <p className="text-red-500 mb-4 text-sm">{error}</p>}
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <input
                                    type="email"
                                    placeholder="Email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full border p-2 rounded bg-background text-foreground placeholder:text-muted-foreground"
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
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700">
                                    {loading ? "Logging in ..." : "Login"}
                                </button>
                            </form>
                            <p className="mt-4 text-center text-sm">
                                Don't have an account?{" "}
                                <Link to="/register" className="text-blue-600 hover:underline">
                                    Create Account
                                </Link>
                            </p>
                        </div>
                </div>
            </div>
        </>
    )
}

export default LoginPage;