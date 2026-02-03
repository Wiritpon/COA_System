import { FiUsers, FiLock, FiBox, FiMenu, FiShield, FiKey, FiSettings, FiBarChart2 } from "react-icons/fi";

export default function SystemMenu() {
    return {
        "key": "system",
        "name": "System",
        "icon": FiSettings,
        "children": [
            {
                key: "dashboard",
                name: "Dashboard",
                icon: FiBarChart2,
                route: "/backoffice/system"
            },
            {
                key: "users",
                name: "Users",
                icon: FiUsers,
                route: "/backoffice/system/users"
            },
            {
                key: "roles",
                name: "Roles",
                icon: FiShield,
                route: "/backoffice/system/roles"
            },
            {
                key: "permissions",
                name: "Permissions",
                icon: FiKey,
                route: "/backoffice/system/permissions"
            },
        ]
    }
}