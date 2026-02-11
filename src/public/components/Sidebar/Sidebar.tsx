import { useState } from "react";
import { motion, AnimatePresence, Variants } from "framer-motion";
import {
    FiHome, FiLayout, FiSettings, FiChevronsLeft, FiChevronsRight, FiCommand,
    FiChevronDown, FiLayers, FiActivity, FiBox,
    FiBarChart2, FiUsers, FiLock, FiFileText
} from "react-icons/fi";
import { Button, Dropdown, DropdownTrigger, DropdownMenu, DropdownItem, Tooltip } from "@heroui/react";
import { useSidebar } from "../../providers/SidebarProvider";
import { useLocation, useNavigate } from "react-router";
import { moduleMenus } from "../../config/moduleMenus";
import { useAppModuleStore } from "../../stores/useAppModuleStore";

const sidebarVariants: Variants = {
    open: {
        width: "240px",
        transition: {
            type: "tween",
            duration: 0.3,
            ease: "easeInOut"
        },
    },
    closed: {
        width: "64px",
        transition: {
            type: "tween",
            duration: 0.3,
            ease: "easeInOut"
        },
    },
};

const itemVariants: Variants = {
    open: {
        opacity: 1,
        width: "auto",
        display: "block",
        transition: {
            type: "tween",
            duration: 0.3,
            delay: 0.1 // Slight delay to let width expand first
        }
    },
    closed: {
        opacity: 0,
        width: 0,
        transition: {
            duration: 0.2 // Disappear faster than collapse
        },
        transitionEnd: {
            display: "none"
        }
    }
};


export default function Sidebar() {
    const { isOpen, toggle } = useSidebar();
    const { currentModuleKey, setModuleKey } = useAppModuleStore();
    const navigate = useNavigate();
    const currentItems = moduleMenus.find(m => m.key === currentModuleKey)?.children || moduleMenus[0].children;

    const route = useLocation();
    const handlePress = (item: any) => {
        if (item.route && location.pathname !== item.route) {
            navigate(item.route);
        }
    };


    return (
        <motion.aside
            initial="closed"
            animate={isOpen ? "open" : "closed"}
            variants={sidebarVariants}
            className="flex flex-col flex-shrink-0 h-screen overflow-hidden whitespace-nowrap bg-white text-gray-800 border-r border-gray-200"
        >
            {/* Module Switcher Dropdown */}
            <div className={`flex items-center h-14 mx-2 ${isOpen ? "px-2 justify-start" : "justify-center"}`}>
                <Dropdown placement="bottom-start">
                    <DropdownTrigger>
                        <div className={`flex items-center cursor-pointer rounded-lg hover:bg-gray-100 transition-colors ${isOpen ? "w-full p-2" : "justify-center p-2"}`}>
                            <div className="text-blue-600 flex-shrink-0">
                                {
                                    (() => {
                                        const Icon = moduleMenus.find(m => m.key === currentModuleKey)?.icon;
                                        return Icon ? <Icon size={20} /> : null;
                                    })()
                                }
                            </div>
                            <AnimatePresence>
                                {isOpen && (
                                    <motion.div
                                        initial={{ opacity: 0, width: 0 }}
                                        animate={{ opacity: 1, width: "auto" }}
                                        exit={{ opacity: 0, width: 0 }}
                                        className="flex items-center flex-1 ml-3 overflow-hidden"
                                    >
                                        <span className="font-bold text-lg whitespace-nowrap flex-1 text-left">
                                            {moduleMenus.find(m => m.key === currentModuleKey)?.name}
                                        </span>
                                        <div className="text-gray-400">
                                            <FiChevronDown size={16} />
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </DropdownTrigger>
                    <DropdownMenu
                        aria-label="Module Actions"
                        onAction={(key) => setModuleKey(key as string)}
                        selectedKeys={new Set([currentModuleKey])}
                        selectionMode="single"
                        items={moduleMenus}
                    >
                        {(module) => (
                            <DropdownItem key={module.key} startContent={<module.icon size={20} />}>
                                {module.name}
                            </DropdownItem>
                        )}
                    </DropdownMenu>
                </Dropdown>
            </div>

            <div className="flex flex-col flex-1 py-3 px-2">
                <nav className="w-full">
                    <ul className="flex flex-col gap-1 p-0 list-none">
                        {currentItems && currentItems.map((item) => (
                            <Tooltip
                                key={item.key}
                                content={item.name}
                                placement="right"
                                isDisabled={isOpen}
                                closeDelay={0}
                            >
                                <li onClick={() => handlePress(item)}
                                    className={`
                                        flex items-center cursor-pointer rounded-lg mx-2 transition-colors duration-200  
                                        ${isOpen ? "px-3 py-2 justify-start" : "p-2 justify-center"}
                                        ${route.pathname === item.route ? "bg-primary hover:bg-blue-500" : "text-gray-700 hover:bg-gray-100"}
                                    `}
                                >
                                    <item.icon size={20} className="flex-shrink-0" />
                                    <AnimatePresence mode="wait">
                                        {isOpen && (
                                            <motion.span
                                                variants={itemVariants}
                                                initial="closed"
                                                animate="open"
                                                exit="closed"
                                                className={`
                                                ml-3 overflow-hidden font-medium text-sm
                                                ${route.pathname === item.route ? "text-white hover:text-white" : ""}
                                                `}
                                            >
                                                {item.name}
                                            </motion.span>
                                        )}
                                    </AnimatePresence>
                                </li>
                            </Tooltip>
                        ))}
                    </ul>
                </nav>
            </div>

            {/* Sidebar Footer / Toggle */}
            <div className={`flex items-center h-14 ${isOpen ? "justify-end px-4" : "justify-center"}`}>
                <Button
                    isIconOnly
                    variant="light"
                    onPress={toggle}
                    aria-label="Toggle Sidebar"
                    size="sm"
                >
                    {isOpen ? <FiChevronsLeft size={20} /> : <FiChevronsRight size={20} />}
                </Button>
            </div>
        </motion.aside>
    );
}