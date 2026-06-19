import { useState } from "react";
import Input from "./Input.jsx";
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
    const [loading, setLoading] = useState(false);

    const handleChange = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

    const handleSubmit = async () => {
        setLoading(true);
        try {
            await onCreateUser(form);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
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
                label="Password"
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
            <div className="flex justify-end mt-6">
                <button
                    onClick={handleSubmit}
                    disabled={loading}
                    className="add-btn add-btn-fill"
                >
                    {loading ? (
                        <>
                            <LoaderCircle className="w-4 h-4 animate-spin" />
                            Creating…
                        </>
                    ) : (
                        "Create User"
                    )}
                </button>
            </div>
        </div>
    );
};

export default CreateUserForm;
