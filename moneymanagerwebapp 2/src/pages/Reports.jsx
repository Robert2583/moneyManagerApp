import { useEffect, useState } from "react";
import Dashboard from "../components/Dashboard.jsx";
import { useUser } from "../hooks/useUser.jsx";
import InfoCard from "../components/InfoCard.jsx";
import CustomLineChart from "../components/CustomLineChart.jsx";
import { Coins, Download, Wallet, WalletCards } from "lucide-react";
import { addThousandsSeparator, prepareIncomeLineChartData } from "../util/util.js";
import axiosConfig from "../util/axiosConfig.jsx";
import { API_ENDPOINTS, BASE_URL } from "../util/apiEndpoints.js";
import toast from "react-hot-toast";
import moment from "moment";

const PERIODS = ["daily", "weekly", "monthly", "yearly"];

const Reports = () => {
    useUser();
    const [period, setPeriod] = useState("monthly");
    const [customStartDate, setCustomStartDate] = useState("");
    const [customEndDate, setCustomEndDate] = useState("");
    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(false);
    const [downloading, setDownloading] = useState(false);

    const isCustomRange = Boolean(customStartDate && customEndDate);

    const buildQuery = () => {
        if (isCustomRange) {
            return `startDate=${customStartDate}&endDate=${customEndDate}`;
        }
        return `period=${period}`;
    };

    const fetchReport = async () => {
        if (loading) return;
        setLoading(true);
        try {
            const response = await axiosConfig.get(`${API_ENDPOINTS.REPORTS}?${buildQuery()}`);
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
        fetchReport();
    }, [period, customStartDate, customEndDate]);

    const handlePeriodClick = (p) => {
        setCustomStartDate("");
        setCustomEndDate("");
        setPeriod(p);
    };

    const handleDownload = async () => {
        setDownloading(true);
        try {
            const response = await axiosConfig.get(`${API_ENDPOINTS.REPORTS}/export?${buildQuery()}`, {
                responseType: "blob",
            });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement("a");
            link.href = url;
            link.setAttribute("download", `report_${isCustomRange ? "custom" : period}.xlsx`);
            document.body.appendChild(link);
            link.click();
            link.parentNode.removeChild(link);
            window.URL.revokeObjectURL(url);
            toast.success("Report downloaded successfully");
        } catch (error) {
            console.error("Download failed:", error);
            toast.error("Failed to download report");
        } finally {
            setDownloading(false);
        }
    };

    const incomeChartData = prepareIncomeLineChartData(report?.incomes || []);
    const expenseChartData = prepareIncomeLineChartData(report?.expenses || []);

    return (
        <Dashboard activeMenu="Reports">
            <div className="my-5 mx-auto">
                {/* Period selector + custom date range + download button */}
                <div className="flex items-center gap-2 mb-6 flex-wrap">
                    {PERIODS.map((p) => (
                        <button
                            key={p}
                            onClick={() => handlePeriodClick(p)}
                            className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-colors ${
                                !isCustomRange && period === p
                                    ? "bg-purple-800 text-white"
                                    : "bg-white text-gray-600 border border-gray-200 hover:border-purple-300"
                            }`}
                        >
                            {p}
                        </button>
                    ))}
                    <div className="flex items-center gap-2">
                        <input
                            type="date"
                            value={customStartDate}
                            onChange={(e) => setCustomStartDate(e.target.value)}
                            className={`border rounded-lg px-3 py-2 text-sm ${isCustomRange ? "border-purple-400" : "border-gray-200"}`}
                        />
                        <span className="text-gray-400 text-sm">to</span>
                        <input
                            type="date"
                            value={customEndDate}
                            onChange={(e) => setCustomEndDate(e.target.value)}
                            className={`border rounded-lg px-3 py-2 text-sm ${isCustomRange ? "border-purple-400" : "border-gray-200"}`}
                        />
                    </div>
                    <div className="ml-auto flex items-center gap-3">
                        {report && (
                            <span className="text-xs text-gray-500">
                                {moment(report.startDate).format("DD/MM/YY")} – {moment(report.endDate).format("DD/MM/YY")}
                            </span>
                        )}
                        <button
                            onClick={handleDownload}
                            disabled={downloading || !report}
                            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-purple-800 text-white hover:bg-purple-900 disabled:opacity-50 transition-colors"
                        >
                            <Download className="w-4 h-4" />
                            {downloading ? "Downloading…" : "Export Excel"}
                        </button>
                    </div>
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
