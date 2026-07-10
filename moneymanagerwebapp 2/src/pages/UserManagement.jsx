import { useEffect, useState } from "react";
import Dashboard from "../components/Dashboard.jsx";
import { useUser } from "../hooks/useUser.jsx";
import Modal from "../components/Modal.jsx";
import CreateUserForm from "../components/CreateUserForm.jsx";
import DeleteAlert from "../components/DeleteAlert.jsx";
import Input from "../components/Input.jsx";
import { Plus, LoaderCircle, KeyRound, RefreshCw, Pencil, Trash2, ToggleLeft, ToggleRight, Users } from "lucide-react";
import axiosConfig from "../util/axiosConfig.jsx";
import { API_ENDPOINTS } from "../util/apiEndpoints.js";
import toast from "react-hot-toast";

const ROLE_OPTIONS = [
    { value: "STAFF", label: "Staff" },
    { value: "MANAGER", label: "Manager" },
    { value: "ADMIN", label: "Admin" },
];

const roleBadge = (role) => {
    const styles = {
        ADMIN: "bg-purple-100 text-purple-800",
        MANAGER: "bg-blue-100 text-blue-800",
        STAFF: "bg-green-100 text-green-800",
    };
    return (
        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${styles[role] || "bg-gray-100 text-gray-600"}`}>
            {role}
        </span>
    );
};

const statusBadge = (isActive, isPending) => {
    if (isPending) {
        return (
            <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-700">
                Pending OTP
            </span>
        );
    }
    return (
        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${isActive ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-600"}`}>
            {isActive ? "Active" : "Inactive"}
        </span>
    );
};

const UserManagement = () => {
    useUser();
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);

    const [showCreateModal, setShowCreateModal] = useState(false);

    // OTP verification modal
    const [otpModal, setOtpModal] = useState({ show: false, user: null });
    const [otpValue, setOtpValue] = useState("");
    const [otpLoading, setOtpLoading] = useState(false);
    const [resendingOtp, setResendingOtp] = useState(false);

    // Edit role modal
    const [editRoleModal, setEditRoleModal] = useState({ show: false, user: null });
    const [selectedRole, setSelectedRole] = useState("STAFF");
    const [savingRole, setSavingRole] = useState(false);

    // Delete modal
    const [deleteModal, setDeleteModal] = useState({ show: false, userId: null });

    const fetchUsers = async () => {
        if (loading) return;
        setLoading(true);
        try {
            const response = await axiosConfig.get(API_ENDPOINTS.GET_ALL_USERS);
            if (response.status === 200) setUsers(response.data);
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to load users");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchUsers(); }, []);

    // ── Create user ────────────────────────────────────────────────────────────

    const handleCreateUser = async (form) => {
        const { fullName, email, password, role } = form;
        if (!fullName.trim()) { toast.error("Full name is required"); return; }
        if (!email.trim() || !email.includes("@")) { toast.error("Valid email is required"); return; }
        if (!password || password.length < 8) { toast.error("Password must be at least 8 characters"); return; }
        try {
            const res = await axiosConfig.post(API_ENDPOINTS.CREATE_USER, form);
            toast.success("User created — OTP sent to their email");
            setShowCreateModal(false);
            fetchUsers();
            // Immediately open the OTP entry modal for the just-created user
            setOtpValue("");
            setOtpModal({ show: true, user: res.data });
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to create user");
        }
    };

    // ── OTP verification ───────────────────────────────────────────────────────

    const openOtpModal = (user) => {
        setOtpValue("");
        setOtpModal({ show: true, user });
    };

    const handleVerifyOtp = async () => {
        if (!otpValue.trim() || otpValue.length !== 6) {
            toast.error("Please enter the 6-digit OTP");
            return;
        }
        setOtpLoading(true);
        try {
            await axiosConfig.post(API_ENDPOINTS.VERIFY_OTP(otpModal.user.id), { otp: otpValue });
            toast.success(`${otpModal.user.fullName} is now active`);
            setOtpModal({ show: false, user: null });
            fetchUsers();
        } catch (error) {
            toast.error(error.response?.data?.message || "OTP verification failed");
        } finally {
            setOtpLoading(false);
        }
    };

    const handleResendOtp = async () => {
        setResendingOtp(true);
        try {
            await axiosConfig.post(API_ENDPOINTS.RESEND_OTP(otpModal.user.id));
            toast.success("New OTP sent to user's email");
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to resend OTP");
        } finally {
            setResendingOtp(false);
        }
    };

    // ── Edit role ──────────────────────────────────────────────────────────────

    const openEditRole = (user) => {
        setSelectedRole(user.role);
        setEditRoleModal({ show: true, user });
    };

    const handleSaveRole = async () => {
        setSavingRole(true);
        try {
            await axiosConfig.put(API_ENDPOINTS.UPDATE_USER_ROLE(editRoleModal.user.id), { role: selectedRole });
            toast.success("Role updated");
            setEditRoleModal({ show: false, user: null });
            fetchUsers();
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to update role");
        } finally {
            setSavingRole(false);
        }
    };

    // ── Toggle status ──────────────────────────────────────────────────────────

    const handleToggleStatus = async (user) => {
        try {
            await axiosConfig.put(API_ENDPOINTS.TOGGLE_USER_STATUS(user.id));
            toast.success(`User ${user.isActive ? "deactivated" : "activated"}`);
            fetchUsers();
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to toggle status");
        }
    };

    // ── Delete ─────────────────────────────────────────────────────────────────

    const handleDelete = async () => {
        try {
            await axiosConfig.delete(API_ENDPOINTS.DELETE_USER(deleteModal.userId));
            toast.success("User deleted");
            setDeleteModal({ show: false, userId: null });
            fetchUsers();
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to delete user");
        }
    };

    return (
        <Dashboard activeMenu="Users">
            <div className="p-4 sm:p-6">
                {/* Header */}
                <div className="flex items-center justify-between gap-3 mb-6">
                    <div className="min-w-0">
                        <h2 className="text-lg sm:text-xl font-bold text-gray-800 truncate">User Management</h2>
                        <p className="text-xs sm:text-sm text-gray-500 mt-0.5">{users.length} {users.length === 1 ? "user" : "users"} registered</p>
                    </div>
                    <button
                        onClick={() => setShowCreateModal(true)}
                        className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-gradient-to-r from-purple-700 to-violet-600 text-white text-sm font-semibold rounded-xl shadow-md shadow-purple-200 hover:from-purple-800 hover:to-violet-700 transition-all shrink-0"
                    >
                        <Plus className="w-4 h-4" />
                        <span className="hidden sm:inline">Add User</span>
                        <span className="sm:hidden">Add</span>
                    </button>
                </div>

                {loading ? (
                    <div className="flex items-center justify-center h-48 text-gray-500">
                        <LoaderCircle className="w-6 h-6 animate-spin mr-2" /> Loading…
                    </div>
                ) : (
                    <>
                        {/* ── Desktop table (md+) ── */}
                        <div className="hidden md:block rounded-2xl overflow-hidden shadow-lg shadow-purple-100 border border-purple-100">
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="bg-gray-50 border-b border-gray-200">
                                            <th className="text-center px-5 py-3 font-medium text-gray-600">Name</th>
                                            <th className="text-center px-5 py-3 font-medium text-gray-600">Email</th>
                                            <th className="text-center px-5 py-3 font-medium text-gray-600">Role</th>
                                            <th className="text-center px-5 py-3 font-medium text-gray-600">Status</th>
                                            <th className="text-center px-5 py-3 font-medium text-gray-600">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-purple-50">
                                        {users.length === 0 ? (
                                            <tr>
                                                <td colSpan={5} className="text-center py-16 text-gray-400">
                                                    <Users className="w-10 h-10 mx-auto mb-2 text-purple-200" />
                                                    No users found
                                                </td>
                                            </tr>
                                        ) : (
                                            users.map((u) => (
                                                <tr key={u.id} className="border-b border-gray-100 last:border-0 hover:bg-gray-50 transition-colors">
                                                    <td className="px-5 py-3 font-medium text-gray-800 text-center">{u.fullName}</td>
                                                    <td className="px-5 py-3 text-gray-600 text-center">{u.email}</td>
                                                    <td className="px-5 py-3 text-center">{roleBadge(u.role)}</td>
                                                    <td className="px-5 py-3 text-center">{statusBadge(u.isActive, u.pendingActivation)}</td>
                                                    <td className="px-5 py-4">
                                                        <div className="flex items-center justify-center gap-2 flex-wrap">
                                                            {u.pendingActivation ? (
                                                                <button
                                                                    onClick={() => openOtpModal(u)}
                                                                    className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-yellow-50 border border-yellow-300 text-yellow-700 hover:bg-yellow-100 transition-colors font-medium"
                                                                >
                                                                    <KeyRound className="w-3 h-3" />
                                                                    Enter OTP
                                                                </button>
                                                            ) : (
                                                                <>
                                                                    <button
                                                                        onClick={() => openEditRole(u)}
                                                                        className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-purple-50 border border-purple-200 text-purple-700 hover:bg-purple-100 transition-colors font-medium"
                                                                    >
                                                                        <Pencil className="w-3 h-3" />
                                                                        Edit Role
                                                                    </button>
                                                                    <button
                                                                        onClick={() => handleToggleStatus(u)}
                                                                        className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border transition-colors font-medium ${
                                                                            u.isActive
                                                                                ? "bg-orange-50 border-orange-200 text-orange-700 hover:bg-orange-100"
                                                                                : "bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100"
                                                                        }`}
                                                                    >
                                                                        {u.isActive
                                                                            ? <><ToggleLeft className="w-3 h-3" /> Deactivate</>
                                                                            : <><ToggleRight className="w-3 h-3" /> Activate</>}
                                                                    </button>
                                                                </>
                                                            )}
                                                            <button
                                                                onClick={() => setDeleteModal({ show: true, userId: u.id })}
                                                                className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-red-50 border border-red-200 text-red-600 hover:bg-red-100 transition-colors font-medium"
                                                            >
                                                                <Trash2 className="w-3 h-3" />
                                                                Delete
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* ── Mobile cards (< md) ── */}
                        <div className="md:hidden space-y-3">
                            {users.length === 0 ? (
                                <div className="text-center py-16 text-gray-400">
                                    <Users className="w-10 h-10 mx-auto mb-2 text-purple-200" />
                                    No users found
                                </div>
                            ) : (
                                users.map((u) => (
                                    <div key={u.id} className="bg-white rounded-xl shadow-sm border border-purple-100 overflow-hidden">
                                        <div className="h-1 bg-gradient-to-r from-purple-700 to-violet-600" />
                                        <div className="p-4">
                                            {/* Name / email / badges row */}
                                            <div className="flex items-start justify-between gap-3 mb-3">
                                                <div className="min-w-0 flex-1">
                                                    <p className="font-semibold text-gray-800 truncate text-sm">{u.fullName}</p>
                                                    <p className="text-xs text-gray-400 truncate mt-0.5">{u.email}</p>
                                                </div>
                                                <div className="flex flex-col items-end gap-1 shrink-0">
                                                    {roleBadge(u.role)}
                                                    {statusBadge(u.isActive, u.pendingActivation)}
                                                </div>
                                            </div>

                                            {/* Action buttons — each fills equal width */}
                                            <div className="grid grid-cols-2 gap-2 pt-3 border-t border-purple-50">
                                                {u.pendingActivation ? (
                                                    <button
                                                        onClick={() => openOtpModal(u)}
                                                        className="col-span-2 flex items-center justify-center gap-1.5 text-xs px-3 py-2 rounded-lg bg-yellow-50 border border-yellow-300 text-yellow-700 hover:bg-yellow-100 transition-colors font-medium"
                                                    >
                                                        <KeyRound className="w-3 h-3" />
                                                        Enter OTP
                                                    </button>
                                                ) : (
                                                    <>
                                                        <button
                                                            onClick={() => openEditRole(u)}
                                                            className="flex items-center justify-center gap-1.5 text-xs px-3 py-2 rounded-lg bg-purple-50 border border-purple-200 text-purple-700 hover:bg-purple-100 transition-colors font-medium"
                                                        >
                                                            <Pencil className="w-3 h-3" />
                                                            Edit Role
                                                        </button>
                                                        <button
                                                            onClick={() => handleToggleStatus(u)}
                                                            className={`flex items-center justify-center gap-1.5 text-xs px-3 py-2 rounded-lg border transition-colors font-medium ${
                                                                u.isActive
                                                                    ? "bg-orange-50 border-orange-200 text-orange-700 hover:bg-orange-100"
                                                                    : "bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100"
                                                            }`}
                                                        >
                                                            {u.isActive
                                                                ? <><ToggleLeft className="w-3 h-3" /> Deactivate</>
                                                                : <><ToggleRight className="w-3 h-3" /> Activate</>}
                                                        </button>
                                                    </>
                                                )}
                                                <button
                                                    onClick={() => setDeleteModal({ show: true, userId: u.id })}
                                                    className={`${u.pendingActivation ? "" : "col-span-2"} flex items-center justify-center gap-1.5 text-xs px-3 py-2 rounded-lg bg-red-50 border border-red-200 text-red-600 hover:bg-red-100 transition-colors font-medium`}
                                                >
                                                    <Trash2 className="w-3 h-3" />
                                                    Delete
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </>
                )}
            </div>

            {/* Create User Modal */}
            <Modal
                isOpen={showCreateModal}
                onClose={() => setShowCreateModal(false)}
                title="Create New User"
            >
                <CreateUserForm onCreateUser={handleCreateUser} />
            </Modal>

            {/* OTP Verification Modal */}
            <Modal
                isOpen={otpModal.show}
                onClose={() => setOtpModal({ show: false, user: null })}
                title={`Activate — ${otpModal.user?.fullName || ""}`}
            >
                <div className="space-y-4">
                    <p className="text-sm text-gray-600">
                        A 6-digit OTP was emailed to <span className="font-medium">{otpModal.user?.email}</span>.
                        Ask the user for the OTP they received, then enter it below.
                    </p>
                    <Input
                        label="6-Digit OTP"
                        value={otpValue}
                        onChange={({ target }) => setOtpValue(target.value.replace(/\D/g, "").slice(0, 6))}
                        placeholder="123456"
                        type="text"
                    />
                    <div className="flex items-center justify-between pt-2">
                        <button
                            onClick={handleResendOtp}
                            disabled={resendingOtp}
                            className="flex items-center gap-1 text-sm text-purple-700 hover:text-purple-900 disabled:opacity-50"
                        >
                            {resendingOtp ? (
                                <LoaderCircle className="w-4 h-4 animate-spin" />
                            ) : (
                                <RefreshCw className="w-4 h-4" />
                            )}
                            Resend OTP
                        </button>
                        <button
                            onClick={handleVerifyOtp}
                            disabled={otpLoading || otpValue.length !== 6}
                            className="add-btn add-btn-fill flex items-center gap-2 disabled:opacity-50"
                        >
                            {otpLoading ? (
                                <>
                                    <LoaderCircle className="w-4 h-4 animate-spin" />
                                    Verifying…
                                </>
                            ) : (
                                "Activate Account"
                            )}
                        </button>
                    </div>
                </div>
            </Modal>

            {/* Edit Role Modal */}
            <Modal
                isOpen={editRoleModal.show}
                onClose={() => setEditRoleModal({ show: false, user: null })}
                title={`Edit Role — ${editRoleModal.user?.fullName || ""}`}
            >
                <div className="mt-2">
                    <Input
                        label="Select Role"
                        value={selectedRole}
                        onChange={({ target }) => setSelectedRole(target.value)}
                        isSelect={true}
                        options={ROLE_OPTIONS}
                    />
                    <div className="flex justify-end mt-4">
                        <button
                            onClick={handleSaveRole}
                            disabled={savingRole}
                            className="add-btn add-btn-fill flex items-center gap-2"
                        >
                            {savingRole ? (
                                <>
                                    <LoaderCircle className="w-4 h-4 animate-spin" />
                                    Saving…
                                </>
                            ) : (
                                "Save Role"
                            )}
                        </button>
                    </div>
                </div>
            </Modal>

            {/* Delete Confirmation Modal */}
            <Modal
                isOpen={deleteModal.show}
                onClose={() => setDeleteModal({ show: false, userId: null })}
                title="Delete User"
            >
                <DeleteAlert
                    content="Are you sure you want to delete this user? All their transactions will be permanently removed."
                    onDelete={handleDelete}
                />
            </Modal>
        </Dashboard>
    );
};

export default UserManagement;
