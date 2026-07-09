import {useState} from "react";
import {assets} from "../assets/assets.js";
import {Link} from "react-router-dom";
import {Menu, X} from "lucide-react";

const Header = () => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const navLinks = [
        { name: 'Home', to: '/home' },
        { name: 'Features', to: '/features' },
        { name: 'Contact Us', to: '/contact' }
    ];

    return (
        <header className="sticky top-0 z-50 bg-gradient-to-r from-purple-900 to-purple-800 shadow-lg shadow-purple-900/30">
            <div className="container mx-auto px-4">
                <div className="flex items-center justify-between h-20">
                    {/* Logo */}
                    <Link to="/home" className="flex items-center gap-3 group">
                        <div className="relative">
                            <div className="absolute inset-0 bg-purple-500 rounded-xl blur-sm opacity-30 group-hover:opacity-50 transition-opacity" />
                            <div className="relative bg-gradient-to-br from-purple-600 to-violet-700 p-2 rounded-xl shadow-md">
                                <img src={assets.logo} alt="logo" className="h-7 w-7 brightness-0 invert" />
                            </div>
                        </div>
                        <span className="text-lg font-extrabold text-white tracking-tight">
                            Money Management System
                        </span>
                    </Link>

                    {/* Desktop Navigation */}
                    <nav className="hidden lg:flex items-center space-x-8">
                        {navLinks.map((link) => (
                            <Link to={link.to} key={link.name} className="text-purple-200 hover:text-white transition-colors">
                                {link.name}
                            </Link>
                        ))}
                    </nav>

                    {/* Action Buttons & Hamburger Menu */}
                    <div className="flex items-center space-x-4">
                        <div className="hidden sm:flex items-center space-x-4">
                            <Link to="/login" className="text-purple-200 hover:text-white transition-colors">
                                Login
                            </Link>
                            <Link
                                to="/login"
                                className="bg-white text-purple-800 px-4 py-2 rounded-lg font-semibold hover:bg-purple-50 transition-colors"
                            >
                                Get Started
                            </Link>
                        </div>
                        <button
                            onClick={() => setIsMenuOpen(!isMenuOpen)}
                            className="lg:hidden p-2 rounded-md text-purple-200 hover:bg-white/10 transition-colors"
                            aria-label="Toggle menu"
                        >
                            {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Navigation */}
            {isMenuOpen && (
                <div className="lg:hidden bg-purple-900 border-t border-purple-700">
                    <div className="container mx-auto px-4 py-4">
                        <nav className="flex flex-col space-y-4">
                            {navLinks.map((link) => (
                                <Link
                                    key={link.name}
                                    to={link.to}
                                    className="text-purple-200 hover:text-white transition-colors"
                                    onClick={() => setIsMenuOpen(false)}
                                >
                                    {link.name}
                                </Link>
                            ))}
                            <div className="flex flex-col space-y-3 pt-4 border-t border-purple-700">
                                <Link
                                    to="/login"
                                    className="text-purple-200 hover:text-white transition-colors w-full text-left"
                                    onClick={() => setIsMenuOpen(false)}
                                >
                                    Login
                                </Link>
                                <Link
                                    to="/login"
                                    className="bg-white text-purple-800 px-4 py-2 rounded-lg font-semibold hover:bg-purple-50 transition-colors text-center"
                                    onClick={() => setIsMenuOpen(false)}
                                >
                                    Get Started
                                </Link>
                            </div>
                        </nav>
                    </div>
                </div>
            )}
        </header>
    );
};

export default Header;