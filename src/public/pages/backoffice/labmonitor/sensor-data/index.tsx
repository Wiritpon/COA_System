import { BreadcrumbItem, Breadcrumbs, Button, Chip } from '@heroui/react'
import { client } from '../../../../../client'
import { TFilterOperator, TPaginateQueryForm, TSortOrder } from '../../../../../common/types'
import { DeviceSensorDataEntity } from "../../../../../modules/labmonitor/domains/entities/device_sensor_data.entity"
import { FilterFormDefs } from '../../../../components/Datatables/filterForm'
import { EntityColumn, GenericDataTable } from '../../../../components/Datatables/zzbyDatatable'
import { DEVICE_SENSOR_DATA_TYPE, DEVICE_SENSOR_TYPE } from '../../../../../modules/labmonitor/domains/valueObject'
import { useNavigate } from 'react-router'

export default function DeviceSensorDataIndex() {
    const colDefs: EntityColumn<DeviceSensorDataEntity>[] = [
        {
            key: "id",
            header: "ID",
            cell: (info) => <span className="font-mono text-blue-600 font-medium">#{info.getValue()}</span>,
        },
        {
            key: "device_name",
            header: "Device Name",
            meta: { isTitle: true },
            cell: (info) => <span className="font-medium text-gray-900">{info.getValue()}</span>,
        },
        {
            key: "sensor_id",
            header: "Sensor ID",
            cell: (info) => <span className="font-mono text-gray-600">{info.getValue()}</span>,
        },
        {
            key: "sensor_type",
            header: "Type",
            cell: (info) => <Chip size="sm" variant="flat">{info.getValue()}</Chip>,
        },
        {
            key: "sensor_data_type",
            header: "Data Type",
            cell: (info) => <Chip size="sm" variant="dot" color="primary">{info.getValue()}</Chip>,
        },
        {
            key: "process_value_number",
            header: "Value (Num)",
            cell: (info) => <span className="font-mono">{info.getValue() ?? '-'}</span>,
        },
        {
            key: "process_value_text",
            header: "Value (Text)",
            cell: (info) => <span className="text-gray-600 italic">{info.getValue() ?? '-'}</span>,
        },
        {
            key: "sensor_timestamp",
            header: "Timestamp",
            cell: (info) => <span className="text-gray-500">{new Date(info.getValue()).toLocaleString()}</span>,
        },
    ]

    const defaultFilter: TPaginateQueryForm<DeviceSensorDataEntity> = {
        page: 1,
        limit: 20,
        withAudit: true,
        filter: {
            device_name: {
                key: 'device_name' as keyof DeviceSensorDataEntity,
                operator: 'ilike' as TFilterOperator,
                value: ''
            },
        },
        sort: [{ key: 'id', order: 'desc' as TSortOrder }]
    }

    const filterForm: FilterFormDefs[] = [
        {
            widget: 'text',
            label: 'Device Name',
            name: 'device_name'
        },
    ]

    const navigate = useNavigate()
    return (
        <div className="p-3 max-w-7xl mx-auto">
            <div className="mb-3 flex justify-between items-end sticky top-0 z-20 bg-white/80 backdrop-blur-md py-3 -mt-3">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Processed Sensor Data</h1>
                    <Breadcrumbs size="sm" className="mt-1.5">
                        <BreadcrumbItem href="/backoffice/dashboard">Dashboard</BreadcrumbItem>
                        <BreadcrumbItem href="/backoffice/labmonitor/sensor-data">Sensor Data</BreadcrumbItem>
                    </Breadcrumbs>
                </div>
                <Button color="primary" onPress={() => navigate('/backoffice/labmonitor/sensor-data/create')}>
                    Add Manual Data
                </Button>
            </div>
            <GenericDataTable<DeviceSensorDataEntity>
                queryKey={['device-sensor-data']}
                queryFn={client.api["device-sensor-data"].filter.post}
                viewRoute="/backoffice/labmonitor/sensor-data/:id"
                colDefs={colDefs}
                defaultFilter={defaultFilter}
                filterFormDefs={filterForm}
            />
        </div>
    )
}
