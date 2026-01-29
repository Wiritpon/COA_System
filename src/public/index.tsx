import React from "react";
import ReactDOM from "react-dom/client";
import { createBrowserRouter, Link } from "react-router";
import { RouterProvider } from "react-router/dom";
import { HeroUIProvider } from "@heroui/react";

const router = createBrowserRouter([
    {
        path: "/",
        element: <>
            <div className="text-3xl">Hello World</div>
            <Link to="/login">Login</Link>
        </>,
    },
    {
        path: "/login",
        element: <>
            <div className="text-3xl">Login</div>
            <Link to="/">Home</Link>
        </>
    },
]);

const root = document.getElementById("root");

ReactDOM.createRoot(root!).render(
    <HeroUIProvider>
        <RouterProvider router={router} />
    </HeroUIProvider>,
);
