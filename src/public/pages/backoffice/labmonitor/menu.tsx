import { FiActivity, FiBox, FiDatabase } from "react-icons/fi";
import { ModuleMenu } from "../../../common/menu";

export default function LabMonitorMenu(): ModuleMenu {
    return {
        key: 'labmonitor',
        name: 'Lab Monitor',
        icon: FiActivity,
        children: [
            {
                key: 'dashboard',
                name: 'Dashboard',
                icon: FiActivity,
                route: '/backoffice/labmonitor'
            },
            {
                key: 'devices',
                name: 'Devices',
                icon: FiBox,
                route: '/backoffice/labmonitor/devices'
            },
            {
                key: 'sensor-data-raw',
                name: 'Raw Sensor Data',
                icon: FiDatabase,
                route: '/backoffice/labmonitor/sensor-data-raw'
            },
            {
                key: 'sensor-data',
                name: 'Sensor Data',
                icon: FiActivity,
                route: '/backoffice/labmonitor/sensor-data'
            },
            {
                key: 'email-alert-settings',
                name: 'Email Alert Settings',
                icon: FiDatabase,
                route: '/backoffice/labmonitor/email-alert-settings'
            }
        ]
    }
}
