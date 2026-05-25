import { BreadcrumbItem, Breadcrumbs, Button, Card, CardBody, CardHeader, addToast } from "@heroui/react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router";
import { client, fetcher } from "../../../../../src/client";
import { TestIndicatorCreateDto, TestIndicatorUpdateDto } from "../../../applications/dtos/test_indicator.dto";
import { ZZBYFieldSelect, ZZBYFormFieldInput, ZZBYFormGeneratorWrapperProps, ZZBYFormWrapper } from "../../../../../src/public/components/ZZBYForm";
import { PageContainer } from "../../../../../src/public/components/PageContainer";

const categoryOptions = [
    { label: "Physical", value: "Physical" },
    { label: "Chemical", value: "Chemical" },
    { label: "Microbiological", value: "Microbiological" },
]

export default function TestIndicatorEdit() {
    const routeParams = useParams();
    const navigate = useNavigate();

    const idStr = routeParams.id as string;
    const id = idStr ? parseInt(idStr) : undefined;
    const mode: "EDIT" | "CREATE" = id ? "EDIT" : "CREATE"

    const queryKey = mode === "EDIT" ? ['test-indicator', id] : ['test-indicators']
    const entityName = "Test Indicator"
    const validatorsOnSubmit = mode === "EDIT" ? TestIndicatorUpdateDto : TestIndicatorCreateDto

    const itemQuery = useQuery({
        queryKey: queryKey,
        queryFn: () => mode === "EDIT" ? client.api.certificate['test-indicators']({ id: id! }).get() : null,
        enabled: mode === "EDIT" && !!id
    })

    let formProps: ZZBYFormGeneratorWrapperProps<any>

    if (mode === "EDIT") {
        if (itemQuery.isLoading) return <div className="p-3">Loading...</div>
        if (itemQuery.error) throw itemQuery.error
        if (!itemQuery.data?.data) return (
            <div className="p-3">
                <div className="mb-4">Test Indicator not found</div>
                <Button color="primary" onPress={() => window.history.back()}>Back</Button>
            </div>
        )

        const data = itemQuery.data.data as any

        formProps = {
            mode,
            defaultValues: {
                indicatorName: data.indicatorName,
                category: data.category,
                unit: data.unit ?? '',
                testMethod: data.testMethod ?? '',
                referenceStandard: data.referenceStandard ?? '',
                frequency: data.frequency ?? '',
            },
            validators: { onSubmit: validatorsOnSubmit },
            apiSubmit: (value: any) => fetcher("/api/certificate/test-indicators/:id", {
                method: "PUT",
                body: value as any,
                params: { id: id!.toString() },
                headers: {}
            }),
            entityName,
            queryKey,
            redirectEdit: (id: string) => navigate(`/backoffice/certificate/test-indicators/${id}`)
        }
    } else {
        formProps = {
            mode,
            defaultValues: {
                indicatorName: '',
                category: 'Physical',
                unit: '',
                testMethod: '',
                referenceStandard: '',
                frequency: '',
            },
            validators: { onSubmit: validatorsOnSubmit },
            apiSubmit: (value: any) => fetcher("/api/certificate/test-indicators", {
                method: "POST",
                body: value as any,
                headers: {}
            }),
            entityName,
            queryKey,
            redirectEdit: (id: string) => navigate(`/backoffice/certificate/test-indicators/${id}`, { replace: true })
        }
    }

    const backRoute = '/backoffice/certificate/test-indicators'

    return (
        <ZZBYFormWrapper formProps={formProps}>
            {(form) => (
                <PageContainer>
                    <div className="mb-3 flex justify-between items-end py-3 -mt-3">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
                                {mode === "CREATE" ? "เพิ่มรายการทดสอบ" : `รายการทดสอบ : ${id}`}
                            </h1>
                            <Breadcrumbs size="sm" className="mt-1.5">
                                <BreadcrumbItem href="/backoffice/dashboard">Dashboard</BreadcrumbItem>
                                <BreadcrumbItem href="/backoffice/certificate/test-indicators">รายการทดสอบ</BreadcrumbItem>
                                <BreadcrumbItem>{mode === "CREATE" ? "เพิ่มใหม่" : `#${id}`}</BreadcrumbItem>
                            </Breadcrumbs>
                        </div>
                        <div className="flex flex-row gap-3">
                            {mode === "EDIT" && (
                                <Button color="danger" variant="flat" onPress={async () => {
                                    if (!confirm(`ยืนยันลบรายการทดสอบ #${id}?`)) return
                                    try {
                                        await fetcher("/api/certificate/test-indicators/:id", {
                                            method: "DELETE",
                                            params: { id: id!.toString() },
                                            headers: {}, body: {}
                                        })
                                        addToast({ title: "ลบสำเร็จ", color: "success" })
                                        navigate(backRoute)
                                    } catch {
                                        addToast({ title: "เกิดข้อผิดพลาด", color: "danger" })
                                    }
                                }}>ลบ</Button>
                            )}
                            <Button variant="flat" onPress={() => navigate(backRoute)}>ยกเลิก</Button>
                            <Button color="primary" onPress={() => form.handleSubmit()}>บันทึก</Button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        <Card>
                            <CardHeader className="font-bold">ข้อมูลรายการทดสอบ</CardHeader>
                            <CardBody className="flex flex-col gap-3">
                                <ZZBYFormFieldInput form={form} name="indicatorName" label="ชื่อรายการทดสอบ" placeholder="เช่น Moisture" />
                                <ZZBYFieldSelect form={form} name="category" label="Category" options={categoryOptions} />
                                <ZZBYFormFieldInput form={form} name="unit" label="Unit" placeholder="เช่น %" />
                            </CardBody>
                        </Card>

                        <Card>
                            <CardHeader className="font-bold">รายละเอียดการทดสอบ</CardHeader>
                            <CardBody className="flex flex-col gap-3">
                                <ZZBYFormFieldInput form={form} name="testMethod" label="Test Method" placeholder="เช่น Moisture Analyzer" />
                                <ZZBYFormFieldInput form={form} name="referenceStandard" label="Reference Standard" placeholder="เช่น AOAC 925.10" />
                                <ZZBYFormFieldInput form={form} name="frequency" label="Frequency" placeholder="เช่น Every lot" />
                            </CardBody>
                        </Card>
                    </div>
                </PageContainer>
            )}
        </ZZBYFormWrapper>
    )
}