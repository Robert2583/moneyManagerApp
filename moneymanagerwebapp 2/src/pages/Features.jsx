import Header from "../components/Header.jsx";
import {
    TrendingUp,
    Wallet,
    PieChart,
    FileText,
    Mail,
    Download,
    Shield,
    Smartphone,
    BarChart3,
    Filter,
    Calendar,
    Tag
} from "lucide-react";

const Features = () => {
    const features = [
        {
            icon: <Wallet className="w-8 h-8" />,
            title: "Income & Expense Tracking",
            description: "Effortlessly track all your income sources and expenses in one place. Categorize transactions for better financial visibility.",
            color: "bg-green-100 text-green-600"
        },
        {
            icon: <Tag className="w-8 h-8" />,
            title: "Custom Categories",
            description: "Create and manage custom categories with emojis for both income and expenses. Organize your finances your way.",
            color: "bg-purple-100 text-purple-600"
        },
        {
            icon: <PieChart className="w-8 h-8" />,
            title: "Visual Analytics",
            description: "Beautiful charts and graphs help you understand your spending patterns and financial trends at a glance.",
            color: "bg-blue-100 text-blue-600"
        },
        {
            icon: <BarChart3 className="w-8 h-8" />,
            title: "Interactive Dashboard",
            description: "Get a comprehensive overview of your financial health with real-time data visualization and key metrics.",
            color: "bg-indigo-100 text-indigo-600"
        },
        {
            icon: <Filter className="w-8 h-8" />,
            title: "Advanced Filtering",
            description: "Filter transactions by date range, category, or type to analyze specific periods and spending patterns.",
            color: "bg-orange-100 text-orange-600"
        },
        {
            icon: <Calendar className="w-8 h-8" />,
            title: "Date-based Tracking",
            description: "Track your financial activities with precise date and time stamps for accurate record-keeping.",
            color: "bg-pink-100 text-pink-600"
        },
        {
            icon: <Download className="w-8 h-8" />,
            title: "Excel Export",
            description: "Download your income and expense data as Excel files for offline analysis and record-keeping.",
            color: "bg-teal-100 text-teal-600"
        },
        {
            icon: <Mail className="w-8 h-8" />,
            title: "Email Reports",
            description: "Receive detailed financial reports directly to your email. Stay informed about your finances on the go.",
            color: "bg-cyan-100 text-cyan-600"
        },
        {
            icon: <FileText className="w-8 h-8" />,
            title: "Transaction History",
            description: "Access complete transaction history with detailed records of all your financial activities.",
            color: "bg-yellow-100 text-yellow-600"
        },
        {
            icon: <Shield className="w-8 h-8" />,
            title: "Secure & Private",
            description: "Your financial data is encrypted and secure. We prioritize your privacy and data protection.",
            color: "bg-red-100 text-red-600"
        },
        {
            icon: <Smartphone className="w-8 h-8" />,
            title: "Responsive Design",
            description: "Access your financial dashboard from any device - desktop, tablet, or mobile. Manage finances anywhere.",
            color: "bg-violet-100 text-violet-600"
        },
        {
            icon: <TrendingUp className="w-8 h-8" />,
            title: "Financial Insights",
            description: "Get insights into your spending habits and income trends to make informed financial decisions.",
            color: "bg-emerald-100 text-emerald-600"
        }
    ];

    const benefits = [
        {
            title: "Easy to Use",
            description: "Intuitive interface designed for everyone, from beginners to financial experts."
        },
        {
            title: "Real-time Updates",
            description: "See your financial data update instantly as you add new transactions."
        },
        {
            title: "Comprehensive Reports",
            description: "Generate detailed reports to understand your financial health better."
        },
        {
            title: "Free to Start",
            description: "Get started with our core features at no cost. Upgrade as you grow."
        }
    ];

    return (
        <div className="bg-white min-h-screen">
            <Header />
            
            {/* Hero Section */}
            <section className="bg-gradient-to-br from-purple-50 to-blue-50 py-16 md:py-24">
                <div className="container mx-auto px-4">
                    <div className="text-center max-w-3xl mx-auto">
                        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-gray-900 leading-tight mb-6">
                            Powerful Features for Smart Money Management System
                        </h1>
                        <p className="text-lg md:text-xl text-gray-600">
                            Everything you need to take control of your finances, track your spending, 
                            and achieve your financial goals.
                        </p>
                    </div>
                </div>
            </section>

            {/* Features Grid */}
            <section className="py-16 md:py-24">
                <div className="container mx-auto px-4">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                            All-in-One Financial Solution
                        </h2>
                        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                            Discover the features that make managing your money simple, efficient, and insightful.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {features.map((feature, index) => (
                            <div 
                                key={index}
                                className="bg-white p-6 rounded-xl shadow-md hover:shadow-xl transition-shadow border border-gray-100"
                            >
                                <div className={`${feature.color} w-16 h-16 rounded-lg flex items-center justify-center mb-4`}>
                                    {feature.icon}
                                </div>
                                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                                    {feature.title}
                                </h3>
                                <p className="text-gray-600">
                                    {feature.description}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Benefits Section */}
            <section className="bg-gray-50 py-16 md:py-24">
                <div className="container mx-auto px-4">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                            Why Choose Money Management System?
                        </h2>
                        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                            Built with your business financial success in mind.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {benefits.map((benefit, index) => (
                            <div 
                                key={index}
                                className="bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow text-center"
                            >
                                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                                    {benefit.title}
                                </h3>
                                <p className="text-gray-600 text-sm">
                                    {benefit.description}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-16 md:py-24 bg-gradient-to-r from-purple-600 to-blue-600">
                <div className="container mx-auto px-4 text-center">
                    <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
                        Ready to Take Control of Your Business Finances?
                    </h2>
                    <p className="text-lg text-purple-100 mb-8 max-w-2xl mx-auto">
                        Join thousands of users who are already managing their money smarter with our platform.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <a
                            href="/login"
                            className="bg-white text-purple-600 px-8 py-3 rounded-lg font-semibold text-lg hover:bg-gray-100 transition-colors shadow-lg"
                        >
                            Get Started Free
                        </a>
                        <a
                            href="/contact"
                            className="bg-transparent border-2 border-white text-white px-8 py-3 rounded-lg font-semibold text-lg hover:bg-white hover:text-purple-600 transition-colors"
                        >
                            Contact Us
                        </a>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-gray-900 text-gray-400 py-8">
                <div className="container mx-auto px-4 text-center">
                    <p className="text-sm">
                        © 2026 Money Management System. All rights reserved.
                    </p>
                </div>
            </footer>
        </div>
    );
};

export default Features;
