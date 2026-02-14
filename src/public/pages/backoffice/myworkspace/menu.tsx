import { FiGrid, FiUser } from "react-icons/fi";
import { ModuleMenu } from "../../../../modules/config/domains/entities/menu.entity";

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
            }
        ],
        permissions: ['self'],
    }
}
