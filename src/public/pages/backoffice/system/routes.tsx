import { Route } from "react-router";
import UserIndex from "./users";
import UserEdit from "./users/edit";
import RoleIndex from "./roles";
import RoleEdit from "./roles/edit";
import PermissionIndex from "./permissions";
import PermissionEdit from "./permissions/edit";

export default function SystemRoutes() {


    return (
        <Route path="system">
            <Route index element={<h1>System</h1>} />
            <Route path="users" element={<UserIndex />} />
            <Route path="users/:id" element={<UserEdit />} />
            <Route path="users/create" element={<UserEdit />} />

            <Route path="roles" element={<RoleIndex />} />
            <Route path="roles/:id" element={<RoleEdit />} />
            <Route path="roles/create" element={<RoleEdit />} />
            <Route path="permissions" element={<PermissionIndex />} />
            <Route path="permissions/:name" element={<PermissionEdit />} />
            <Route path="permissions/create" element={<PermissionEdit />} />
        </Route>
    )
}