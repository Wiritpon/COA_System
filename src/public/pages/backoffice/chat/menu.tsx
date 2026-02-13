import { FiMessageSquare } from "react-icons/fi";
import { ModuleMenu } from "../../../common/menu";

export default function ChatMenu(): ModuleMenu {
    return {
        key: "chat",
        name: "AI Chat",
        icon: FiMessageSquare,
        route: "/backoffice/chat",
        description: "Chat with AI Assistant"
    }
}
