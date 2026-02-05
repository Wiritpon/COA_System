import { addToast, BreadcrumbItem, Breadcrumbs, Button, Card, CardBody, CardHeader, Checkbox, CheckboxGroup, Input, Tab, Tabs, useToast } from "@heroui/react";
import { useForm } from "@tanstack/react-form";
import { QueryClient, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router";
import { client, fetcher } from "../../../../../client";
import { RoleResponseDto } from "../../../../../modules/core/applications/dtos/role.dto";
import { UserWithRolesResponseDto } from "../../../../../modules/core/applications/dtos/user.agg.dto";
import { UserUpdateDtoWithRoles } from "../../../../../modules/core/applications/dtos/user.dto";

export interface UserFormProps {
    form: any;
    rolelist: RoleResponseDto[];
}
export interface ZZBYFormInputProps {
    form: any
    name: string
    label: string
    placeholder: string
    type?: string
    isReadOnly?: boolean
}
export function ZZBYFormInput({ form, name, label, placeholder, type = 'text', isReadOnly = false }: ZZBYFormInputProps) {

    const getMessage = (field: any) => {
        if (field.state.meta.errors)
            return field.state.meta.errors[0]?.message ?? ''
        return ''
    }

    const getIsInvalid = (field: any) => {
        return field.state.meta.isTouched && !!field.state.meta.errors.length
    }

    return (
        <form.Field
            name={name}
            children={(field: any) => (
                <Input
                    isReadOnly={isReadOnly}
                    label={label}
                    placeholder={placeholder}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    type={type}
                    isInvalid={getIsInvalid(field)}
                    errorMessage={getMessage(field)} />

            )}
        />
    )
}

export function UserForm({ form, rolelist = [] }: UserFormProps) {

    return (
        <Tabs className="pt-3">
            <Tab key={'basic'} title="Basic Information" >
                <div className='grid grid-cols-1 gap-3'>
                    <div className="grid grid-cols-1 lg:grid-cols-2">
                        <Card>
                            <CardHeader>
                                Login Information
                            </CardHeader>
                            <CardBody className="flex flex-col gap-3">
                                <ZZBYFormInput
                                    name="username"
                                    form={form}
                                    label="Username"
                                    placeholder="Enter username"
                                    isReadOnly={true}
                                />

                                <ZZBYFormInput
                                    name="email"
                                    form={form}
                                    label="Email"
                                    placeholder="Enter email" />

                                <ZZBYFormInput
                                    name="password"
                                    form={form}
                                    label="Password"
                                    placeholder="Enter password"
                                    type="password" />

                                <ZZBYFormInput
                                    name="password_confirmation"
                                    form={form}
                                    label="Confirm Password"
                                    placeholder="Confirm password"
                                    type="password" />

                            </CardBody>
                        </Card>
                    </div>
                    <div className="grid grid-cols-1 lg:grid-cols-2">
                        <Card>
                            <CardHeader>
                                Role Information
                            </CardHeader>
                            <CardBody className="flex flex-col gap-3">
                                <form.Field name="roles">
                                    {(field: any) => {
                                        const selectedIds = (field.state.value as number[] || []).map(id => id.toString());
                                        return (
                                            <CheckboxGroup
                                                label="Select Roles"
                                                value={selectedIds}
                                                onValueChange={(values) => {
                                                    field.handleChange(values.map(v => Number(v)));
                                                }}
                                                isInvalid={field.state.meta.isTouched && !!field.state.meta.errors.length}
                                                errorMessage={field.state.meta.isTouched && field.state.meta.errors[0]?.toString()}
                                            >
                                                {rolelist.map((role: RoleResponseDto) => (
                                                    <Checkbox key={role.id} value={role.id.toString()}>
                                                        {role.name}
                                                    </Checkbox>
                                                ))}
                                            </CheckboxGroup>
                                        );
                                    }}
                                </form.Field>
                            </CardBody>
                        </Card>
                    </div>
                </div>
            </Tab>
        </Tabs >
    )
}

interface UserEditContainerProps {
    id: string;
    userData: UserWithRolesResponseDto;
    rolelist: RoleResponseDto[];
    apiSubmit: (value: UserUpdateDtoWithRoles) => Promise<any>;
}

function UserEditContainer({ id, userData, rolelist, apiSubmit }: UserEditContainerProps) {

    const queryClient = useQueryClient()
    const navigate = useNavigate();

    const form = useForm({
        defaultValues: {
            username: userData.username,
            email: userData.email,
            roles: userData.roles.map((role: RoleResponseDto) => role.id),
        },
        onSubmit: async ({ value }) => {
            let resposne = await apiSubmit(value)
            if (resposne.status === 200) {
                addToast({
                    title: "Success",
                    description: "User updated successfully",
                    color: "success",
                })

                queryClient.invalidateQueries({
                    queryKey: ["users", id],
                })
            } else {
                addToast({
                    title: "Error",
                    description: "User updated failed",
                    color: "danger",
                })
                form.reset()
                console.log(JSON.parse(JSON.stringify(resposne.error)))
            }
        },
        validators: {
            onSubmit: UserUpdateDtoWithRoles
        },
    })

    return (
        <div className="p-3 max-w-7xl mx-auto">
            <div className="mb-3 flex justify-between items-end">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 tracking-tight">User Edit : {id} </h1>
                    <Breadcrumbs size="sm" className="mt-1.5">
                        <BreadcrumbItem href="/backoffice/system">System</BreadcrumbItem>
                        <BreadcrumbItem href="/backoffice/system/users">Users</BreadcrumbItem>
                        <BreadcrumbItem href={`/backoffice/system/users/${id}`}>User Edit : {id}</BreadcrumbItem>
                    </Breadcrumbs>

                </div>

                <div className="flex flex-row gap-3">
                    <Button color="primary" onPress={() => form.handleSubmit()}>
                        Save
                    </Button>

                    <Button color="default" onPress={() => navigate('/backoffice/system/users')}>
                        Cancel
                    </Button>
                </div>

            </div>
            <UserForm form={form} rolelist={rolelist} />
        </div>
    )
}

export default function UserEdit() {
    const routeParams = useParams();
    const id = routeParams.id as string;

    const userQuery = useQuery({
        queryKey: ['user', id],
        queryFn: () => client.api.users({ id: id }).get(),
    })

    const roleListQuery = useQuery({
        queryKey: ['rolelist'],
        queryFn: () => client.api.roles.get(),
    })

    if (userQuery.isLoading || roleListQuery.isLoading) {
        return <div className="p-3">Loading...</div>
    }

    if (userQuery.error) {
        throw userQuery.error
    }

    if (roleListQuery.error) {
        throw roleListQuery.error
    }

    if (!userQuery.data?.data) {
        return (
            <div className="p-3">
                <div className="mb-4">User not found</div>
                <Button color="primary" onPress={() => window.history.back()}>
                    Back
                </Button>
            </div>
        )
    }

    if (!roleListQuery.data?.data) {
        return (
            <div className="p-3">
                <div className="mb-4">Role list not found</div>
                <Button color="primary" onPress={() => window.history.back()}>
                    Back
                </Button>
            </div>
        )
    }

    const apiSubmit = (value: UserUpdateDtoWithRoles) => fetcher("/api/users/:id", {
        method: "PUT",
        body: value,
        params: { id: id }
    })

    return <UserEditContainer
        id={id}
        apiSubmit={apiSubmit}
        userData={userQuery.data.data}
        rolelist={roleListQuery.data.data} />
}
