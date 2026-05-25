import { BreadcrumbItem, Breadcrumbs, Button, Card, CardBody, CardHeader, Dropdown, DropdownItem, DropdownMenu, DropdownTrigger } from "@heroui/react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router";
import { client, fetcher } from "../../../../../src/client";
import { ProductTestSpecCreateDto, ProductTestSpecUpdateDto } from "../../../applications/dtos/product_test_spec.dto";
import { DeleteDropdownItem } from "../../../../../src/public/components/Datatables/deleteDropdownItem";
import { ZZBYFieldAsyncSelect, ZZBYFormFieldInput, ZZBYFormGeneratorWrapperProps, ZZBYFormWrapper } from "../../../../../src/public/components/ZZBYForm";
import { PageContainer } from "../../../../../src/public/components/PageContainer";

export default function ProductTestSpecEdit() {
    const routeParams = useParams();
    const navigate = useNavigate();

    const idStr = routeParams.id as string;
    const id = idStr ? parseInt(idStr) : undefined;
    const mode: "EDIT" | "CREATE" = id ? "EDIT" : "CREATE"

    const queryKey = mode === "EDIT" ? ['product-test-spec', id] : ['product-test-specs']
    const entityName = "Product Test Spec"
    const validatorsOnSubmit = mode === "EDIT" ? ProductTestSpecUpdateDto : ProductTestSpecCreateDto

    const itemQuery = useQuery({
        queryKey: queryKey,
        queryFn: () => mode === "EDIT" ? client.api.certificate['product-test-specs']({ id: id! }).get() : null,
        enabled: mode === "EDIT" && !!id
    })

    let formProps: ZZBYFormGeneratorWrapperProps<any>

    if (mode === "EDIT") {
        if (itemQuery.isLoading) return <div className="p-3">Loading...</div>
        if (itemQuery.error) throw itemQuery.error
        if (!itemQuery.data?.data) return (
            <div className="p-3">
                <div className="mb-4">Product Test Spec not found</div>
                <Button color="primary" onPress={() => window.history.back()}>Back</Button>
            </div>
        )

        const data = itemQuery.data.data as any

        formProps = {
            mode,
            defaultValues: {
                productId: data.productId,
                indicatorId: data.indicatorId,
                specificationValue: data.specificationValue,
            },
            validators: { onSubmit: validatorsOnSubmit },
            apiSubmit: (value: any) => fetcher("/api/certificate/product-test-specs/:id", {
                method: "PUT",
                body: value as any,
                params: { id: id!.toString() },
                headers: {}
            }),
            entityName,
            queryKey,
            redirectEdit: (id: string) => navigate(`/backoffice/certificate/product-test-specs/${id}`)
        }
    } else {
        formProps = {
            mode,
            defaultValues: {
                productId: null,
                indicatorId: null,
                specificationValue: '',
            },
            validators: { onSubmit: validatorsOnSubmit },
            apiSubmit: (value: any) => fetcher("/api/certificate/product-test-specs", {
                method: "POST",
                body: value as any,
                headers: {}
            }),
            entityName,
            queryKey,
            redirectEdit: (id: string) => navigate(`/backoffice/certificate/product-test-specs/${id}`, { replace: true })
        }
    }

    const backRoute = '/backoffice/certificate/product-test-specs'

    return (
        <ZZBYFormWrapper formProps={formProps}>
            {(form) => (
                <PageContainer>
                    <div className="mb-3 flex justify-between items-end sticky top-0 z-20 bg-white/80 backdrop-blur-md py-3 -mt-3">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
                                {mode === "CREATE" ? "เพิ่มค่ามาตรฐาน" : `ค่ามาตรฐาน : ${id}`}
                            </h1>
                            <Breadcrumbs size="sm" className="mt-1.5">
                                <BreadcrumbItem href="/backoffice/dashboard">Dashboard</BreadcrumbItem>
                                <BreadcrumbItem href="/backoffice/certificate/product-test-specs">ค่ามาตรฐานสินค้า</BreadcrumbItem>
                                <BreadcrumbItem>{mode === "CREATE" ? "เพิ่มใหม่" : `#${id}`}</BreadcrumbItem>
                            </Breadcrumbs>
                        </div>
                        <div className="flex flex-row gap-3">
                            <Dropdown>
                                <DropdownTrigger>
                                    <Button isIconOnly><span className="text-lg font-bold">...</span></Button>
                                </DropdownTrigger>
                                <DropdownMenu aria-label="Product Test Spec Actions">
                                    {mode === "EDIT" ? DeleteDropdownItem({
                                        entityName,
                                        id: id!.toString(),
                                        backRoute,
                                        deleteFn: () => fetcher("/api/certificate/product-test-specs/:id", {
                                            method: "DELETE",
                                            params: { id: id!.toString() },
                                            headers: {},
                                            body: {}
                                        })
                                    }) : null}
                                    <DropdownItem key="cancel" onPress={() => navigate(backRoute)}>ยกเลิก</DropdownItem>
                                </DropdownMenu>
                            </Dropdown>
                            <Button color="primary" onPress={() => form.handleSubmit()}>บันทึก</Button>
                        </div>
                    </div>

                    <Card>
                        <CardHeader className="font-bold">ค่ามาตรฐานสินค้า</CardHeader>
                        <CardBody className="flex flex-col gap-3">
                            <ZZBYFieldAsyncSelect
                                form={form}
                                name="productId"
                                label="เลือกสินค้า"
                                queryFn={() => client.api.certificate.products.filter.post({
                                    page: 1, limit: 100, filter: [], sort: [], withAudit: false
                                })}
                                mapFn={(item: any) => ({ label: item.productName, value: String(item.id) })}
                                afterSelectFn={(item: any) => form.setFieldValue('productId', Number(item?.id ?? item?.value))}
                            />
                            <ZZBYFieldAsyncSelect
                                form={form}
                                name="indicatorId"
                                label="เลือกรายการทดสอบ"
                                queryFn={() => client.api.certificate['test-indicators'].filter.post({
                                    page: 1, limit: 100, filter: [], sort: [], withAudit: false
                                })}
                                mapFn={(item: any) => ({ label: `${item.indicatorName} (${item.category})`, value: String(item.id) })}
                                afterSelectFn={(item: any) => form.setFieldValue('indicatorId', Number(item?.id ?? item?.value))}
                            />
                            <ZZBYFormFieldInput form={form} name="specificationValue" label="Specification Value" placeholder="เช่น ≤ 10%" />
                        </CardBody>
                    </Card>
                </PageContainer>
            )}
        </ZZBYFormWrapper>
    )
}