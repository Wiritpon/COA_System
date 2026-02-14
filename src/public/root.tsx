import { useNavigate, BrowserRouter, Route, Routes } from "react-router";
import AuthLayout from "./layouts/AuthLayout";
import Home from "./pages/Home";
import Login from "./pages/Login";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import DashboardLayout from "./layouts/DashboardLayout";
import ModuleSelection from "./pages/backoffice/ModuleSelection";
import SystemRoutes from "./pages/backoffice/system/routes";
import LabMonitorRoutes from "./pages/backoffice/labmonitor/routes";
import MyWorkspaceRoutes from "./pages/backoffice/myworkspace/routes";
import ChatRoutes from "./pages/backoffice/chat/routes";
import ProfileEdit from "./pages/backoffice/profile";
import { HeroUIProvider, ToastProvider } from "@heroui/react";
import { HealthCheckProvider } from "./providers/HealthCheckProvider";
import AppLayout from "./layouts/AppLayout";
import { CurrentUserProvider } from "./providers/CurrentUserProvider";

const queryClient = new QueryClient();

function AppContent() {
    const navigate = useNavigate();

    return (
        <HeroUIProvider navigate={navigate}>
            <ToastProvider />
            <QueryClientProvider client={queryClient}>
                <HealthCheckProvider>
                    <CurrentUserProvider>
                        <Routes>
                            <Route path="/" element={<Home />} />
                            <Route element={<AuthLayout />}>
                                <Route path="/login" element={<Login />} />
                            </Route>
                            <Route path="backoffice">
                                <Route element={<AppLayout />}>
                                    <Route path="" index element={<ModuleSelection />} />
                                </Route>

                                <Route element={<DashboardLayout />}>
                                    <Route path="profile" element={<ProfileEdit />} />
                                    {MyWorkspaceRoutes()}
                                    {SystemRoutes()}
                                    {LabMonitorRoutes()}
                                    {ChatRoutes()}
                                </Route>
                            </Route>
                        </Routes>
                    </CurrentUserProvider>
                </HealthCheckProvider>
            </QueryClientProvider>
        </HeroUIProvider >
    );
}

export function App() {
    return (
        <BrowserRouter>
            <AppContent />
        </BrowserRouter>
    )
}