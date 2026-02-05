import { addToast, BreadcrumbItem, Breadcrumbs, Button, Card, CardBody, CardHeader, Tab, Tabs } from "@heroui/react";
import { useForm } from "@tanstack/react-form";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router";
import { client, fetcher } from "../../../../../client";
import { RoleResponseDto } from "../../../../../modules/core/applications/dtos/role.dto";
import { UserWithRolesResponseDto } from "../../../../../modules/core/applications/dtos/user.agg.dto";
import { UserUpdateDtoWithRoles } from "../../../../../modules/core/applications/dtos/user.dto";
import { ZZBYFormFieldInput, ZZBYRoleCheckboxInput } from "../../../../components/ZZBYForm";


export interface UserFormProps {
    form: any;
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
                                <ZZBYRoleCheckboxInput form={form} name="roles" />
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

const formGenerator = <T,>({
    defaultValues,
    validators,
    apiSubmit,
    entityName,
    queryKey,
    queryClient,
}: {
    defaultValues: T;
    validators?: any;
    apiSubmit: (value: T) => Promise<any>
    entityName: string,
    queryKey: any,
    queryClient: ReturnType<typeof useQueryClient>;
}) => useForm({
    defaultValues,
    onSubmit: async ({ value }) => {
        let resposne = await apiSubmit(value)
        if (resposne.status === 200) {
            addToast({
                title: "Success",
                description: `${entityName} updated successfully`,
                color: "success",
            })
            await queryClient.invalidateQueries(queryKey)

        } else {
            addToast({
                title: "Error : Please contact administrator",
                description: `${entityName} updated failed`,
                color: "danger",
            })
        }
    },
    validators: validators,
})

function UserEditContainer({ id, userData }: UserEditContainerProps) {

    const queryClient = useQueryClient()
    const navigate = useNavigate();

    const apiSubmit = (value: UserUpdateDtoWithRoles) => fetcher("/api/users/:id", {
        method: "PUT",
        body: value,
        params: { id: id }
    })

    const form = formGenerator({
        defaultValues: {
            username: userData.username,
            email: userData.email,
            roles: userData.roles.map((role: any) => role.id),
        },
        validators: {
            onSubmit: UserUpdateDtoWithRoles
        },
        apiSubmit: apiSubmit,
        entityName: "User",
        queryKey: ['user', id],
        queryClient: queryClient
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
