import { BreadcrumbItem, Breadcrumbs, Button, Card, CardBody, CardHeader, Dropdown, DropdownItem, DropdownMenu, DropdownTrigger } from '@heroui/react'
import { useQuery } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router'
import { client, fetcher } from "../../../../../client"
import { DeviceSensorDataRawCreateDTO, DeviceSensorDataRawUpdateDTO } from "../../../../../modules/labmonitor/applications/dtos/device_sensor_data_raw.dto"
import { PROCESS_STATUS } from '../../../../../modules/labmonitor/domains/valueObject'
import { ZZBYFieldAutocomplete, ZZBYFieldSelect, ZZBYFormFieldInput, ZZBYFormWrapper, ZZBYFormGeneratorWrapperProps } from '../../../../components/ZZBYForm'
import { DeleteDropdownItem } from '../../../../components/Datatables/deleteDropdownItem'

import { ReactNode, useEffect, useState } from "react";

export function DeviceSensorDataRawForm({ form, isEdit }: { form: any, isEdit: boolean }) {
    const statusOptions = Object.values(PROCESS_STATUS).map(v => ({ label: v.toUpperCase(), value: v }));

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
                <CardHeader className="font-bold">Identification</CardHeader>
                <CardBody className="flex flex-col gap-3">
                    <ZZBYFormFieldInput
                        name="device_id"
                        form={form}
                        label="Device ID"
                        type="number"
                        isReadOnly={true}
                    />
                    <ZZBYFieldAutocomplete
                        name="device_name"
                        form={form}
                        label="Device Name"
                        isReadOnly={isEdit}
                        queryFn={(s) => client.api.devices.filter.post({ page: 1, limit: 100, filter: s ? [{ key: 'name', operator: 'ilike', value: s }] : [], sort: [], withAudit: false })}
                        mapFn={(item: any) => ({ label: item.name, value: item.name })}
                    />
                </CardBody>
            </Card>

            <Card>
                <CardHeader className="font-bold">Processing</CardHeader>
                <CardBody className="flex flex-col gap-3">
                    <ZZBYFieldSelect
                        name="process_status"
                        form={form}
                        label="Process Status"
                        isReadOnly={isEdit}
                        options={statusOptions}
                    />
                </CardBody>
            </Card>

            <div className="md:col-span-2">
                <Card>
                    <CardHeader className="font-bold">Payload (JSON)</CardHeader>
                    <CardBody>
                        <form.Field name="values">
                            {(field: any) => (
                                <textarea
                                    className={`w-full h-40 p-3 border rounded-lg font-mono text-sm ${isEdit ? 'bg-gray-50' : ''}`}
                                    value={field.state.value}
                                    readOnly={isEdit}
                                    onChange={(e) => field.handleChange(e.target.value)}
                                />
                            )}
                        </form.Field>
                    </CardBody>
                </Card>
            </div>
        </div>
    )
}

export default function DeviceSensorDataRawEdit() {
    const { id } = useParams()
    const navigate = useNavigate()
    const isEdit = id !== undefined && id !== 'create'
    const entityName = "Raw Sensor Data"
    const queryKey = ['device-sensor-data-raw', id]
    const backRoute = '/backoffice/labmonitor/sensor-data-raw'

    const itemQuery = useQuery({
        queryKey: queryKey,
        queryFn: () => isEdit ? client.api["device-sensor-data-raw"]({ id: Number(id) }).get() : null,
        enabled: isEdit
    })

    if (isEdit && itemQuery.isLoading) return <div className="p-3">Loading...</div>

    const formProps: ZZBYFormGeneratorWrapperProps<any> = isEdit ? {
        mode: "EDIT",
        defaultValues: {
            ...itemQuery.data?.data,
            values: JSON.stringify(itemQuery.data?.data?.values, null, 2)
        } as any,
        validators: {
            onSubmit: DeviceSensorDataRawUpdateDTO
        },
        apiSubmit: (value: any) => {
            let parsedValues = value.values;
            try {
                parsedValues = typeof value.values === 'string' ? JSON.parse(value.values) : value.values;
            } catch (e) {
                // if invalid json, we might want to alert here, but usually DTO or backend will catch
            }
            return fetcher("/api/device-sensor-data-raw/:id", {
                method: "PUT",
                body: { ...value, values: parsedValues },
                params: { id: id! },
                headers: {}
            })
        },
        entityName,
        queryKey: ['device-sensor-data-raw'],
        redirectEdit: (id: string) => navigate(`/backoffice/labmonitor/sensor-data-raw/${id}`)
    } : {
        mode: "CREATE",
        defaultValues: {
            device_id: 0,
            device_name: '',
            process_status: PROCESS_STATUS.PENDING,
            values: '{}'
        },
        validators: {
            onSubmit: DeviceSensorDataRawCreateDTO
        },
        apiSubmit: (value: any) => {
            let parsedValues = value.values;
            try {
                parsedValues = typeof value.values === 'string' ? JSON.parse(value.values) : value.values;
            } catch (e) {
                // fallback or let backend catch
            }
            return fetcher("/api/device-sensor-data-raw", {
                method: "POST",
                body: { ...value, values: parsedValues },
                headers: {}
            })
        },
        entityName,
        queryKey: ['device-sensor-data-raw'],
        redirectEdit: (id: string) => navigate(`/backoffice/labmonitor/sensor-data-raw/${id}`, { replace: true })
    }

    return (
        <ZZBYFormWrapper formProps={formProps}>
            {(form) => (
                <div className="p-3 max-w-7xl mx-auto">
                    <div className="mb-3 flex justify-between items-end sticky top-0 z-20 bg-white/80 backdrop-blur-md py-3 -mt-3">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
                                {isEdit ? `View Raw Data: #${id}` : 'Create Raw Data'}
                            </h1>
                            <Breadcrumbs size="sm" className="mt-1.5">
                                <BreadcrumbItem href="/backoffice/dashboard">Dashboard</BreadcrumbItem>
                                <BreadcrumbItem href="/backoffice/labmonitor/sensor-data-raw">Raw Sensor Data</BreadcrumbItem>
                                <BreadcrumbItem>{isEdit ? 'Edit' : 'Create'}</BreadcrumbItem>
                            </Breadcrumbs>
                        </div>

                        <div className="flex gap-3">
                            <Dropdown>
                                <DropdownTrigger>
                                    <Button isIconOnly>
                                        <span className="text-lg font-bold">...</span>
                                    </Button>
                                </DropdownTrigger>
                                <DropdownMenu aria-label="Actions">
                                    {isEdit ? DeleteDropdownItem({
                                        entityName,
                                        id: id!,
                                        backRoute,
                                        deleteFn: () => fetcher("/api/device-sensor-data-raw/:id", {
                                            method: "DELETE",
                                            params: { id: id! },
                                            headers: {},
                                            body: {}
                                        })
                                    }) : null}
                                    <DropdownItem key="cancel" onPress={() => navigate(backRoute)}>
                                        Cancel
                                    </DropdownItem>
                                </DropdownMenu>
                            </Dropdown>

                            {!isEdit && (
                                <Button color="primary" onPress={() => form.handleSubmit()}>
                                    Save
                                </Button>
                            )}
                        </div>
                    </div>

                    <DeviceSensorDataRawForm form={form} isEdit={isEdit} />
                </div>
            )}
        </ZZBYFormWrapper>
    )
}
