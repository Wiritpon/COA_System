import { Link } from "@heroui/react";
import { createBrowserRouter } from "react-router";

export const router = createBrowserRouter([
    {
        path: "/",
        element: <>
            <div className="text-3xl">Hello World</div>
            <Link href="/login">Login</Link>
        </>,
    },
    {
        path: "/login",
        element: <>
            <div className="text-3xl">Login</div>
            <Link href="/">Home</Link>
        </>
    },
]);
