import {useEffect, useState} from "react";
import {Link, useNavigate, useSearchParams} from "react-router-dom";
import {assets} from "../assets/assets.js";
import Input from "../components/Input.jsx";
import axiosConfig from "../util/axiosConfig.jsx";
import {API_ENDPOINTS} from "../util/apiEndpoints.js";
import {LoaderCircle, Lock, CheckCircle} from "lucide-react";
import Header from "../components/Header.jsx";
import toast from "react-hot-toast";

const ResetPassword = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const token = searchParams.get("token");

    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [isValidating, setIsValidating] = useState(true);
    const [isValidToken, setIsValidToken] = useState(false);
    const [passwordReset, setPasswordReset] = useState(false);

    useEffect(() => {
        if (!token) {
            setError("Invalid reset link");
            setIsValidating(false);
            return;
        }

        const validateToken = async () => {
            try {
                const response = await axiosConfig.get(
                    `${API_ENDPOINTS.VALIDATE_RESET_TOKEN}?token=${token}`
                );
                if (response.data.valid) {
                    setIsValidToken(true);
                } else {
                    setError("This reset link is invalid or has expired");
                }
            } catch {
                setError("Failed to validate reset link");
            } finally {
                setIsValidating(false);
            }
        };

        validateToken();
    }, [token]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);

        if (!newPassword.trim()) {
            setError("Please enter a new password");
            setIsLoading(false);
            return;
        }
        if (newPassword.length < 6) {
            setError("Password must be at least 6 characters long");
            setIsLoading(false);
            return;
        }
        if (newPassword !== confirmPassword) {
            setError("Passwords do not match");
            setIsLoading(false);
            return;
        }

        setError("");

        try {
            const response = await axiosConfig.post(API_ENDPOINTS.RESET_PASSWORD, {
                token,
                newPassword,
            });
            if (response.status === 200) {
                setPasswordReset(true);
                toast.success("Password has been reset successfully");
                setTimeout(() => navigate("/login"), 3000);
            }
        } catch (err) {
            if (err.response && err.response.data.message) {
                setError(err.response.data.message);
            } else {
                setError("Failed to reset password. Please try again.");
            }
        } finally {
            setIsLoading(false);
        }
    };

    const cardContent = () => {
        if (isValidating) {
            return (
                <div className="text-center py-4">
                    <LoaderCircle className="animate-spin w-12 h-12 text-teal-600 mx-auto mb-4" />
                    <p className="text-gray-500">Validating reset link...</p>
                </div>
            );
        }

        if (!isValidToken) {
            return (
                <div className="text-center">
                    <div className="flex justify-center mb-4">
                        <div className="bg-red-100 p-3 rounded-full">
                            <Lock className="w-8 h-8 text-red-600" />
                        </div>
                    </div>
                    <h3 className="text-2xl font-semibold text-gray-800 mb-2">Invalid Reset Link</h3>
                    <p className="text-sm text-gray-500 mb-6">
                        {error || "This password reset link is invalid or has expired."}
                    </p>
                    <Link to="/forgot-password" className="btn-primary inline-block w-full py-3 text-lg font-medium text-center">
                        Request New Link
                    </Link>
                </div>
            );
        }

        if (passwordReset) {
            return (
                <div className="text-center">
                    <div className="flex justify-center mb-4">
                        <div className="bg-green-100 p-3 rounded-full">
                            <CheckCircle className="w-8 h-8 text-green-600" />
                        </div>
                    </div>
                    <h3 className="text-2xl font-semibold text-gray-800 mb-2">Password Reset Successful</h3>
                    <p className="text-sm text-gray-500 mb-6">
                        Your password has been reset. You can now login with your new password.
                    </p>
                    <p className="text-xs text-gray-400 mb-6">Redirecting to login page...</p>
                    <Link to="/login" className="btn-primary inline-block w-full py-3 text-lg font-medium text-center">
                        Go to Login
                    </Link>
                </div>
            );
        }

        return (
            <>
                <div className="text-center mb-8">
                    <div className="flex justify-center mb-4">
                        <div className="bg-teal-100 p-3 rounded-full">
                            <Lock className="w-8 h-8 text-teal-600" />
                        </div>
                    </div>
                    <h3 className="text-2xl font-semibold text-gray-800 mb-1">Reset Password</h3>
                    <p className="text-sm text-gray-500">Enter your new password below.</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <Input
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        label="New Password"
                        placeholder="Enter new password"
                        type="password"
                    />
                    <Input
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        label="Confirm Password"
                        placeholder="Confirm new password"
                        type="password"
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
                                Resetting...
                            </>
                        ) : ("Reset Password")}
                    </button>

                    <p className="text-sm text-gray-500 text-center mt-4">
                        Remember your password?{" "}
                        <Link to="/login" className="font-medium text-teal-600 underline hover:text-teal-800 transition-colors">
                            Back to Login
                        </Link>
                    </p>
                </form>
            </>
        );
    };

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
                        {cardContent()}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ResetPassword;
