import { useState, useRef, useEffect, useContext } from "react";
import {User, LogOut, X, Menu, RotateCcwKey} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import {assets} from "../assets/assets.js";
import {AppContext} from "../context/AppContext.jsx";
import Sidebar from "./Sidebar.jsx";

const Menubar = ({ activeMenu }) => {
    const [openSideMenu, setOpenSideMenu] = useState(false);
    const [showDropdown, setShowDropdown] = useState(false);
    const dropdownRef = useRef(null);
    const { clearUser, user } = useContext(AppContext);
    const navigate = useNavigate();

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setShowDropdown(false);
            }
        };
        if (showDropdown) {
            document.addEventListener("mousedown", handleClickOutside);
        }
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [showDropdown]);

    const toggleDropdown = () => setShowDropdown(!showDropdown);

    const handleLogout = () => {
        localStorage.clear();
        clearUser();
        setShowDropdown(false);
        navigate("/login");
    };

    return (
        <div
            className="flex items-center justify-between px-4 sm:px-7 py-3 sticky top-0 z-30 shadow-lg shadow-purple-900/40"
            style={{ background: "linear-gradient(to right, #4a1d96, #5b21b6, #4338ca)" }}
        >
            {/* ── LEFT — hamburger + logo + title ── */}
            <div className="flex items-center gap-3 shrink-0">
                <button
                    className="block lg:hidden text-purple-200 hover:bg-white/10 p-1.5 rounded-lg transition-colors"
                    onClick={() => setOpenSideMenu(!openSideMenu)}
                >
                    {openSideMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>

                <div className="flex items-center gap-3 group">
                    <div className="relative">
                        <div className="absolute inset-0 bg-white/20 rounded-xl blur-sm opacity-0 group-hover:opacity-100 transition-opacity" />
                        <div className="relative bg-white/15 border border-white/25 p-2 rounded-xl shadow-md backdrop-blur-sm">
                            <img src={assets.logo} alt="logo" className="h-7 w-7 brightness-0 invert" />
                        </div>
                    </div>
                    <span className="hidden sm:block text-lg font-extrabold text-white tracking-tight whitespace-nowrap drop-shadow">
                        Money Management System
                    </span>
                </div>
            </div>

{/* ── RIGHT — greeting + avatar ── */}
            <div className="flex items-center gap-3 sm:gap-4 shrink-0">
                <Link
                    to="/home"
                    className="hidden sm:block text-sm text-indigo-200 font-medium whitespace-nowrap hover:text-white transition-colors"
                >
                    Home
                </Link>
                <span className="hidden sm:block text-sm text-indigo-200 font-medium whitespace-nowrap">
                    Hi, <span className="text-white font-semibold">{user?.fullName?.split(" ")[0]}</span>
                </span>

                <div className="relative" ref={dropdownRef}>
                    <button
                        onClick={toggleDropdown}
                        className="flex items-center justify-center w-9 h-9 rounded-full ring-2 ring-white/60 hover:ring-white transition-all duration-200 focus:outline-none shadow-md"
                    >
                        <img src={user?.profileImageUrl} alt="profile" className="w-9 h-9 rounded-full object-cover" />
                    </button>

                    {showDropdown && (
                        <div className="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-xl border border-gray-100 py-1 z-50">
                            <div className="px-4 py-3 border-b border-gray-100">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full overflow-hidden shrink-0">
                                        {user ? (
                                            <img src={user.profileImageUrl} alt="profile" className="w-8 h-8 rounded-full object-cover" />
                                        ) : (
                                            <User className="w-4 h-4 text-purple-600" />
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-semibold text-gray-900 truncate">{user.fullName}</p>
                                        <p className="text-xs text-gray-400 truncate">{user.email}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="py-1">
                                <button
                                    onClick={handleLogout}
                                    className="flex items-center gap-3 w-full px-4 py-2 text-sm text-gray-700 hover:bg-purple-50 hover:text-purple-700 transition-colors duration-150"
                                >
                                    <LogOut className="w-4 h-4" />
                                    <span>Logout</span>
                                </button>
                                <button
                                    onClick={() => { navigate("/change-password"); setShowDropdown(false); }}
                                    className="flex items-center gap-3 w-full px-4 py-2 text-sm text-gray-700 hover:bg-purple-50 hover:text-purple-700 transition-colors duration-150"
                                >
                                    <RotateCcwKey className="w-4 h-4" />
                                    <span>Change Password</span>
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* ── Mobile drawer ── */}
            {openSideMenu && (
                <>
                    <div
                        className="fixed inset-0 top-[65px] bg-black/40 lg:hidden z-20"
                        onClick={() => setOpenSideMenu(false)}
                    />
                    <div className="fixed top-[65px] left-0 bottom-0 w-64 shadow-xl lg:hidden z-30 overflow-y-auto">
                        <Sidebar activeMenu={activeMenu} />
                    </div>
                </>
            )}
        </div>
    );
};

export default Menubar;
