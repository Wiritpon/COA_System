import { FiUser, FiSettings, FiGrid } from "react-icons/fi";
import { ModuleMenu } from "../../../common/menu";

export default function MyWorkspaceMenu(): ModuleMenu {
    return {
        "key": "myworkspace",
        "name": "My Workspace",
        "description": "Manage your personal profile, settings, and workspace preferences.",
        "color": "emerald",
        "icon": FiGrid,
        "children": [
            {
                key: "profile",
                name: "Edit Profile",
                icon: FiUser,
                route: "/backoffice/myworkspace/profile"
            },
            {
                key: "settings",
                name: "Settings",
                icon: FiSettings,
                route: "/backoffice/myworkspace/settings"
            }
        ]
    }
}
