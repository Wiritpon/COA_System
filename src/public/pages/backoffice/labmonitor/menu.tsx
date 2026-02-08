import { FiActivity, FiBox } from "react-icons/fi";
import { ModuleMenu } from "../../../common/menu";

export default function LabMonitorMenu(): ModuleMenu {
    return {
        key: 'labmonitor',
        name: 'Lab Monitor',
        icon: FiActivity,
        children: [
            {
                key: 'devices',
                name: 'Devices',
                icon: FiBox,
                route: '/backoffice/labmonitor/devices'
            }
        ]
    }
}
