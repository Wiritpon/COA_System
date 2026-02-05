import { addToast, BreadcrumbItem, Breadcrumbs, Button, Card, CardBody, CardHeader, Checkbox, CheckboxGroup, Input, Spinner, Tab, Tabs, useToast } from "@heroui/react";
import { useForm } from "@tanstack/react-form";
import { QueryClient, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router";
import { client, fetcher } from "../../../../../client";
import { RoleResponseDto } from "../../../../../modules/core/applications/dtos/role.dto";
import { UserWithRolesResponseDto } from "../../../../../modules/core/applications/dtos/user.agg.dto";
import { UserUpdateDtoWithRoles } from "../../../../../modules/core/applications/dtos/user.dto";
import { useMemo } from "react";

export interface UserFormProps {
    form: any;
}
export interface ZZBYFormInputProps {
    form: any
    name: string
    label: string
    placeholder?: string
    type?: string
    isReadOnly?: boolean

    queryFn?: () => Promise<any>
    mapFn?: (data: any) => { label: string, value: string }
    valueMapFn?: (data: any) => string
}


export function ZZBYFormFieldInput({ form, name, label, placeholder, type = 'text', isReadOnly = false }: ZZBYFormInputProps) {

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
            children={(field: any) => {
                const value = field.state.value;
                const safeValue = (typeof value === 'string' || typeof value === 'number') ? String(value) : '';

                return (
                    <Input
                        isReadOnly={isReadOnly}
                        label={label}
                        placeholder={placeholder}
                        value={safeValue}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        type={type}
                        isInvalid={getIsInvalid(field)}
                        errorMessage={getMessage(field)} />
                );
            }}
        />
    )
}

export function ZZBYFieldCheckBoxGroup({ form, name, label, isReadOnly = false, queryFn, mapFn }: ZZBYFormInputProps) {
    if (!queryFn || !mapFn) {
        return null
    }
    const query = useQuery({
        queryKey: [`${name}_options`],
        queryFn: async () => {
            const res = await queryFn();
            return res;
        },
    })

    if (query.isLoading) {
        return <Spinner />
    }

    const data = (query.data as any)?.data || []
    const options = Array.isArray(data) ? data.map(mapFn) : []

    return (
        <form.Field name={name}>
            {(field: any) => {
                const value = field.state.value;
                const selectedIds = Array.isArray(value)
                    ? value.map(id => {
                        if (id === null || id === undefined) return "";
                        if (typeof id === 'object') return "";
                        return String(id);
                    })
                    : [];

                return (
                    <CheckboxGroup
                        label={label}
                        isReadOnly={isReadOnly}
                        value={selectedIds}
                        onValueChange={(values) => {
                            field.handleChange(values.map(v => Number(v)));
                        }}
                        isInvalid={field.state.meta.isTouched && !!field.state.meta.errors.length}
                        errorMessage={field.state.meta.isTouched && field.state.meta.errors[0]?.toString()}
                    >
                        {options.map((option: any, index: number) => (
                            <Checkbox key={`${option.value}-${index}`} value={option.value}>
                                {option.label}
                            </Checkbox>
                        ))}
                    </CheckboxGroup>
                );
            }}
        </form.Field>
    )
}

export function UserForm({ form }: UserFormProps) {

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
                                <ZZBYFormFieldInput
                                    name="username"
                                    form={form}
                                    label="Username"
                                    placeholder="Enter username"
                                    isReadOnly={true}
                                />

                                <ZZBYFormFieldInput
                                    name="email"
                                    form={form}
                                    label="Email"
                                    placeholder="Enter email" />

                                <ZZBYFormFieldInput
                                    name="password"
                                    form={form}
                                    label="Password"
                                    placeholder="Enter password"
                                    type="password" />

                                <ZZBYFormFieldInput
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
                                <ZZBYFieldCheckBoxGroup
                                    form={form}
                                    name="roles"
                                    label="Select Roles"
                                    queryFn={() => client.api.roles.get()}
                                    mapFn={
                                        (item: any) => {
                                            const label = item?.name ?? item?.label ?? (item != null ? String(item) : '');
                                            const value = String(item?.id ?? item?.value ?? (item != null ? String(item) : ''));
                                            return { label, value };
                                        }
                                    }
                                />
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
}

function UserEditContainer({ id, userData }: UserEditContainerProps) {

    const queryClient = useQueryClient()
    const navigate = useNavigate();

    const apiSubmit = (value: UserUpdateDtoWithRoles) => fetcher("/api/users/:id", {
        method: "PUT",
        body: value,
        params: { id: id }
    })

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
                await queryClient.invalidateQueries({ queryKey: ['user', id] })

            } else {
                addToast({
                    title: "Error : Please contact administrator",
                    description: "User updated failed",
                    color: "danger",
                })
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
            <UserForm form={form} />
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

    return <UserEditContainer
        key={`${id}-${(userQuery.data.data as any).updatedAt || ''}`}
        id={id}
        userData={userQuery.data.data}
    />
}
