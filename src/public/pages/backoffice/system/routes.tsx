import { Route } from "react-router";
import UserIndex from "./users";

export default function SystemRoutes() {


    return (
        <Route path="system">
            <Route index element={<h1>System</h1>} />
            <Route path="users" element={<UserIndex />} />
            <Route path="roles" element={<h1>Roles</h1>} />
            <Route path="permissions" element={<h1>Permissions</h1>} />
        </Route>
    )
}