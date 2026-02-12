import { useNavigate, BrowserRouter, Route, Routes } from "react-router";
import AuthLayout from "./layouts/AuthLayout";
import Home from "./pages/Home";
import Login from "./pages/Login";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import DashboardLayout from "./layouts/DashboardLayout";
import ModuleSelection from "./pages/backoffice/ModuleSelection";
import SystemRoutes from "./pages/backoffice/system/routes";
import LabMonitorRoutes from "./pages/backoffice/labmonitor/routes";
import ConfigRoutes from "./pages/backoffice/config/routes";
import ProfileEdit from "./pages/backoffice/profile";
import { HeroUIProvider, ToastProvider } from "@heroui/react";
import { HealthCheckProvider } from "./providers/HealthCheckProvider";

const queryClient = new QueryClient();

function AppContent() {
    const navigate = useNavigate();

    return (
        <HeroUIProvider navigate={navigate}>
            <ToastProvider />
            <QueryClientProvider client={queryClient}>
                <HealthCheckProvider>
                    <Routes>
                        <Route path="/" element={<Home />} />
                        <Route element={<AuthLayout />}>
                            <Route path="/login" element={<Login />} />
                        </Route>
                        <Route path="backoffice" element={<ModuleSelection />} />
                        <Route path="backoffice" element={<DashboardLayout />}>
                            <Route path="profile" element={<ProfileEdit />} />
                            {SystemRoutes()}
                            {LabMonitorRoutes()}
                            {ConfigRoutes()}
                        </Route>
                    </Routes>
                </HealthCheckProvider>
            </QueryClientProvider>
        </HeroUIProvider>
    );
}

export function App() {
    return (
        <BrowserRouter>
            <AppContent />
        </BrowserRouter>
    )
}