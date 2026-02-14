import { FiActivity, FiBox, FiDatabase, FiMail } from "react-icons/fi";
import { ModuleMenu } from "../../../../modules/config/domains/entities/menu.entity";

export default function LabMonitorMenu(): ModuleMenu {
    return {
        key: 'labmonitor',
        name: 'Lab Monitor',
        description: 'Track device status, sensor data, and manage automated alerts.',
        color: 'blue',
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
                key: 'email',
                name: 'Email Alerts',
                icon: FiMail,
                children: [
                    {
                        key: 'email-alert-settings',
                        name: 'Settings',
                        icon: FiDatabase,
                        route: '/backoffice/labmonitor/email-alert-settings'
                    },
                    {
                        key: 'email-alert-logs',
                        name: 'History',
                        icon: FiActivity,
                        route: '/backoffice/labmonitor/email-alert-logs'
                    }
                ]
            }
        ]
    }
}
