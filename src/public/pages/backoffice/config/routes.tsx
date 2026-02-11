import { Route } from "react-router";
import SMTPConfig from "./smtp";

export default function ConfigRoutes() {
    return (
        <Route path="config">
            <Route path="smtp" element={<SMTPConfig />} />
        </Route>
    )
}
