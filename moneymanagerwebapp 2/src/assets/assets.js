import logo from "./logo.png";
import login_bg from "./login-bg.png";
import landing from "./landing.png";
import landing3 from "./landing3.png";
import loginimage from "./loginimage.png";
import login_image from "./login_image.png";
import {Coins, FunnelPlus, LayoutDashboard, List, BarChart2, Users, User, Wallet, ClipboardList} from "lucide-react";

export const assets = {
    logo,
    login_bg,
    landing,
    landing3,
    loginimage,
    login_image,
}

const ALL_SIDEBAR_ITEMS = [
    { id: "01", label: "Dashboard", icon: LayoutDashboard, path: "/dashboard", roles: ["STAFF", "MANAGER", "ADMIN"] },
    { id: "02", label: "Category",  icon: List,            path: "/category",  roles: ["ADMIN"] },
    { id: "03", label: "Income",    icon: Wallet,          path: "/income",    roles: ["STAFF", "ADMIN"] },
    { id: "04", label: "Expense",   icon: Coins,           path: "/expense",   roles: ["STAFF", "ADMIN"] },
    { id: "05", label: "Filters",   icon: FunnelPlus,      path: "/filter",    roles: ["STAFF", "MANAGER", "ADMIN"] },
    { id: "06", label: "Reports",   icon: BarChart2,       path: "/reports",   roles: ["MANAGER", "ADMIN"] },
    { id: "07", label: "Users",     icon: Users,           path: "/admin/users",  roles: ["ADMIN"] },
    { id: "08", label: "Audit Log", icon: ClipboardList,   path: "/admin/audit",  roles: ["ADMIN"] },
    { id: "09", label: "Profile",   icon: User,            path: "/profile",      roles: ["STAFF", "MANAGER", "ADMIN"] },
];

export const getSidebarItems = (role) =>
    ALL_SIDEBAR_ITEMS.filter((item) => item.roles.includes(role));

// kept for any legacy import — returns all items
export const SIDE_BAR_DATA = ALL_SIDEBAR_ITEMS;