import {BrowserRouter, Navigate, Route, Routes} from "react-router-dom";
import Home from "./pages/Home.jsx";
import Income from "./pages/Income.jsx";
import Expense from "./pages/Expense.jsx";
import Category from "./pages/Category.jsx";
import Filter from "./pages/Filter.jsx";
import Login from "./pages/Login.jsx";
import {Toaster} from "react-hot-toast";
import LandingPage from "./pages/LandingPage.jsx";
import ContactUs from "./pages/ContactUs.jsx";
import ForgotPassword from "./pages/ForgotPassword.jsx";
import ResetPassword from "./pages/ResetPassword.jsx";
import Features from "./pages/Features.jsx";
import Profile from "./pages/Profile.jsx";
import ChangePassword from "./pages/ChangePassword.jsx";
import Reports from "./pages/Reports.jsx";
import UserManagement from "./pages/UserManagement.jsx";
import AdminAuditLog from "./pages/AdminAuditLog.jsx";
import Unauthorized from "./pages/Unauthorized.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";

const App = () => {
    return (
        <>
            <Toaster />
            <BrowserRouter>
                <Routes>
                    {/* Root redirect */}
                    <Route path="/" element={<Root />} />

                    {/* Public pages */}
                    <Route path="/home" element={<LandingPage />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/contact" element={<ContactUs />} />
                    <Route path="/forgot-password" element={<ForgotPassword />} />
                    <Route path="/reset-password" element={<ResetPassword />} />
                    <Route path="/features" element={<Features />} />
                    <Route path="/unauthorized" element={<Unauthorized />} />

                    {/* STAFF + ADMIN */}
                    <Route path="/dashboard" element={
                        <ProtectedRoute allowedRoles={["STAFF", "MANAGER", "ADMIN"]}>
                            <Home />
                        </ProtectedRoute>
                    } />
                    <Route path="/income" element={
                        <ProtectedRoute allowedRoles={["STAFF", "ADMIN"]}>
                            <Income />
                        </ProtectedRoute>
                    } />
                    <Route path="/expense" element={
                        <ProtectedRoute allowedRoles={["STAFF", "ADMIN"]}>
                            <Expense />
                        </ProtectedRoute>
                    } />

                    {/* STAFF + MANAGER + ADMIN */}
                    <Route path="/filter" element={
                        <ProtectedRoute allowedRoles={["STAFF", "MANAGER", "ADMIN"]}>
                            <Filter />
                        </ProtectedRoute>
                    } />

                    {/* ADMIN only */}
                    <Route path="/category" element={
                        <ProtectedRoute allowedRoles={["ADMIN"]}>
                            <Category />
                        </ProtectedRoute>
                    } />
                    <Route path="/admin/users" element={
                        <ProtectedRoute allowedRoles={["ADMIN"]}>
                            <UserManagement />
                        </ProtectedRoute>
                    } />
                    <Route path="/admin/audit" element={
                        <ProtectedRoute allowedRoles={["ADMIN"]}>
                            <AdminAuditLog />
                        </ProtectedRoute>
                    } />

                    {/* MANAGER + ADMIN */}
                    <Route path="/reports" element={
                        <ProtectedRoute allowedRoles={["MANAGER", "ADMIN"]}>
                            <Reports />
                        </ProtectedRoute>
                    } />

                    {/* Any authenticated user */}
                    <Route path="/profile" element={
                        <ProtectedRoute allowedRoles={["STAFF", "MANAGER", "ADMIN"]}>
                            <Profile />
                        </ProtectedRoute>
                    } />
                    <Route path="/change-password" element={
                        <ProtectedRoute allowedRoles={["STAFF", "MANAGER", "ADMIN"]}>
                            <ChangePassword />
                        </ProtectedRoute>
                    } />
                </Routes>
            </BrowserRouter>
        </>
    );
};

const Root = () => {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");
    if (!token) return <Navigate to="/home" />;
    if (role === "MANAGER") return <Navigate to="/reports" />;
    return <Navigate to="/dashboard" />;
};

export default App;
