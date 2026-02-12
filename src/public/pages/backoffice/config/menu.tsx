import { FiSettings, FiMail } from "react-icons/fi";
import { ModuleMenu } from "../../../common/menu";

export default function ConfigMenu(): ModuleMenu {
    return {
        "key": "config",
        "name": "Configuration",
        "description": "Global settings, email configurations, and system-wide preferences.",
        "color": "amber",
        "icon": FiSettings,
        "children": [
            {
                key: "smtp",
                name: "SMTP Settings",
                icon: FiMail,
                route: "/backoffice/config/smtp"
            }
        ]
    }
}
