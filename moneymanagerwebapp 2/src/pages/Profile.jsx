import {useContext, useEffect, useState} from "react";
import {useUser} from "../hooks/useUser.jsx";
import Dashboard from "../components/Dashboard.jsx";
import {AppContext} from "../context/AppContext.jsx";
import Input from "../components/Input.jsx";
import {validateEmail} from "../util/validation.js";
import axiosConfig from "../util/axiosConfig.jsx";
import {API_ENDPOINTS} from "../util/apiEndpoints.js";
import toast from "react-hot-toast";
import {LoaderCircle, Save, User as UserIcon} from "lucide-react";

const Profile = () => {
    const {user, setUser} = useContext(AppContext);
    const {loading} = useUser();

    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [error, setError] = useState(null);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (user) {
            setFullName(user.fullName || "");
            setEmail(user.email || "");
        }
    }, [user]);

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        if (!fullName.trim()) {
            setError("Full name is required");
            setIsLoading(false);
            return;
        }

        if (!validateEmail(email)) {
            setError("Please enter a valid email address");
            setIsLoading(false);
            return;
        }

        try {
            const response = await axiosConfig.put(API_ENDPOINTS.UPDATE_PROFILE, { fullName, email });

            if (response.status === 200) {
                setUser(response.data);
                toast.success("Profile updated successfully");
            }
        } catch (error) {
            if (error.response && error.response.data.message) {
                setError(error.response.data.message);
            } else {
                setError("Failed to update profile. Please try again.");
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Dashboard activeMenu="Profile">
            <div className="p-6">
                <div className="mb-6">
                    <h2 className="text-2xl font-bold text-gray-900">Profile Settings</h2>
                    <p className="text-gray-600 mt-1">Manage your account information</p>
                </div>

                <div className="max-w-2xl">
                    <div className="card">
                        <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-200">
                            <div className="bg-purple-100 p-4 rounded-full">
                                {user?.profileImageUrl ? (
                                    <img 
                                        src={user.profileImageUrl} 
                                        alt="Profile" 
                                        className="w-16 h-16 rounded-full object-cover"
                                    />
                                ) : (
                                    <UserIcon className="w-16 h-16 text-purple-600" />
                                )}
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-gray-900">{user?.fullName}</h3>
                                <p className="text-sm text-gray-600">{user?.email}</p>
                            </div>
                        </div>

                        <form onSubmit={handleUpdateProfile} className="space-y-4">
                            <div>
                                <h4 className="text-md font-semibold text-gray-900 mb-4">Personal Information</h4>
                                
                                <Input
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    label="Full Name"
                                    placeholder="Enter your full name"
                                    type="text"
                                />

                                <Input
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    label="Email Address"
                                    placeholder="name@example.com"
                                    type="email"
                                />
                            </div>

                            {error && (
                                <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg text-sm">
                                    {error}
                                </div>
                            )}

                            <div className="flex gap-3 pt-4">
                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className={`btn-primary flex items-center gap-2 ${isLoading ? 'opacity-60 cursor-not-allowed' : ''}`}
                                >
                                    {isLoading ? (
                                        <>
                                            <LoaderCircle className="animate-spin w-5 h-5" />
                                            Updating...
                                        </>
                                    ) : (
                                        <>
                                            <Save className="w-5 h-5" />
                                            Save Changes
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </Dashboard>
    );
};

export default Profile;
