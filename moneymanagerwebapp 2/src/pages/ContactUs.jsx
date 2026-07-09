import {useState} from "react";
import {Link} from "react-router-dom";
import {assets} from "../assets/assets.js";
import Input from "../components/Input.jsx";
import {validateEmail, validateTanzaniaPhone} from "../util/validation.js";
import axiosConfig from "../util/axiosConfig.jsx";
import {API_ENDPOINTS} from "../util/apiEndpoints.js";
import {LoaderCircle, Mail, MessageSquare, Phone, User} from "lucide-react";
import Header from "../components/Header.jsx";
import toast from "react-hot-toast";

const ContactUs = () => {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);

        if (!name.trim()) {
            setError("Please enter your name");
            setIsLoading(false);
            return;
        }

        if (!validateEmail(email)) {
            setError("Please enter valid email address");
            setIsLoading(false);
            return;
        }

        if (!validateTanzaniaPhone(phone)) {
            setError("Please enter a valid Tanzanian phone number (e.g. 0741058383 or +255741058383)");
            setIsLoading(false);
            return;
        }

        if (!message.trim()) {
            setError("Please enter your message");
            setIsLoading(false);
            return;
        }

        setError("");

        try {
            const response = await axiosConfig.post(API_ENDPOINTS.CONTACT_US, {
                name,
                email,
                phone,
                message,
            });
            
            if (response.status === 201) {
                toast.success("Thank you for contacting us! We'll get back to you soon.");
                setName("");
                setEmail("");
                setPhone("");
                setMessage("");
            }
        } catch(error) {
            if (error.response && error.response.data.message) {
                setError(error.response.data.message);
            } else {
                console.error('Something went wrong', error);
                setError("Failed to submit contact form. Please try again.");
            }
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <div className="min-h-screen w-full flex flex-col">
            <Header />
            <div className="flex-grow w-full relative flex items-center justify-center overflow-hidden">
                {/* Background image — unchanged */}
                <img src={assets.login_image} alt="Background" className="absolute inset-0 w-full h-full object-cover" />

                {/* Deep purple gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-br from-purple-950/85 via-purple-900/75 to-violet-950/85" />

                {/* Decorative glow orbs */}
                <div className="absolute top-1/4 -left-16 w-80 h-80 bg-purple-500/20 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute bottom-1/4 -right-16 w-96 h-96 bg-violet-600/20 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-purple-800/10 rounded-full blur-3xl pointer-events-none" />

                <div className="relative z-10 w-full max-w-2xl px-6 py-8">
                    {/* Brand mark above card */}
                    <div className="flex flex-col items-center mb-7">
                        <div className="relative mb-3">
                            <div className="absolute inset-0 bg-purple-400/40 rounded-2xl blur-md" />
                            <div className="relative bg-gradient-to-br from-purple-600 to-violet-700 p-3 rounded-2xl shadow-lg shadow-purple-900/60">
                                <img src={assets.logo} alt="logo" className="h-8 w-8 brightness-0 invert" />
                            </div>
                        </div>
                        <h2 className="text-white text-lg font-bold tracking-tight">Money Management System</h2>
                        <p className="text-purple-300 text-xs mt-1">We're here to help you</p>
                    </div>

                    {/* Card */}
                    <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl shadow-purple-950/60 p-8 border border-white/60">
                        {/* Purple accent bar */}
                        <div className="w-10 h-1 bg-gradient-to-r from-purple-600 to-violet-500 rounded-full mx-auto mb-6" />

                        <div className="text-center mb-8">
                            <h3 className="text-2xl font-semibold text-gray-800 mb-1">
                                Contact Us
                            </h3>
                            <p className="text-sm text-gray-500">
                                Have questions? Send us a message and we'll respond as soon as possible.
                            </p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <Input
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                label="Full Name"
                                placeholder="Patrick Robert J"
                                type="text"
                            />

                            <Input
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                label="Email Address"
                                placeholder="kisiri2583@gmail.com"
                                type="email"
                            />

                            <Input
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                label="Phone Number"
                                placeholder="0741058383 or +255741058383"
                                type="tel"
                            />

                            <div className="mb-4">
                                <label className="text-[13px] text-slate-800 block mb-1">
                                    Message
                                </label>
                                <textarea
                                    className="w-full bg-transparent outline-none border border-gray-300 rounded-md py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:border-blue-500 min-h-[120px] resize-y"
                                    placeholder="Tell us how we can help you..."
                                    value={message}
                                    onChange={(e) => setMessage(e.target.value)}
                                />
                            </div>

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
                                ) : ("Send Message")}
                            </button>

                            <p className="text-sm text-gray-500 text-center mt-4">
                                Want to explore our features?{" "}
                                <Link to="/home" className="font-medium text-purple-600 underline hover:text-purple-800 transition-colors">
                                    Back to Home
                                </Link>
                            </p>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default ContactUs;
