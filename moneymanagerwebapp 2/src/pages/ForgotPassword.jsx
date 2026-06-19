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
            <Header />
            <div className="flex-grow w-full relative flex items-center justify-center overflow-hidden">
                <img src={assets.login_image} alt="Background" className="absolute inset-0 w-full h-full object-cover filter blur-sm" />

                <div className="relative z-10 w-full max-w-md px-6">
                    <div className="bg-white bg-opacity-95 backdrop-blur-sm rounded-lg shadow-2xl p-8">
                        {!emailSent ? (
                            <>
                                <div className="text-center mb-8">
                                    <div className="flex justify-center mb-4">
                                        <div className="bg-purple-100 p-3 rounded-full">
                                            <Mail className="w-8 h-8 text-purple-600" />
                                        </div>
                                    </div>
                                    <h3 className="text-2xl font-semibold text-black mb-2">
                                        Forgot Password?
                                    </h3>
                                    <p className="text-sm text-slate-700">
                                        No worries! Enter your email address and we'll send you a link to reset your password.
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
                                                Sending...
                                            </>
                                        ):("Send Reset Link")}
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
                                        <Mail className="w-8 h-8 text-green-600" />
                                    </div>
                                </div>
                                <h3 className="text-2xl font-semibold text-black mb-2">
                                    Check Your Email
                                </h3>
                                <p className="text-sm text-slate-700 mb-6">
                                    We've sent a password reset link to <strong>{email}</strong>. 
                                    Please check your inbox and follow the instructions to reset your password.
                                </p>
                                <p className="text-xs text-slate-600 mb-6">
                                    The link will expire in 1 hour.
                                </p>
                                <div className="space-y-3">
                                    <button 
                                        onClick={() => {
                                            setEmailSent(false);
                                            setEmail("");
                                        }}
                                        className="w-full text-sm font-medium text-purple-600 hover:text-purple-800 py-2"
                                    >
                                        Try another email
                                    </button>
                                    <Link 
                                        to="/login" 
                                        className="block w-full text-sm font-medium text-gray-600 hover:text-gray-800 py-2"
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
