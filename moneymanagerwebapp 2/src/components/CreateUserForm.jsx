import { useState } from "react";
import Input from "./Input.jsx";
import ProfilePhotoSelector from "./ProfilePhotoSelector.jsx";
import uploadProfileImage from "../util/uploadProfileImage.js";
import { LoaderCircle } from "lucide-react";

const ROLE_OPTIONS = [
    { value: "STAFF", label: "Staff (Accountant)" },
    { value: "MANAGER", label: "Manager (Reports only)" },
    { value: "ADMIN", label: "Admin (Full access)" },
];

const CreateUserForm = ({ onCreateUser }) => {
    const [form, setForm] = useState({
        fullName: "",
        email: "",
        password: "",
        role: "STAFF",
    });
    const [profilePhoto, setProfilePhoto] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleChange = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

    const handleSubmit = async () => {
        setLoading(true);
        try {
            let profileImageUrl = "";
            if (profilePhoto) {
                profileImageUrl = await uploadProfileImage(profilePhoto);
            }
            await onCreateUser({ ...form, profileImageUrl });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <div className="flex justify-center mb-4">
                <ProfilePhotoSelector image={profilePhoto} setImage={setProfilePhoto} />
            </div>
            <Input
                label="Full Name"
                value={form.fullName}
                onChange={({ target }) => handleChange("fullName", target.value)}
                placeholder="e.g., Jane Doe"
                type="text"
            />
            <Input
                label="Email Address"
                value={form.email}
                onChange={({ target }) => handleChange("email", target.value)}
                placeholder="jane@company.com"
                type="text"
            />
            <Input
                label="Initial Password"
                value={form.password}
                onChange={({ target }) => handleChange("password", target.value)}
                placeholder="Minimum 8 characters"
                type="password"
            />
            <Input
                label="Role"
                value={form.role}
                onChange={({ target }) => handleChange("role", target.value)}
                isSelect={true}
                options={ROLE_OPTIONS}
            />
            <p className="text-xs text-gray-500 mt-1 mb-4">
                A 6-digit OTP will be emailed to the user. Give the OTP to the admin to complete activation.
            </p>
            <div className="flex justify-end">
                <button
                    onClick={handleSubmit}
                    disabled={loading}
                    className="add-btn add-btn-fill flex items-center gap-2"
                >
                    {loading ? (
                        <>
                            <LoaderCircle className="w-4 h-4 animate-spin" />
                            Creating…
                        </>
                    ) : (
                        "Create User & Send OTP"
                    )}
                </button>
            </div>
        </div>
    );
};

export default CreateUserForm;
