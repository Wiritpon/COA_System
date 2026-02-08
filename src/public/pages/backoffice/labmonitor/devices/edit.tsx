import { addToast, BreadcrumbItem, Breadcrumbs, Button, Card, CardBody, CardHeader, Dropdown, DropdownItem, DropdownMenu, DropdownTrigger, Select, SelectItem, Spinner } from "@heroui/react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router";
import { client, fetcher } from "../../../../../client";
import { DeviceCreateDTO, DeviceUpdateDTO } from "../../../../../modules/labmonitor/applications/dtos/device.dto";
import { ZZBYFormFieldInput, ZZBYFormGeneratorWrapperProps, ZZBYFormWrapper } from "../../../../components/ZZBYForm";
import { DeleteDropdownItem } from "../../../../components/Datatables/deleteDropdownItem";
import { DEVICE_CONNECTION_STATUS, DEVICE_DANGER_STATUS, DEVICE_STATUS } from "../../../../../modules/labmonitor/domains/valueObject";

export interface DeviceFormProps {
    form: any;
    mode: "CREATE" | "EDIT";
}

export function DeviceForm({ form, mode }: DeviceFormProps) {
    return (
        <div className='grid grid-cols-1 gap-3 pt-3'>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                <Card>
                    <CardHeader className="font-bold border-b border-divider">
                        Device Information
                    </CardHeader>
                    <CardBody className="flex flex-col gap-4 py-4">
                        <ZZBYFormFieldInput
                            name="name"
                            form={form}
                            label="Device Name"
                            placeholder="Enter device name"
                        />

                        <ZZBYFormFieldInput
                            name="description"
                            form={form}
                            label="Description"
                            placeholder="Enter description"
                        />
                    </CardBody>
                </Card>

                <Card>
                    <CardHeader className="font-bold border-b border-divider">
                        Status Configuration
                    </CardHeader>
                    <CardBody className="flex flex-col gap-4 py-4">
                        <form.Field
                            name="connection_status"
                            children={(field: any) => (
                                <Select
                                    label="Connection Status"
                                    placeholder="Select connection status"
                                    selectedKeys={[field.state.value]}
                                    onSelectionChange={(keys) => field.handleChange(Array.from(keys)[0])}
                                >
                                    {Object.values(DEVICE_CONNECTION_STATUS).map((status) => (
                                        <SelectItem key={status} textValue={status.toUpperCase()}>
                                            {status.toUpperCase()}
                                        </SelectItem>
                                    ))}
                                </Select>
                            )}
                        />

                        <form.Field
                            name="danger_status"
                            children={(field: any) => (
                                <Select
                                    label="Danger Status"
                                    placeholder="Select danger status"
                                    selectedKeys={[field.state.value]}
                                    onSelectionChange={(keys) => field.handleChange(Array.from(keys)[0])}
                                >
                                    {Object.values(DEVICE_DANGER_STATUS).map((status) => (
                                        <SelectItem key={status} textValue={status.toUpperCase()}>
                                            {status.toUpperCase()}
                                        </SelectItem>
                                    ))}
                                </Select>
                            )}
                        />

                        <form.Field
                            name="status"
                            children={(field: any) => (
                                <Select
                                    label="Device Status"
                                    placeholder="Select device status"
                                    selectedKeys={[field.state.value]}
                                    onSelectionChange={(keys) => field.handleChange(Array.from(keys)[0])}
                                >
                                    {Object.values(DEVICE_STATUS).map((status) => (
                                        <SelectItem key={status} textValue={status.toUpperCase()}>
                                            {status.toUpperCase()}
                                        </SelectItem>
                                    ))}
                                </Select>
                            )}
                        />
                    </CardBody>
                </Card>
            </div>
        </div>
    )
}

export default function DeviceEdit() {
    const routeParams = useParams();
    const navigate = useNavigate();

    const id = routeParams.id as string;
    const mode: "EDIT" | "CREATE" = id ? "EDIT" : "CREATE"
    let formProps: ZZBYFormGeneratorWrapperProps<any>
    let queryKey = mode === "EDIT" ? ['device', id] : ['devices']
    let entityName = "Device"
    let validatorsOnSubmit = mode === "EDIT" ? DeviceUpdateDTO : DeviceCreateDTO
    const itemQuery = useQuery({
        queryKey: queryKey,
        queryFn: () => mode === "EDIT" ? client.api.devices({ id: id }).get() : null,
        enabled: mode === "EDIT" && !!id
    })

    if (mode === "EDIT") {
        if (itemQuery.isLoading) {
            return <div className="p-10 text-center"><Spinner size="lg" /></div>
        }

        if (itemQuery.error) {
            throw itemQuery.error
        }

        if (!itemQuery.data?.data) {
            return (
                <div className="p-10 text-center">
                    <div className="mb-4 text-xl font-bold">Device not found</div>
                    <Button color="primary" onPress={() => navigate('/backoffice/labmonitor/devices')}>
                        Back to List
                    </Button>
                </div>
            )
        }

        const deviceData = itemQuery.data.data as any;
        formProps = {
            mode: mode,
            defaultValues: {
                name: deviceData.name,
                description: deviceData.description ?? '',
                connection_status: deviceData.connection_status,
                danger_status: deviceData.danger_status,
                status: deviceData.status,
                raw_id: deviceData.raw_id,
            },
            validators: {
                onSubmit: validatorsOnSubmit
            },
            apiSubmit: (value: any) => fetcher("/api/devices/:id", {
                method: "PUT",
                body: value as any,
                params: { id: id! },
                headers: {}
            }),
            entityName: entityName,
            queryKey: queryKey,
            redirectEdit: (id: string) => navigate(`/backoffice/labmonitor/devices/${id}`)
        }

    } else {
        formProps = {
            mode: mode,
            defaultValues: {
                name: '',
                description: '',
                connection_status: DEVICE_CONNECTION_STATUS.OFFLINE,
                danger_status: DEVICE_DANGER_STATUS.NORMAL,
                status: DEVICE_STATUS.ACTIVE,
                raw_id: null,
            },
            validators: {
                onSubmit: validatorsOnSubmit
            },
            apiSubmit: (value: any) => fetcher("/api/devices", {
                method: "POST",
                body: value as any,
                headers: {}
            }),
            entityName: entityName,
            queryKey: queryKey,
            redirectEdit: (id: string) => navigate(`/backoffice/labmonitor/devices/${id}`, { replace: true })
        }
    }

    const backRoute = '/backoffice/labmonitor/devices';
    return (
        <ZZBYFormWrapper formProps={formProps}>
            {(form) => (
                <div className="p-3 max-w-7xl mx-auto">
                    <div className="mb-3 flex justify-between items-end sticky top-0 z-20 bg-white/80 backdrop-blur-md py-3 -mt-3">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">{mode === "CREATE" ? "Create Device" : `Edit Device: ${itemQuery.data?.data?.name || id}`} </h1>
                            <Breadcrumbs size="sm" className="mt-1.5">
                                <BreadcrumbItem href="/backoffice/dashboard">Dashboard</BreadcrumbItem>
                                <BreadcrumbItem href="/backoffice/labmonitor/devices">Devices</BreadcrumbItem>
                                {
                                    mode === "CREATE"
                                        ? <BreadcrumbItem>Create</BreadcrumbItem>
                                        : <BreadcrumbItem>Edit</BreadcrumbItem>
                                }
                            </Breadcrumbs>
                        </div>

                        <div className="flex flex-row gap-3">
                            <Dropdown>
                                <DropdownTrigger>
                                    <Button isIconOnly variant="flat">
                                        <span className="text-lg font-bold">...</span>
                                    </Button>
                                </DropdownTrigger>
                                <DropdownMenu aria-label="Device Actions">
                                    {mode == "EDIT" ? DeleteDropdownItem({
                                        entityName: entityName,
                                        id: id,
                                        backRoute: backRoute,
                                        deleteFn: () => fetcher("/api/devices/:id", {
                                            method: "DELETE",
                                            params: { id: id! },
                                            headers: {},
                                            body: {}
                                        })
                                    }) : null}

                                    <DropdownItem
                                        key="cancel"
                                        onPress={() => navigate(backRoute)}
                                    >
                                        Cancel
                                    </DropdownItem>
                                </DropdownMenu>
                            </Dropdown>

                            <Button color="primary" onPress={() => form.handleSubmit()}>
                                Save Changes
                            </Button>
                        </div>
                    </div>
                    <DeviceForm form={form} mode={mode} />
                </div>
            )}
        </ZZBYFormWrapper>
    )
}
