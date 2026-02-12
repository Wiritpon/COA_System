import { Outlet } from "react-router";
import { SidebarProvider } from "../providers/SidebarProvider";


import { Navbar, NavbarBrand, NavbarContent, Button } from "@heroui/react";
import Sidebar from "../components/Sidebar/Sidebar";
import UserDropdown from "../components/UserDropdown";
import { useSidebar } from "../providers/SidebarProvider";
import { FiMenu } from "react-icons/fi";
import { HealthStatus } from "../components/HealthStatus";

function NavbarComponent() {
    const { isOpen, toggle } = useSidebar();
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
                <NavbarBrand>
                    <h1 className="text-xl font-semibold text-gray-800">Application</h1>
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
