import { BreadcrumbItem, Breadcrumbs, Button, Card, CardBody, CardHeader } from "@heroui/react";
import { useQuery } from "@tanstack/react-query";
import { client, fetcher } from "../../../../../client";
import { ApplicationSettingUpdateDto } from "../../../../../modules/config/applications/dtos/application_setting.dto";
import { ZZBYFormFieldInput, ZZBYFormGeneratorWrapperProps, ZZBYFormWrapper } from "../../../../components/ZZBYForm";
import { PageContainer } from "../../../../components/PageContainer";

export default function ApplicationSettingConfig() {
    const queryKey = ['application-setting']
    const entityName = "Application Settings"

    const appQuery = useQuery({
        queryKey: queryKey,
        queryFn: async () => {
            const res = await client.api.configs["application-setting"].get();
            return res.data;
        },
    })

    if (appQuery.isLoading) {
        return <div className="p-3">Loading...</div>
    }

    const defaultValues = appQuery.data || {
        name: "",
        description: "",
        version: "",
        logoUrl: "",
        faviconUrl: "",
        copyright: ""
    };

    const formProps: ZZBYFormGeneratorWrapperProps<any> = {
        mode: "EDIT",
        defaultValues: defaultValues,
        validators: {
            onSubmit: ApplicationSettingUpdateDto
        },
        apiSubmit: (value: any) => fetcher("/api/configs/application-setting", {
            method: "POST",
            body: value,
            headers: {}
        }),
        entityName: entityName,
        queryKey: queryKey,
    }

    return (
        <ZZBYFormWrapper formProps={formProps}>
            {(form: any) => (
                <PageContainer>
                    <div className="mb-3 flex justify-between items-end sticky top-0 z-20 bg-white/80 backdrop-blur-md py-3 -mt-3">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Application Settings</h1>
                            <Breadcrumbs size="sm" className="mt-1.5">
                                <BreadcrumbItem href="/backoffice/dashboard">Dashboard</BreadcrumbItem>
                                <BreadcrumbItem>Configuration</BreadcrumbItem>
                                <BreadcrumbItem>Application Settings</BreadcrumbItem>
                            </Breadcrumbs>
                        </div>

                        <div className="flex flex-row gap-3">
                            <Button color="primary" onPress={() => form.handleSubmit()}>
                                Save Settings
                            </Button>
                        </div>
                    </div>

                    <div className='grid grid-cols-1 gap-4 max-w-2xl'>
                        <Card shadow="sm">
                            <CardHeader className="font-bold px-4 pt-4 text-gray-800">
                                General Information
                            </CardHeader>
                            <CardBody className="flex flex-col gap-4 p-4">
                                <ZZBYFormFieldInput
                                    name="name"
                                    form={form}
                                    label="Application Name"
                                    placeholder="My Awesome App"
                                />

                                <ZZBYFormFieldInput
                                    name="description"
                                    form={form}
                                    label="Description"
                                    placeholder="Enter application description"
                                />

                                <ZZBYFormFieldInput
                                    name="version"
                                    form={form}
                                    label="Version"
                                    placeholder="1.0.0"
                                />
                            </CardBody>
                        </Card>

                        <Card shadow="sm">
                            <CardHeader className="font-bold px-4 pt-4 text-gray-800">
                                Branding & Assets
                            </CardHeader>
                            <CardBody className="flex flex-col gap-4 p-4">
                                <ZZBYFormFieldInput
                                    name="logoUrl"
                                    form={form}
                                    label="Logo URL"
                                    placeholder="https://example.com/logo.png"
                                />

                                <ZZBYFormFieldInput
                                    name="faviconUrl"
                                    form={form}
                                    label="Favicon URL"
                                    placeholder="https://example.com/favicon.ico"
                                />
                            </CardBody>
                        </Card>

                        <Card shadow="sm">
                            <CardHeader className="font-bold px-4 pt-4 text-gray-800">
                                Legal
                            </CardHeader>
                            <CardBody className="flex flex-col gap-4 p-4">
                                <ZZBYFormFieldInput
                                    name="copyright"
                                    form={form}
                                    label="Copyright"
                                    placeholder="© 2024 My Company"
                                />
                            </CardBody>
                        </Card>
                    </div>
                </PageContainer>
            )}
        </ZZBYFormWrapper>
    )
}
