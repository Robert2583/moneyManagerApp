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
            } catch (error) {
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
                setTimeout(() => {
                    navigate("/login");
                }, 3000);
            }
        } catch(error) {
            if (error.response && error.response.data.message) {
                setError(error.response.data.message);
            } else {
                console.error('Something went wrong', error);
                setError("Failed to reset password. Please try again.");
            }
        } finally {
            setIsLoading(false);
        }
    }

    if (isValidating) {
        return (
            <div className="h-screen w-full flex flex-col">
                <Header />
                <div className="flex-grow w-full relative flex items-center justify-center overflow-hidden">
                    <img src={assets.login_image} alt="Background" className="absolute inset-0 w-full h-full object-cover filter blur-sm" />
                    <div className="relative z-10 w-full max-w-md px-6">
                        <div className="bg-white bg-opacity-95 backdrop-blur-sm rounded-lg shadow-2xl p-8 text-center">
                            <LoaderCircle className="animate-spin w-12 h-12 text-purple-600 mx-auto mb-4" />
                            <p className="text-slate-700">Validating reset link...</p>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (!isValidToken) {
        return (
            <div className="h-screen w-full flex flex-col">
                <Header />
                <div className="flex-grow w-full relative flex items-center justify-center overflow-hidden">
                    <img src={assets.login_image} alt="Background" className="absolute inset-0 w-full h-full object-cover filter blur-sm" />
                    <div className="relative z-10 w-full max-w-md px-6">
                        <div className="bg-white bg-opacity-95 backdrop-blur-sm rounded-lg shadow-2xl p-8 text-center">
                            <div className="bg-red-100 p-3 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                                <Lock className="w-8 h-8 text-red-600" />
                            </div>
                            <h3 className="text-2xl font-semibold text-black mb-2">
                                Invalid Reset Link
                            </h3>
                            <p className="text-sm text-slate-700 mb-6">
                                {error || "This password reset link is invalid or has expired."}
                            </p>
                            <Link 
                                to="/forgot-password" 
                                className="btn-primary inline-block w-full py-3 text-lg font-medium"
                            >
                                Request New Link
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="h-screen w-full flex flex-col">
            <Header />
            <div className="flex-grow w-full relative flex items-center justify-center overflow-hidden">
                <img src={assets.login_image} alt="Background" className="absolute inset-0 w-full h-full object-cover filter blur-sm" />

                <div className="relative z-10 w-full max-w-md px-6">
                    <div className="bg-white bg-opacity-95 backdrop-blur-sm rounded-lg shadow-2xl p-8">
                        {!passwordReset ? (
                            <>
                                <div className="text-center mb-8">
                                    <div className="flex justify-center mb-4">
                                        <div className="bg-purple-100 p-3 rounded-full">
                                            <Lock className="w-8 h-8 text-purple-600" />
                                        </div>
                                    </div>
                                    <h3 className="text-2xl font-semibold text-black mb-2">
                                        Reset Password
                                    </h3>
                                    <p className="text-sm text-slate-700">
                                        Enter your new password below.
                                    </p>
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
                                        <p className="text-red-800 text-sm text-center bg-red-50 p-2 rounded">
                                            {error}
                                        </p>
                                    )}

                                    <button 
                                        disabled={isLoading} 
                                        className={`btn-primary w-full py-3 text-lg font-medium flex items-center justify-center gap-2 ${isLoading ? 'opacity-60 cursor-not-allowed': ''}`} 
                                        type="submit"
                                    >
                                        {isLoading ? (
                                            <>
                                                <LoaderCircle className="animate-spin w-5 h-5" />
                                                Resetting...
                                            </>
                                        ):("Reset Password")}
                                    </button>

                                    <p className="text-sm text-slate-800 text-center mt-6">
                                        Remember your password?{" "}
                                        <Link to="/login" className="font-medium text-purple-600 underline hover:text-purple-800 transition-colors">
                                            Back to Login
                                        </Link>
                                    </p>
                                </form>
                            </>
                        ) : (
                            <div className="text-center">
                                <div className="flex justify-center mb-4">
                                    <div className="bg-green-100 p-3 rounded-full">
                                        <CheckCircle className="w-8 h-8 text-green-600" />
                                    </div>
                                </div>
                                <h3 className="text-2xl font-semibold text-black mb-2">
                                    Password Reset Successful
                                </h3>
                                <p className="text-sm text-slate-700 mb-6">
                                    Your password has been reset successfully. You can now login with your new password.
                                </p>
                                <p className="text-xs text-slate-600 mb-6">
                                    Redirecting to login page...
                                </p>
                                <Link 
                                    to="/login" 
                                    className="btn-primary inline-block w-full py-3 text-lg font-medium"
                                >
                                    Go to Login
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default ResetPassword;
