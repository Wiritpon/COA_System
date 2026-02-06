import { addToast, BreadcrumbItem, Breadcrumbs, Button, Card, CardBody, CardHeader, Dropdown, DropdownItem, DropdownMenu, DropdownTrigger, Tab, Tabs } from "@heroui/react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router";
import { client, fetcher } from "../../../../../client";
import { RoleCreateDto, RoleUpdateDto } from "../../../../../modules/core/applications/dtos/role.dto";
import { ZZBYFormFieldInput, ZZBYFormGeneratorWrapperProps, ZZBYFormWrapper } from "../../../../components/ZZBYForm";


export interface RoleFormProps {
    form: any;
    mode: "CREATE" | "EDIT";
}
export function RoleForm({ form, mode }: RoleFormProps) {

    return (
        <Tabs className="pt-3">
            <Tab key={'basic'} title="Basic Information" >
                <div className='grid grid-cols-1 gap-3'>
                    <div className="grid grid-cols-1 lg:grid-cols-2">
                        <Card>
                            <CardHeader>
                                Role Details
                            </CardHeader>
                            <CardBody className="flex flex-col gap-3">
                                <ZZBYFormFieldInput
                                    name="name"
                                    form={form}
                                    label="Role Name"
                                    placeholder="Enter role name"
                                />

                                <ZZBYFormFieldInput
                                    name="description"
                                    form={form}
                                    label="Description"
                                    placeholder="Enter description"
                                />

                            </CardBody>
                        </Card>
                    </div>
                </div>
            </Tab>
        </Tabs >
    )
}


export default function RoleEdit() {
    const routeParams = useParams();
    const navigate = useNavigate();

    const id = routeParams.id as string;
    const mode: "EDIT" | "CREATE" = id ? "EDIT" : "CREATE"
    let formProps: ZZBYFormGeneratorWrapperProps<any>
    let queryKey = mode === "EDIT" ? ['role', id] : ['roles']
    let entityName = "Role"
    let validatorsOnSubmit = mode === "EDIT" ? RoleUpdateDto : RoleCreateDto
    const itemQuery = useQuery({
        queryKey: queryKey,
        queryFn: () => mode === "EDIT" ? client.api.roles({ id: id }).get() : null,
        enabled: mode === "EDIT" && !!id
    })

    if (mode === "EDIT") {
        if (itemQuery.isLoading) {
            return <div className="p-3">Loading...</div>
        }

        if (itemQuery.error) {
            throw itemQuery.error
        }

        if (!itemQuery.data?.data) {
            return (
                <div className="p-3">
                    <div className="mb-4">Role not found</div>
                    <Button color="primary" onPress={() => window.history.back()}>
                        Back
                    </Button>
                </div>
            )
        }

        const roleData = itemQuery.data.data as any;
        formProps = {
            mode: mode,
            defaultValues: {
                name: roleData.name,
                description: roleData.description,
            },
            validators: {
                onSubmit: validatorsOnSubmit
            },
            apiSubmit: (value: any) => fetcher("/api/roles/:id", {
                method: "PUT",
                body: value as any,
                params: { id: id! }
            }),
            entityName: entityName,
            queryKey: queryKey,
            redirectEdit: (id: string) => navigate(`/backoffice/system/roles/${id}`)
        }

    } else {

        formProps = {
            mode: mode,
            defaultValues: {
                name: '',
                description: '',
            },
            validators: {
                onSubmit: validatorsOnSubmit
            },
            apiSubmit: (value: any) => fetcher("/api/roles", {
                method: "POST",
                body: value as any,
            }),
            entityName: entityName,
            queryKey: queryKey,
            redirectEdit: (id: string) => navigate(`/backoffice/system/roles/${id}`, { replace: true })
        }
    }

    const backRoute = '/backoffice/system/roles';
    return (
        <ZZBYFormWrapper formProps={formProps}>
            {(form) => (
                <div className="p-3 max-w-7xl mx-auto">
                    <div className="mb-3 flex justify-between items-end sticky top-0 z-20 bg-white/80 backdrop-blur-md py-3 -mt-3">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">{mode === "CREATE" ? "Create Role" : `Role Edit : ${id}`} </h1>
                            <Breadcrumbs size="sm" className="mt-1.5">
                                <BreadcrumbItem href="/backoffice/system">System</BreadcrumbItem>
                                <BreadcrumbItem href="/backoffice/system/roles">Roles</BreadcrumbItem>
                                {
                                    mode === "CREATE"
                                        ? <BreadcrumbItem>Create Role</BreadcrumbItem>
                                        : <BreadcrumbItem href={`/backoffice/system/roles/${id}`}>Role Edit : {id}</BreadcrumbItem>
                                }
                            </Breadcrumbs>

                        </div>

                        <div className="flex flex-row gap-3">
                            {(
                                <Dropdown>
                                    <DropdownTrigger>
                                        <Button isIconOnly variant="flat">
                                            <span className="text-lg font-bold">...</span>
                                        </Button>
                                    </DropdownTrigger>
                                    <DropdownMenu aria-label="Role Actions">
                                        {mode == "EDIT" ? (
                                            <DropdownItem
                                                key="delete"
                                                className="text-danger"
                                                color="danger"
                                                onPress={async () => {
                                                    if (confirm(`Are you sure you want to delete this ${entityName}?`)) {
                                                        const response = await fetcher("/api/roles/:id", {
                                                            method: "DELETE",
                                                            params: { id: id! }
                                                        });

                                                        if (response.status === 200) {
                                                            addToast({
                                                                title: "Success",
                                                                description: `${entityName} deleted successfully`,
                                                                color: "success",
                                                            })
                                                            navigate(backRoute);
                                                        } else if (response.status === 422) {
                                                            addToast({
                                                                title: "Error : Deletion Failed",
                                                                description: response.error?.value?.message || "Invalid request",
                                                                color: "danger",
                                                            })
                                                        } else {
                                                            addToast({
                                                                title: "Error",
                                                                description: `Failed to delete ${entityName}`,
                                                                color: "danger",
                                                            })
                                                        }
                                                    }
                                                }}
                                            >
                                                Delete
                                            </DropdownItem>
                                        ) : null}

                                        <DropdownItem
                                            key="cancel"
                                            onPress={() => navigate(backRoute)}
                                        >
                                            Cancel
                                        </DropdownItem>
                                    </DropdownMenu>
                                </Dropdown>
                            )}

                            <Button color="primary" onPress={() => form.handleSubmit()}>
                                Save
                            </Button>
                        </div>

                    </div>
                    <RoleForm form={form} mode={mode} />
                </div>
            )}
        </ZZBYFormWrapper>
    )

}
