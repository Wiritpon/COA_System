import { FiUsers, FiLock, FiBox, FiMenu, FiShield, FiKey, FiSettings, FiBarChart2, FiMail, FiActivity } from "react-icons/fi";
import { ModuleMenu } from "../../../common/menu";



export default function SystemMenu(): ModuleMenu {
    return {
        "key": "system",
        "name": "System",
        "description": "Configure users, roles, permissions, and monitor system health.",
        "color": "purple",
        "icon": FiSettings,
        "children": [
            {
                key: "dashboard",
                name: "Dashboard",
                icon: FiBarChart2,
                route: "/backoffice/system"
            },
            {
                key: "monitor",
                name: "System Monitor",
                icon: FiActivity,
                route: "/backoffice/system/monitor"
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
                        route: "/backoffice/system/config/smtp"
                    },
                    {
                        key: "modules",
                        name: "Modules",
                        icon: FiBox,
                        route: "/backoffice/system/config/modules"
                    }
                ]
            }
        ]
    }
}
