import { useEffect, useState } from "react";
import Dashboard from "../components/Dashboard.jsx";
import { useUser } from "../hooks/useUser.jsx";
import InfoCard from "../components/InfoCard.jsx";
import CustomLineChart from "../components/CustomLineChart.jsx";
import { Coins, Wallet, WalletCards } from "lucide-react";
import { addThousandsSeparator, prepareIncomeLineChartData } from "../util/util.js";
import axiosConfig from "../util/axiosConfig.jsx";
import { API_ENDPOINTS } from "../util/apiEndpoints.js";
import toast from "react-hot-toast";

const PERIODS = ["daily", "weekly", "monthly", "yearly"];

const Reports = () => {
    useUser();
    const [period, setPeriod] = useState("monthly");
    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(false);

    const fetchReport = async (selectedPeriod) => {
        if (loading) return;
        setLoading(true);
        try {
            const response = await axiosConfig.get(`${API_ENDPOINTS.REPORTS}?period=${selectedPeriod}`);
            if (response.status === 200) {
                setReport(response.data);
            }
        } catch (error) {
            console.error("Failed to fetch report:", error);
            toast.error(error.response?.data?.message || "Failed to load report");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReport(period);
    }, [period]);

    const incomeChartData = prepareIncomeLineChartData(report?.incomes || []);
    const expenseChartData = prepareIncomeLineChartData(report?.expenses || []);

    return (
        <Dashboard activeMenu="Reports">
            <div className="my-5 mx-auto">
                {/* Period selector */}
                <div className="flex items-center gap-2 mb-6">
                    {PERIODS.map((p) => (
                        <button
                            key={p}
                            onClick={() => setPeriod(p)}
                            className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-colors ${
                                period === p
                                    ? "bg-purple-800 text-white"
                                    : "bg-white text-gray-600 border border-gray-200 hover:border-purple-300"
                            }`}
                        >
                            {p}
                        </button>
                    ))}
                    {report && (
                        <span className="ml-auto text-xs text-gray-500">
                            {report.startDate} – {report.endDate}
                        </span>
                    )}
                </div>

                {loading ? (
                    <div className="flex items-center justify-center h-48 text-gray-500">Loading…</div>
                ) : (
                    <>
                        {/* Summary cards */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                            <InfoCard
                                icon={<WalletCards />}
                                label="Net Balance"
                                value={addThousandsSeparator(report?.netBalance || 0)}
                                color="bg-purple-800"
                            />
                            <InfoCard
                                icon={<Wallet />}
                                label="Total Income"
                                value={addThousandsSeparator(report?.totalIncome || 0)}
                                color="bg-green-700"
                            />
                            <InfoCard
                                icon={<Coins />}
                                label="Total Expense"
                                value={addThousandsSeparator(report?.totalExpense || 0)}
                                color="bg-red-700"
                            />
                        </div>

                        {/* Charts */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="bg-white rounded-2xl shadow-md shadow-gray-100 border border-gray-200/50 p-5">
                                <h6 className="text-sm font-semibold text-gray-700 mb-4">Income Trend</h6>
                                {incomeChartData.length > 0 ? (
                                    <CustomLineChart data={incomeChartData} />
                                ) : (
                                    <p className="text-sm text-gray-400 text-center py-12">No income data for this period</p>
                                )}
                            </div>
                            <div className="bg-white rounded-2xl shadow-md shadow-gray-100 border border-gray-200/50 p-5">
                                <h6 className="text-sm font-semibold text-gray-700 mb-4">Expense Trend</h6>
                                {expenseChartData.length > 0 ? (
                                    <CustomLineChart data={expenseChartData} />
                                ) : (
                                    <p className="text-sm text-gray-400 text-center py-12">No expense data for this period</p>
                                )}
                            </div>
                        </div>
                    </>
                )}
            </div>
        </Dashboard>
    );
};

export default Reports;
