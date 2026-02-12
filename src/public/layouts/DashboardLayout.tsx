import { Outlet, useNavigate } from "react-router";
import { SidebarProvider } from "../providers/SidebarProvider";


import { Navbar, NavbarBrand, NavbarContent, Button, Dropdown, DropdownTrigger, DropdownMenu, DropdownItem } from "@heroui/react";
import Sidebar from "../components/Sidebar/Sidebar";
import UserDropdown from "../components/UserDropdown";
import { useSidebar } from "../providers/SidebarProvider";
import { FiMenu, FiGrid, FiChevronDown } from "react-icons/fi";
import { HealthStatus } from "../components/HealthStatus";
import { useAppModuleStore } from "../stores/useAppModuleStore";

function NavbarComponent() {
    const { isOpen, toggle } = useSidebar();
    const navigate = useNavigate();
    const { moduleMenus, setModuleKey } = useAppModuleStore();

    return (
        <Navbar isBordered maxWidth="full" className="bg-white border-b border-gray-200">
            <NavbarContent justify="start">
                {!isOpen && (
                    <Button
                        isIconOnly
                        variant="light"
                        onPress={toggle}
                        size="sm"
                        className="mr-2"
                        aria-label="Open Sidebar"
                    >
                        <FiMenu size={20} />
                    </Button>
                )}
                <NavbarBrand className="gap-4">
                    <div
                        className="flex items-center gap-2.5 cursor-pointer hover:opacity-80 transition-opacity"
                        onClick={() => navigate("/backoffice")}
                    >
                        <div className="p-2 rounded-xl bg-primary-600 text-white shadow-sm shadow-primary-200">
                            <FiGrid size={20} />
                        </div>
                        <h1 className="text-xl font-black text-slate-800 tracking-tighter">ZZBY</h1>
                    </div>

                    <div className="h-6 w-px bg-gray-200 mx-2 hidden sm:block" />
                    {/* 
                    <Dropdown placement="bottom-start" className="min-w-[240px]">
                        <DropdownTrigger>
                            <Button
                                variant="light"
                                className="h-9 px-3 gap-2 text-slate-600 font-bold hover:bg-slate-50 border-none"
                                endContent={<FiChevronDown size={14} className="text-slate-400" />}
                            >
                                <span className="text-xs uppercase tracking-wider">Applications</span>
                            </Button>
                        </DropdownTrigger>
                        <DropdownMenu
                            className="p-2"
                            onAction={(key) => {
                                const mod = moduleMenus.find(m => m.key === key);
                                if (mod) {
                                    const targetPath = mod.children?.[0]?.route || mod.route || "/backoffice";
                                    setModuleKey(mod.key);
                                    navigate(targetPath);
                                }
                            }}
                        >
                            {moduleMenus.map((mod) => (
                                <DropdownItem
                                    key={mod.key}
                                    startContent={
                                        <div className="p-2 rounded-lg bg-slate-50 text-primary-500">
                                            <mod.icon size={18} />
                                        </div>
                                    }
                                    description={mod.description}
                                    className="py-3"
                                    textValue={mod.name}
                                >
                                    <span className="font-bold text-slate-700">{mod.name}</span>
                                </DropdownItem>
                            ))}
                        </DropdownMenu>
                    </Dropdown> */}
                </NavbarBrand>
            </NavbarContent>
            <NavbarContent justify="end">
                <HealthStatus />
                <UserDropdown />
            </NavbarContent>
        </Navbar>
    )
}

function DashboardLayoutContent() {
    return (
        <div className="flex h-screen overflow-hidden">
            {/* Sidebar is a flex item. When it expands/contracts, the sibling div will adjust. */}
            <Sidebar />

            <div className="flex flex-col flex-1 min-w-0">
                <NavbarComponent />
                <div className="flex-1 overflow-auto p-4">
                    <Outlet />
                </div>
            </div>
        </div>
    )
}

export default function DashboardLayout() {
    return (
        <SidebarProvider>
            <DashboardLayoutContent />
        </SidebarProvider>
    )
}
