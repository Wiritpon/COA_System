import { FiMessageSquare } from "react-icons/fi";
import { IModuleMeta } from "../config/domains/entities/module.meta";

export const AIMeta: IModuleMeta = {
    key: "chat",
    name: "AI Chat",
    description: "Chat with AI Assistant",
    version: "1.0.0",
    icon: FiMessageSquare,
    menu: () => ({
        key: "chat",
        name: "AI Chat",
        icon: FiMessageSquare,
        description: "Chat with AI Assistant",
        children: [
            {
                key: "simple-chat",
                name: "Simple Chat",
                icon: FiMessageSquare,
                route: "/backoffice/chat/simple",
                description: "Simple Chat with AI Assistant"
            }
        ]
    })
};
