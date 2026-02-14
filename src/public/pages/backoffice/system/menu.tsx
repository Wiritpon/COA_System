import { FiUsers, FiLock, FiBox, FiMenu, FiShield, FiKey, FiSettings, FiBarChart2, FiMail, FiActivity } from "react-icons/fi";
import { ModuleMenu } from "../../../../modules/config/domains/entities/menu.entity";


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
                route: "/backoffice/system/monitor",
                permissions: ["system:read"]
            },
            {
                key: "users",
                name: "Users",
                icon: FiUsers,
                route: "/backoffice/system/users",
                permissions: ["users:read"]
            },
            {
                key: "roles",
                name: "Roles",
                icon: FiShield,
                route: "/backoffice/system/roles",
                permissions: ["roles:read"]
            },
            {
                key: "permissions",
                name: "Permissions",
                icon: FiKey,
                route: "/backoffice/system/permissions",
                permissions: ["permissions:read"]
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
                        route: "/backoffice/system/config/smtp",
                        permissions: ["system-config:read"]
                    },
                    {
                        key: "modules",
                        name: "Modules",
                        icon: FiBox,
                        route: "/backoffice/system/config/modules",
                        permissions: ["system-module:read"]
                    }
                ]
            }
        ]
    }
}
