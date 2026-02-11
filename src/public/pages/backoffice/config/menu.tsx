import { FiSettings, FiMail } from "react-icons/fi";
import { ModuleMenu } from "../../../common/menu";

export default function ConfigMenu(): ModuleMenu {
    return {
        "key": "config",
        "name": "Configuration",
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
