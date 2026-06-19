import { useNavigate } from "react-router-dom";
import { ShieldX } from "lucide-react";

const Unauthorized = () => {
    const navigate = useNavigate();
    return (
        <div className="h-screen flex flex-col items-center justify-center gap-4 text-center px-4">
            <ShieldX className="w-16 h-16 text-red-500" />
            <h1 className="text-2xl font-bold text-gray-900">Access Denied</h1>
            <p className="text-gray-600">You don't have permission to view this page.</p>
            <button
                onClick={() => navigate(-1)}
                className="btn-primary mt-2"
            >
                Go Back
            </button>
        </div>
    );
};

export default Unauthorized;
