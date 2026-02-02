import React from "react";
import ReactDOM from "react-dom/client";
import { createBrowserRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import { HeroUIProvider } from "@heroui/react";
import { router } from "./router";

const root = document.getElementById("root");

ReactDOM.createRoot(root!).render(
    <HeroUIProvider>
        <RouterProvider router={router} />
    </HeroUIProvider>,
);
