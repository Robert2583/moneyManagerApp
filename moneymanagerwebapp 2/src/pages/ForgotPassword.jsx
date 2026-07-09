import {useState} from "react";
import {Link} from "react-router-dom";
import {assets} from "../assets/assets.js";
import Input from "../components/Input.jsx";
import {validateEmail} from "../util/validation.js";
import axiosConfig from "../util/axiosConfig.jsx";
import {API_ENDPOINTS} from "../util/apiEndpoints.js";
import {LoaderCircle, Mail} from "lucide-react";
import Header from "../components/Header.jsx";
import toast from "react-hot-toast";

const ForgotPassword = () => {
    const [email, setEmail] = useState("");
    const [error, setError] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [emailSent, setEmailSent] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);

        if (!validateEmail(email)) {
            setError("Please enter valid email address");
            setIsLoading(false);
            return;
        }

        setError("");

        try {
            const response = await axiosConfig.post(API_ENDPOINTS.FORGOT_PASSWORD, {
                email,
            });
            
            if (response.status === 200) {
                setEmailSent(true);
                toast.success("Password reset link has been sent to your email");
            }
        } catch(error) {
            if (error.response && error.response.data.message) {
                setError(error.response.data.message);
            } else {
                console.error('Something went wrong', error);
                setError("Failed to send reset link. Please try again.");
            }
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <div className="h-screen w-full flex flex-col">
            <Header colorScheme="teal" />
            <div className="flex-grow w-full relative flex items-center justify-center overflow-hidden">
                {/* Same background image as login page */}
                <img src={assets.loginimage} alt="Background" className="absolute inset-0 w-full h-full object-cover" />

                {/* Teal gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-br from-teal-950/85 via-teal-900/75 to-teal-950/85" />

                {/* Decorative glow orbs */}
                <div className="absolute top-1/4 -left-16 w-80 h-80 bg-teal-500/20 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute bottom-1/4 -right-16 w-96 h-96 bg-teal-600/20 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-teal-800/10 rounded-full blur-3xl pointer-events-none" />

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
                        <p className="text-teal-300 text-xs mt-1">Manage your finances with confidence</p>
                    </div>

                    {/* Card */}
                    <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl shadow-teal-950/60 p-8 border border-white/60">
                        {/* Teal accent bar */}
                        <div className="w-10 h-1 bg-gradient-to-r from-teal-500 to-teal-600 rounded-full mx-auto mb-6" />

                        {!emailSent ? (
                            <>
                                <div className="text-center mb-8">
                                    <div className="flex justify-center mb-4">
                                        <div className="bg-teal-100 p-3 rounded-full">
                                            <Mail className="w-8 h-8 text-teal-600" />
                                        </div>
                                    </div>
                                    <h3 className="text-2xl font-semibold text-gray-800 mb-1">
                                        Forgot Password?
                                    </h3>
                                    <p className="text-sm text-gray-500">
                                        No worries! Enter your email and we'll send you a reset link.
                                    </p>
                                </div>

                                <form onSubmit={handleSubmit} className="space-y-4">
                                    <Input
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        label="Email Address"
                                        placeholder="name@example.com"
                                        type="email"
                                    />

                                    {error && (
                                        <p className="text-red-800 text-sm text-center bg-red-50 p-2 rounded-lg">
                                            {error}
                                        </p>
                                    )}

                                    <button
                                        disabled={isLoading}
                                        className={`btn-primary w-full py-3 text-lg font-medium flex items-center justify-center gap-2 ${isLoading ? 'opacity-60 cursor-not-allowed' : ''}`}
                                        type="submit"
                                    >
                                        {isLoading ? (
                                            <>
                                                <LoaderCircle className="animate-spin w-5 h-5" />
                                                Sending...
                                            </>
                                        ) : ("Send Reset Link")}
                                    </button>

                                    <p className="text-sm text-gray-500 text-center mt-4">
                                        Remember your password?{" "}
                                        <Link to="/login" className="font-medium text-teal-600 underline hover:text-teal-800 transition-colors">
                                            Back to Login
                                        </Link>
                                    </p>
                                </form>
                            </>
                        ) : (
                            <div className="text-center">
                                <div className="flex justify-center mb-4">
                                    <div className="bg-green-100 p-3 rounded-full">
                                        <Mail className="w-8 h-8 text-green-600" />
                                    </div>
                                </div>
                                <h3 className="text-2xl font-semibold text-gray-800 mb-2">
                                    Check Your Email
                                </h3>
                                <p className="text-sm text-gray-500 mb-6">
                                    We've sent a password reset link to <strong>{email}</strong>.
                                    Please check your inbox and follow the instructions.
                                </p>
                                <p className="text-xs text-gray-400 mb-6">
                                    The link will expire in 1 hour.
                                </p>
                                <div className="space-y-3">
                                    <button
                                        onClick={() => { setEmailSent(false); setEmail(""); }}
                                        className="w-full text-sm font-medium text-teal-600 hover:text-teal-800 py-2 transition-colors"
                                    >
                                        Try another email
                                    </button>
                                    <Link
                                        to="/login"
                                        className="block w-full text-sm font-medium text-gray-500 hover:text-gray-700 py-2 transition-colors"
                                    >
                                        Back to Login
                                    </Link>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default ForgotPassword;
