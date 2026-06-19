import { useEffect, useState } from "react";
import Dashboard from "../components/Dashboard.jsx";
import { useUser } from "../hooks/useUser.jsx";
import Modal from "../components/Modal.jsx";
import CreateUserForm from "../components/CreateUserForm.jsx";
import DeleteAlert from "../components/DeleteAlert.jsx";
import Input from "../components/Input.jsx";
import { Plus, LoaderCircle } from "lucide-react";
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

const UserManagement = () => {
    useUser();
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);

    const [showCreateModal, setShowCreateModal] = useState(false);
    const [editRoleModal, setEditRoleModal] = useState({ show: false, user: null });
    const [deleteModal, setDeleteModal] = useState({ show: false, userId: null });
    const [selectedRole, setSelectedRole] = useState("STAFF");
    const [savingRole, setSavingRole] = useState(false);

    const fetchUsers = async () => {
        if (loading) return;
        setLoading(true);
        try {
            const response = await axiosConfig.get(API_ENDPOINTS.GET_ALL_USERS);
            if (response.status === 200) {
                setUsers(response.data);
            }
        } catch (error) {
            console.error("Failed to fetch users:", error);
            toast.error(error.response?.data?.message || "Failed to load users");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleCreateUser = async (form) => {
        const { fullName, email, password, role } = form;
        if (!fullName.trim()) { toast.error("Full name is required"); return; }
        if (!email.trim() || !email.includes("@")) { toast.error("Valid email is required"); return; }
        if (!password || password.length < 8) { toast.error("Password must be at least 8 characters"); return; }
        try {
            await axiosConfig.post(API_ENDPOINTS.CREATE_USER, { fullName, email, password, role });
            toast.success("User created successfully");
            setShowCreateModal(false);
            fetchUsers();
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to create user");
        }
    };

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

    const handleToggleStatus = async (user) => {
        try {
            await axiosConfig.put(API_ENDPOINTS.TOGGLE_USER_STATUS(user.id));
            toast.success(`User ${user.isActive ? "deactivated" : "activated"}`);
            fetchUsers();
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to toggle status");
        }
    };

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
            <div className="my-5 mx-auto">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-semibold text-gray-800">User Management</h2>
                    <button
                        onClick={() => setShowCreateModal(true)}
                        className="add-btn add-btn-fill flex items-center gap-2"
                    >
                        <Plus className="w-4 h-4" />
                        Add User
                    </button>
                </div>

                {/* Table */}
                <div className="bg-white rounded-2xl shadow-md shadow-gray-100 border border-gray-200/50 overflow-hidden">
                    {loading ? (
                        <div className="flex items-center justify-center h-48 text-gray-500">
                            <LoaderCircle className="w-6 h-6 animate-spin mr-2" /> Loading…
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="bg-gray-50 border-b border-gray-200">
                                        <th className="text-left px-5 py-3 font-medium text-gray-600">Name</th>
                                        <th className="text-left px-5 py-3 font-medium text-gray-600">Email</th>
                                        <th className="text-left px-5 py-3 font-medium text-gray-600">Role</th>
                                        <th className="text-left px-5 py-3 font-medium text-gray-600">Status</th>
                                        <th className="text-left px-5 py-3 font-medium text-gray-600">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {users.length === 0 ? (
                                        <tr>
                                            <td colSpan={5} className="text-center py-12 text-gray-400">No users found</td>
                                        </tr>
                                    ) : (
                                        users.map((u) => (
                                            <tr key={u.id} className="border-b border-gray-100 last:border-0 hover:bg-gray-50 transition-colors">
                                                <td className="px-5 py-3 font-medium text-gray-800">{u.fullName}</td>
                                                <td className="px-5 py-3 text-gray-600">{u.email}</td>
                                                <td className="px-5 py-3">{roleBadge(u.role)}</td>
                                                <td className="px-5 py-3">
                                                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${u.isActive ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-600"}`}>
                                                        {u.isActive ? "Active" : "Inactive"}
                                                    </span>
                                                </td>
                                                <td className="px-5 py-3">
                                                    <div className="flex items-center gap-2">
                                                        <button
                                                            onClick={() => openEditRole(u)}
                                                            className="text-xs px-3 py-1 rounded-lg border border-purple-300 text-purple-700 hover:bg-purple-50 transition-colors"
                                                        >
                                                            Edit Role
                                                        </button>
                                                        <button
                                                            onClick={() => handleToggleStatus(u)}
                                                            className={`text-xs px-3 py-1 rounded-lg border transition-colors ${
                                                                u.isActive
                                                                    ? "border-orange-300 text-orange-700 hover:bg-orange-50"
                                                                    : "border-green-300 text-green-700 hover:bg-green-50"
                                                            }`}
                                                        >
                                                            {u.isActive ? "Deactivate" : "Activate"}
                                                        </button>
                                                        <button
                                                            onClick={() => setDeleteModal({ show: true, userId: u.id })}
                                                            className="text-xs px-3 py-1 rounded-lg border border-red-300 text-red-700 hover:bg-red-50 transition-colors"
                                                        >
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
                    )}
                </div>
            </div>

            {/* Create User Modal */}
            <Modal
                isOpen={showCreateModal}
                onClose={() => setShowCreateModal(false)}
                title="Create New User"
            >
                <CreateUserForm onCreateUser={handleCreateUser} />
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
