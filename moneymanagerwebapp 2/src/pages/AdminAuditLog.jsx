import { useEffect, useState, useCallback } from "react";
import Dashboard from "../components/Dashboard.jsx";
import { useUser } from "../hooks/useUser.jsx";
import { Download, RefreshCw } from "lucide-react";
import axiosConfig from "../util/axiosConfig.jsx";
import { API_ENDPOINTS, BASE_URL } from "../util/apiEndpoints.js";
import toast from "react-hot-toast";

const ACTION_OPTIONS = [
    "LOGIN_SUCCESS", "LOGIN_FAILURE",
    "USER_CREATED", "USER_ACTIVATED", "USER_DEACTIVATED", "USER_REACTIVATED",
    "USER_ROLE_CHANGED", "USER_DELETED",
    "INCOME_CREATED", "INCOME_DELETED",
    "EXPENSE_CREATED", "EXPENSE_DELETED",
    "REPORT_EXPORTED", "PROFILE_UPDATED",
    "PASSWORD_RESET_REQUESTED", "PASSWORD_CHANGED",
];

const actionBadgeColor = (action) => {
    if (!action) return "bg-gray-100 text-gray-600";
    if (action.includes("FAILURE") || action.includes("DELETED") || action.includes("DEACTIVATED"))
        return "bg-red-100 text-red-700";
    if (action.includes("CREATED") || action.includes("ACTIVATED") || action.includes("SUCCESS") || action.includes("REACTIVATED"))
        return "bg-emerald-100 text-emerald-700";
    if (action.includes("CHANGED") || action.includes("UPDATED") || action.includes("ROLE"))
        return "bg-blue-100 text-blue-700";
    return "bg-gray-100 text-gray-600";
};

const AdminAuditLog = () => {
    useUser();

    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(false);
    const [exporting, setExporting] = useState(false);

    const [filters, setFilters] = useState({ from: "", to: "", action: "", actorId: "" });
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const PAGE_SIZE = 20;

    const fetchLogs = useCallback(async (pageNum = 0) => {
        setLoading(true);
        try {
            const params = { page: pageNum, size: PAGE_SIZE };
            if (filters.from) params.from = filters.from;
            if (filters.to) params.to = filters.to;
            if (filters.action) params.action = filters.action;
            if (filters.actorId) params.actorId = Number(filters.actorId);

            const res = await axiosConfig.get(API_ENDPOINTS.AUDIT_LOGS, { params });
            setLogs(res.data.content || []);
            setTotalPages(res.data.totalPages || 0);
            setPage(pageNum);
        } catch {
            toast.error("Failed to load audit logs");
        } finally {
            setLoading(false);
        }
    }, [filters]);

    useEffect(() => { fetchLogs(0); }, [fetchLogs]);

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
    };

    const handleExport = async () => {
        setExporting(true);
        try {
            const params = new URLSearchParams();
            if (filters.from) params.append("from", filters.from);
            if (filters.to) params.append("to", filters.to);
            if (filters.action) params.append("action", filters.action);
            if (filters.actorId) params.append("actorId", filters.actorId);

            const token = localStorage.getItem("token");
            const res = await fetch(
                `${BASE_URL}${API_ENDPOINTS.AUDIT_LOGS_EXPORT}?${params.toString()}`,
                { headers: { Authorization: `Bearer ${token}` } }
            );
            if (!res.ok) throw new Error("Export failed");
            const blob = await res.blob();
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `audit_logs_${new Date().toISOString().slice(0, 10)}.xlsx`;
            a.click();
            URL.revokeObjectURL(url);
        } catch {
            toast.error("Failed to export audit logs");
        } finally {
            setExporting(false);
        }
    };

    return (
        <Dashboard activeMenu="Audit Log">
            <div className="p-4 md:p-6">
                <div className="flex items-center justify-between mb-6">
                    <h1 className="text-xl font-semibold text-gray-800">Audit Log</h1>
                    <button
                        onClick={handleExport}
                        disabled={exporting}
                        className="flex items-center gap-2 px-4 py-2 text-sm bg-violet-600 text-white rounded-lg hover:bg-violet-700 disabled:opacity-50"
                    >
                        {exporting ? <RefreshCw size={15} className="animate-spin" /> : <Download size={15} />}
                        Export Excel
                    </button>
                </div>

                {/* Filters */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
                    <div>
                        <label className="text-xs text-gray-500 mb-1 block">From</label>
                        <input
                            type="date"
                            name="from"
                            value={filters.from}
                            onChange={handleFilterChange}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
                        />
                    </div>
                    <div>
                        <label className="text-xs text-gray-500 mb-1 block">To</label>
                        <input
                            type="date"
                            name="to"
                            value={filters.to}
                            onChange={handleFilterChange}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
                        />
                    </div>
                    <div>
                        <label className="text-xs text-gray-500 mb-1 block">Action</label>
                        <select
                            name="action"
                            value={filters.action}
                            onChange={handleFilterChange}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
                        >
                            <option value="">All actions</option>
                            {ACTION_OPTIONS.map(a => (
                                <option key={a} value={a}>{a.replace(/_/g, " ")}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="text-xs text-gray-500 mb-1 block">Actor ID</label>
                        <input
                            type="number"
                            name="actorId"
                            value={filters.actorId}
                            onChange={handleFilterChange}
                            placeholder="e.g. 3"
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
                        />
                    </div>
                </div>

                {/* ── Desktop table (md+) ── */}
                <div className="hidden md:block overflow-x-auto rounded-xl border border-gray-200 shadow-sm">
                    <table className="min-w-full divide-y divide-gray-200 text-sm">
                        <thead className="bg-gray-50">
                            <tr>
                                {["Timestamp", "Actor", "Role", "Action", "Description", "IP"].map(h => (
                                    <th key={h} className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">
                                        {h}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-100">
                            {loading ? (
                                <tr>
                                    <td colSpan={6} className="py-10 text-center text-gray-400">Loading...</td>
                                </tr>
                            ) : logs.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="py-10 text-center text-gray-400">No audit logs found</td>
                                </tr>
                            ) : logs.map(log => (
                                <tr key={log.id} className="hover:bg-gray-50">
                                    <td className="px-4 py-3 whitespace-nowrap text-gray-600 text-center">
                                        {log.timestamp ? new Date(log.timestamp).toLocaleString() : "—"}
                                    </td>
                                    <td className="px-4 py-3 whitespace-nowrap text-gray-800 text-center">
                                        {log.actorEmail || <span className="text-gray-400 italic">system</span>}
                                    </td>
                                    <td className="px-4 py-3 whitespace-nowrap text-center">
                                        {log.actorRole
                                            ? <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-700">{log.actorRole}</span>
                                            : "—"}
                                    </td>
                                    <td className="px-4 py-3 whitespace-nowrap text-center">
                                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${actionBadgeColor(log.action)}`}>
                                            {log.action?.replace(/_/g, " ")}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-gray-600 max-w-sm text-center" title={log.description}>
                                        {log.description || "—"}
                                    </td>
                                    <td className="px-4 py-3 whitespace-nowrap text-gray-500 text-center">
                                        {log.ipAddress || "—"}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* ── Mobile cards (< md) ── */}
                <div className="md:hidden space-y-3">
                    {loading ? (
                        <p className="text-center py-10 text-gray-400">Loading...</p>
                    ) : logs.length === 0 ? (
                        <p className="text-center py-10 text-gray-400">No audit logs found</p>
                    ) : logs.map(log => (
                        <div key={log.id} className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 space-y-2">
                            <div className="flex items-center justify-between gap-2">
                                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${actionBadgeColor(log.action)}`}>
                                    {log.action?.replace(/_/g, " ")}
                                </span>
                                <span className="text-xs text-gray-400">
                                    {log.timestamp ? new Date(log.timestamp).toLocaleString() : "—"}
                                </span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-xs font-medium text-gray-700 truncate">
                                    {log.actorEmail || <span className="italic text-gray-400">system</span>}
                                </span>
                                {log.actorRole && (
                                    <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-700 shrink-0">
                                        {log.actorRole}
                                    </span>
                                )}
                            </div>
                            {log.description && (
                                <p className="text-xs text-gray-600">{log.description}</p>
                            )}
                            {log.ipAddress && (
                                <p className="text-xs text-gray-400">IP: {log.ipAddress}</p>
                            )}
                        </div>
                    ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="flex items-center justify-between mt-4">
                        <p className="text-sm text-gray-500">
                            Page {page + 1} of {totalPages}
                        </p>
                        <div className="flex gap-2">
                            <button
                                onClick={() => fetchLogs(page - 1)}
                                disabled={page === 0}
                                className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg disabled:opacity-40 hover:bg-gray-50"
                            >
                                Previous
                            </button>
                            <button
                                onClick={() => fetchLogs(page + 1)}
                                disabled={page >= totalPages - 1}
                                className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg disabled:opacity-40 hover:bg-gray-50"
                            >
                                Next
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </Dashboard>
    );
};

export default AdminAuditLog;
