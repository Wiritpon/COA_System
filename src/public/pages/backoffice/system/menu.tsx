import { FiUsers, FiLock, FiBox, FiMenu, FiShield, FiKey, FiSettings, FiBarChart2, FiLayers, FiFileText, FiMail } from "react-icons/fi";
import { ModuleMenu } from "../../../common/menu";



export default function SystemMenu(): ModuleMenu {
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
            {
                key: "configuration",
                name: "Configuration",
                icon: FiSettings,
                children: [
                    {
                        key: "smtp",
                        name: "SMTP Settings",
                        icon: FiMail,
                        route: "/backoffice/config/smtp"
                    }
                ]
            },
            {
                key: "system-tools",
                name: "System Tools",
                icon: FiLayers,
                children: [
                    {
                        key: "logs",
                        name: "System Logs",
                        icon: FiFileText,
                        route: "/backoffice/system/logs"
                    },
                    {
                        key: "settings",
                        name: "Settings",
                        icon: FiSettings,
                        route: "/backoffice/system/settings"
                    }
                ]
            },
        ]
    }
}