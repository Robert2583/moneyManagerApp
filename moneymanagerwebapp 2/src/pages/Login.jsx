import {useContext, useState} from "react";
import {Link, useNavigate} from "react-router-dom";
import {assets} from "../assets/assets.js";
import Input from "../components/Input.jsx";
import {validateEmail} from "../util/validation.js";
import axiosConfig from "../util/axiosConfig.jsx";
import {API_ENDPOINTS} from "../util/apiEndpoints.js";
import {AppContext} from "../context/AppContext.jsx";
import {LoaderCircle} from "lucide-react";
import Header from "../components/Header.jsx";

const Login = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const {setUser} = useContext(AppContext);

    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        //basic validation
        if (!validateEmail(email)) {
            setError("Please enter valid email address");
            setIsLoading(false);
            return;
        }

        if (!password.trim()) {
            setError("Please enter your password");
            setIsLoading(false);
            return;
        }

        setError("");

        //LOGIN API call
        try {
            const response = await axiosConfig.post(API_ENDPOINTS.LOGIN, {
                email,
                password,
            });
            const {token, user} = response.data;
            if (token) {
                localStorage.setItem("token", token);
                localStorage.setItem("role", user.role);
                setUser(user);
                if (user.role === "MANAGER") {
                    navigate("/reports");
                } else {
                    navigate("/dashboard");
                }
            }
        }catch(error) {
            if (error.response && error.response.data.message) {
                setError(error.response.data.message);
            } else {
                console.error('Something went wrong', error);
                setError(error.message);
            }
        } finally {
            setIsLoading(false);
        }

    }

    return (
        <div className="h-screen w-full flex flex-col">
            <Header />
            <div className="flex-grow w-full relative flex items-center justify-center overflow-hidden">
                {/* Background image */}
                <img src={assets.loginimage} alt="Background" className="absolute inset-0 w-full h-full object-cover" />

                {/* Deep purple gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-br from-purple-950/85 via-purple-900/75 to-violet-950/85" />

                {/* Decorative glow orbs */}
                <div className="absolute top-1/4 -left-16 w-80 h-80 bg-purple-500/20 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute bottom-1/4 -right-16 w-96 h-96 bg-violet-600/20 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-purple-800/10 rounded-full blur-3xl pointer-events-none" />

                <div className="relative z-10 w-full max-w-md px-6 py-8">
                    {/* Brand mark above card */}
                    <div className="flex flex-col items-center mb-7">
                        <div className="relative mb-3">
                            <div className="absolute inset-0 bg-purple-400/40 rounded-2xl blur-md" />
                            <div className="relative bg-gradient-to-br from-purple-600 to-violet-700 p-3 rounded-2xl shadow-lg shadow-purple-900/60">
                                <img src={assets.logo} alt="logo" className="h-8 w-8 brightness-0 invert" />
                            </div>
                        </div>
                        <h2 className="text-white text-lg font-bold tracking-tight">Money Management System</h2>
                        <p className="text-purple-300 text-xs mt-1">Manage your finances with confidence</p>
                    </div>

                    {/* Card */}
                    <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl shadow-purple-950/60 p-8 border border-white/60">
                        {/* Purple accent bar */}
                        <div className="w-10 h-1 bg-gradient-to-r from-purple-600 to-violet-500 rounded-full mx-auto mb-6" />

                        <h3 className="text-2xl font-semibold text-gray-800 text-center mb-1">
                            Welcome Back
                        </h3>
                        <p className="text-sm text-gray-500 text-center mb-8">
                            Enter your credentials to access your account
                        </p>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <Input
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                label="Email Address"
                                placeholder="name@example.com"
                                type="text"
                            />

                            <Input
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                label="Password"
                                placeholder="*********"
                                type="password"
                            />

                            <div className="text-right">
                                <Link to="/forgot-password" className="text-sm text-purple-600 hover:text-purple-800 font-medium">
                                    Forgot Password?
                                </Link>
                            </div>

                            {error && (
                                <p className="text-red-800 text-sm text-center bg-red-50 p-2 rounded-lg">
                                    {error}
                                </p>
                            )}

                            <button disabled={isLoading} className={`btn-primary w-full py-3 text-lg font-medium flex items-center justify-center gap-2 ${isLoading ? 'opacity-60 cursor-not-allowed' : ''}`} type="submit">
                                {isLoading ? (
                                    <>
                                        <LoaderCircle className="animate-spin w-5 h-5" />
                                        Logging in...
                                    </>
                                ) : ("LOGIN")}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Login;