import { FiMessageSquare } from "react-icons/fi";
import { ModuleMenu } from "../../../../modules/config/domains/entities/menu.entity";

export default function ChatMenu(): ModuleMenu {
    return {
        key: "chat",
        name: "AI Chat",
        icon: FiMessageSquare,
        description: "Chat with AI Assistant",
        children: [
            {
                key: "chat",
                name: "Chat",
                icon: FiMessageSquare,
                route: "/backoffice/chat",
                description: "Chat with AI Assistant"
            }
        ]
    }
}
