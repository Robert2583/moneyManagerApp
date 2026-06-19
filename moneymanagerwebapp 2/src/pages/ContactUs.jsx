import {useState} from "react";
import {Link} from "react-router-dom";
import {assets} from "../assets/assets.js";
import Input from "../components/Input.jsx";
import {validateEmail} from "../util/validation.js";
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

        if (!phone.trim()) {
            setError("Please enter your phone number");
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
        <div className="h-screen w-full flex flex-col">
            <Header />
            <div className="flex-grow w-full relative flex items-center justify-center overflow-hidden">
                <img src={assets.login_image} alt="Background" className="absolute inset-0 w-full h-full object-cover filter blur-sm" />

                <div className="relative z-10 w-full max-w-2xl px-6 py-8">
                    <div className="bg-white bg-opacity-95 backdrop-blur-sm rounded-lg shadow-2xl p-8">
                        <div className="text-center mb-8">
                            <h3 className="text-3xl font-semibold text-black mb-2">
                                Contact Us
                            </h3>
                            <p className="text-sm text-slate-700">
                                Have questions? We'd love to hear from you. Send us a message and we'll respond as soon as possible.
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
                                placeholder="+255 (741) 058-383"
                                type="tel"
                                pattern="^(\+255|0)(6|7)[0-9]{8}$"
                                title="Enter a valid phone number (e.g., 0741058383 or +255741058383)"
                                required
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
                                ):("Send Message")}
                            </button>

                            <p className="text-sm text-slate-800 text-center mt-6">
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
