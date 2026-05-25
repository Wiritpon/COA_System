import { BreadcrumbItem, Breadcrumbs, Button, Chip, addToast } from '@heroui/react'
import { client, fetcher } from '../../../../../src/client'
import { TFilterOperator, TPaginateQueryForm, TSortOrder } from '../../../../../src/common/types'
import { TestIndicatorEntity } from '../../../domains/entities/test_indicator.entity'
import { FilterFormDefs } from '../../../../../src/public/components/Datatables/filterForm'
import { EntityColumn, GenericDataTable } from '../../../../../src/public/components/Datatables/zzbyDatatable'
import { PageContainer } from '../../../../../src/public/components/PageContainer'
import { useNavigate } from 'react-router'
import { useQueryClient } from '@tanstack/react-query'
import { FaTrash } from 'react-icons/fa'

export default function TestIndicatorIndex() {
    const navigate = useNavigate()
    const queryClient = useQueryClient()

    const handleDelete = async (id: number) => {
        if (!confirm(`ยืนยันลบรายการทดสอบ #${id}?`)) return
        try {
            await fetcher("/api/certificate/test-indicators/:id", {
                method: "DELETE",
                params: { id: id.toString() },
                headers: {}, body: {}
            })
            addToast({ title: "ลบสำเร็จ", color: "success" })
            await queryClient.invalidateQueries({ queryKey: ['test-indicators'] })
        } catch {
            addToast({ title: "เกิดข้อผิดพลาด", color: "danger" })
        }
    }

    const colDefs: EntityColumn<TestIndicatorEntity>[] = [
        {
            key: "id",
            header: "ID",
            cell: (info) => <span className="font-mono text-blue-600 font-medium">#{info.getValue()}</span>,
        },
        {
            key: "indicatorName",
            header: "รายการทดสอบ",
            meta: { isTitle: true },
            cell: (info) => <span className="font-medium text-gray-900">{info.getValue()}</span>,
        },
        {
            key: "category",
            header: "Category",
            cell: (info) => {
                const category = info.getValue() as string
                const colorMap: Record<string, "primary" | "success" | "warning"> = {
                    Physical: "primary",
                    Chemical: "success",
                    Microbiological: "warning",
                }
                return <Chip size="sm" color={colorMap[category] ?? "default"} variant="flat">{category}</Chip>
            },
        },
        {
            key: "unit",
            header: "Unit",
            cell: (info) => <span className="text-gray-600">{info.getValue() ?? '-'}</span>,
        },
        {
            key: "testMethod",
            header: "Method",
            cell: (info) => <span className="text-gray-600">{info.getValue() ?? '-'}</span>,
        },
        {
            key: "frequency",
            header: "Frequency",
            cell: (info) => <span className="text-gray-600">{info.getValue() ?? '-'}</span>,
        },
        {
            key: "actions" as any,
            header: "จัดการ",
            cell: (info) => (
                <Button
                    isIconOnly size="sm" color="danger" variant="flat"
                    onPress={() => handleDelete(info.row.original.id as number)}
                >
                    <FaTrash />
                </Button>
            ),
        },
    ]

    const defaultFilter: TPaginateQueryForm<TestIndicatorEntity> = {
        page: 1,
        limit: 20,
        withAudit: true,
        filter: {
            keyword: {
                key: 'indicatorName' as keyof TestIndicatorEntity,
                operator: 'ilike' as TFilterOperator,
                value: ''
            },
        },
        sort: [{ key: 'id', order: 'desc' as TSortOrder }]
    }

    const filterFormDefs: FilterFormDefs[] = [
        {
            widget: 'text',
            label: 'รายการทดสอบ',
            name: 'keyword'
        }
    ]

    return (
        <PageContainer>
            <div className="mb-3 flex justify-between items-end py-3 -mt-3">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 tracking-tight">รายการทดสอบ</h1>
                    <Breadcrumbs size="sm" className="mt-1.5">
                        <BreadcrumbItem href="/backoffice/dashboard">Dashboard</BreadcrumbItem>
                        <BreadcrumbItem href="/backoffice/certificate/test-indicators">รายการทดสอบ</BreadcrumbItem>
                    </Breadcrumbs>
                </div>
                <Button color="primary" onPress={() => navigate('/backoffice/certificate/test-indicators/create')}>
                    + เพิ่มรายการทดสอบ
                </Button>
            </div>
            <GenericDataTable<TestIndicatorEntity>
                queryKey={['test-indicators']}
                queryFn={client.api.certificate['test-indicators'].filter.post}
                viewRoute="/backoffice/certificate/test-indicators/:id"
                colDefs={colDefs}
                defaultFilter={defaultFilter}
                filterFormDefs={filterFormDefs}
            />
        </PageContainer>
    )
}