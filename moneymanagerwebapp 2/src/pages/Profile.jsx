import {useContext, useEffect, useState} from "react";
import {useUser} from "../hooks/useUser.jsx";
import Dashboard from "../components/Dashboard.jsx";
import {AppContext} from "../context/AppContext.jsx";
import Input from "../components/Input.jsx";
import ProfilePhotoSelector from "../components/ProfilePhotoSelector.jsx";
import uploadProfileImage from "../util/uploadProfileImage.js";
import {validateEmail} from "../util/validation.js";
import axiosConfig from "../util/axiosConfig.jsx";
import {API_ENDPOINTS} from "../util/apiEndpoints.js";
import toast from "react-hot-toast";
import {LoaderCircle, Save} from "lucide-react";

const Profile = () => {
    const {user, setUser} = useContext(AppContext);
    const {loading} = useUser();

    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [profilePhoto, setProfilePhoto] = useState(null);
    const [error, setError] = useState(null);
    const [isLoading, setIsLoading] = useState(false);

    const canEditEmail = user?.role === "ADMIN";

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

        if (canEditEmail && !validateEmail(email)) {
            setError("Please enter a valid email address");
            setIsLoading(false);
            return;
        }

        try {
            // Upload a newly-selected picture to Cloudinary first; keep the existing one otherwise
            let profileImageUrl = user.profileImageUrl;
            if (profilePhoto) {
                profileImageUrl = await uploadProfileImage(profilePhoto);
            }

            const response = await axiosConfig.put(API_ENDPOINTS.UPDATE_PROFILE, {
                fullName,
                // Only send email for ADMIN — others send their current email (no-op on server)
                email: canEditEmail ? email : user.email,
                profileImageUrl,
            });

            if (response.status === 200) {
                setUser(response.data);
                setProfilePhoto(null);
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
                <div className="max-w-2xl mx-auto">
                    <div className="mb-6 text-center">
                        <h2 className="text-2xl font-bold text-gray-900">Profile Settings</h2>
                        <p className="text-gray-600 mt-1">Manage your account information</p>
                    </div>

                    <div className="card">
                        <div className="flex flex-col items-center gap-1 mb-6 pb-6 border-b border-gray-200">
                            <ProfilePhotoSelector
                                image={profilePhoto}
                                setImage={setProfilePhoto}
                                existingImageUrl={user?.profileImageUrl}
                            />
                            <h3 className="text-lg font-semibold text-gray-900">{user?.fullName}</h3>
                            <p className="text-sm text-gray-600">{user?.email}</p>
                            <span className="text-xs text-gray-400 capitalize">{user?.role?.toLowerCase()}</span>
                            <p className="text-xs text-gray-400 mt-1">Click the icon on the photo to change your picture</p>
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

                                {canEditEmail ? (
                                    <Input
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        label="Email Address"
                                        placeholder="name@example.com"
                                        type="email"
                                    />
                                ) : (
                                    <div className="mb-4">
                                        <label className="text-[13px] text-slate-800 block mb-1">
                                            Email Address
                                        </label>
                                        <input
                                            value={email}
                                            disabled
                                            className="w-full bg-gray-50 outline-none border border-gray-200 rounded-md py-2 px-3 text-gray-400 cursor-not-allowed"
                                        />
                                        <p className="text-xs text-gray-400 mt-1">
                                            Email cannot be changed for your role. Contact an admin if needed.
                                        </p>
                                    </div>
                                )}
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
