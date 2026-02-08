import { Route } from "react-router";
import DeviceIndex from "./devices/index";
import DeviceEdit from "./devices/edit";

export default function LabMonitorRoutes() {
    return (
        <Route path="labmonitor">
            <Route path="devices">
                <Route index element={<DeviceIndex />} />
                <Route path="create" element={<DeviceEdit />} />
                <Route path=":id" element={<DeviceEdit />} />
            </Route>
        </Route>
    )
}
