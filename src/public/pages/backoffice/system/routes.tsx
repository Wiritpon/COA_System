import { Route } from "react-router";
import UserIndex from "./users";
import UserEdit from "./users/edit";

export default function SystemRoutes() {


    return (
        <Route path="system">
            <Route index element={<h1>System</h1>} />
            <Route path="users" element={<UserIndex />} />
            <Route path="users/:id" element={<UserEdit />} />
            <Route path="users/create" element={<UserEdit />} />

            <Route path="roles" element={<h1>Roles</h1>} />
            <Route path="permissions" element={<h1>Permissions</h1>} />
        </Route>
    )
}