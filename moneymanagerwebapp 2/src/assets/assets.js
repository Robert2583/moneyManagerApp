import logo from "./logo.png";
import login_bg from "./login-bg.png";
import landing from "./landing.png";
import landing3 from "./landing3.png";
import loginimage from "./loginimage.png";
import login_image from "./login_image.png";
import {Coins, FunnelPlus, LayoutDashboard, List, User, Wallet} from "lucide-react";

export const assets = {
    logo,
    login_bg,
    landing,
    landing3,
    loginimage,
    login_image,
}

export const SIDE_BAR_DATA = [
    {
        id: "01",
        label: "Dashboard",
        icon: LayoutDashboard,
        path: "/dashboard",
    },
    {
        id: "02",
        label: "Category",
        icon: List,
        path: "/category",
    },
    {
        id: "03",
        label: "Income",
        icon: Wallet,
        path: "/income",
    },
    {
        id: "04",
        label: "Expense",
        icon: Coins,
        path: "/expense",
    },
    {
        id: "05",
        label: "Filters",
        icon: FunnelPlus,
        path: "/filter",
    },
    {
        id: "06",
        label: "Profile",
        icon: User,
        path: "/profile",
    },
];