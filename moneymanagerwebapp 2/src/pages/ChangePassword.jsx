import { useContext, useState } from "react";
import { useUser } from "../hooks/useUser.jsx";
import Dashboard from "../components/Dashboard.jsx";
import { AppContext } from "../context/AppContext.jsx";
import Input from "../components/Input.jsx";
import axiosConfig from "../util/axiosConfig.jsx";
import { API_ENDPOINTS } from "../util/apiEndpoints.js";
import toast from "react-hot-toast";
import { LoaderCircle, RotateCcwKey } from "lucide-react";

const ChangePassword = () => {
    const { user } = useContext(AppContext);
    useUser();

    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleChangePassword = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        if (!currentPassword) {
            setError("Current password is required");
            setIsLoading(false);
            return;
        }

        if (!newPassword) {
            setError("New password is required");
            setIsLoading(false);
            return;
        }

        if (newPassword.length < 6) {
            setError("New password must be at least 6 characters long");
            setIsLoading(false);
            return;
        }

        if (newPassword !== confirmPassword) {
            setError("New passwords do not match");
            setIsLoading(false);
            return;
        }

        try {
            const response = await axiosConfig.put(API_ENDPOINTS.UPDATE_PROFILE, {
                fullName: user.fullName,
                email: user.email,
                currentPassword,
                newPassword,
            });

            if (response.status === 200) {
                toast.success("Password changed successfully");
                setCurrentPassword("");
                setNewPassword("");
                setConfirmPassword("");
            }
        } catch (error) {
            if (error.response && error.response.data.message) {
                setError(error.response.data.message);
            } else {
                setError("Failed to change password. Please try again.");
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Dashboard activeMenu="Profile">
            <div className="p-6">
                <div className="mb-6">
                    <h2 className="text-2xl font-bold text-gray-900">Change Password</h2>
                    <p className="text-gray-600 mt-1">Update your account password</p>
                </div>

                <div className="max-w-2xl">
                    <div className="card">
                        <form onSubmit={handleChangePassword} className="space-y-4">
                            <Input
                                value={currentPassword}
                                onChange={(e) => setCurrentPassword(e.target.value)}
                                label="Current Password"
                                placeholder="Enter current password"
                                type="password"
                            />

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
                                label="Confirm New Password"
                                placeholder="Confirm new password"
                                type="password"
                            />

                            {error && (
                                <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg text-sm">
                                    {error}
                                </div>
                            )}

                            <div className="pt-4">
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
                                            <RotateCcwKey className="w-5 h-5" />
                                            Change Password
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

export default ChangePassword;
