import { BreadcrumbItem, Breadcrumbs, Button, addToast } from '@heroui/react'
import { client, fetcher } from '../../../../../src/client'
import { TFilterOperator, TPaginateQueryForm, TSortOrder } from '../../../../../src/common/types'
import { ProductEntity } from '../../../domains/entities/product.entity'
import { FilterFormDefs } from '../../../../../src/public/components/Datatables/filterForm'
import { EntityColumn, GenericDataTable } from '../../../../../src/public/components/Datatables/zzbyDatatable'
import { PageContainer } from '../../../../../src/public/components/PageContainer'
import { useNavigate } from 'react-router'
import { useQueryClient } from '@tanstack/react-query'
import { FaTrash } from 'react-icons/fa'

export default function ProductIndex() {
    const navigate = useNavigate()
    const queryClient = useQueryClient()

    const handleDelete = async (id: number) => {
        if (!confirm(`ยืนยันลบสินค้า #${id}?`)) return
        try {
            await fetcher("/api/certificate/products/:id", {
                method: "DELETE",
                params: { id: id.toString() },
                headers: {}, body: {}
            })
            addToast({ title: "ลบสำเร็จ", color: "success" })
            await queryClient.invalidateQueries({ queryKey: ['products'] })
        } catch {
            addToast({ title: "เกิดข้อผิดพลาด", color: "danger" })
        }
    }

    const colDefs: EntityColumn<ProductEntity>[] = [
        {
            key: "id",
            header: "ID",
            cell: (info) => <span className="font-mono text-blue-600 font-medium">#{info.getValue()}</span>,
        },
        {
            key: "productName",
            header: "ชื่อสินค้า",
            meta: { isTitle: true },
            cell: (info) => <span className="font-medium text-gray-900">{info.getValue()}</span>,
        },
        {
            key: "plantName",
            header: "Plant",
            cell: (info) => <span className="text-gray-600">{info.getValue() ?? '-'}</span>,
        },
        {
            key: "partUsed",
            header: "Part Used",
            cell: (info) => <span className="text-gray-600">{info.getValue() ?? '-'}</span>,
        },
        {
            key: "shelfLife",
            header: "Shelf Life",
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

    const defaultFilter: TPaginateQueryForm<ProductEntity> = {
        page: 1,
        limit: 20,
        withAudit: true,
        filter: {
            keyword: {
                key: 'productName' as keyof ProductEntity,
                operator: 'ilike' as TFilterOperator,
                value: ''
            },
        },
        sort: [{ key: 'id', order: 'desc' as TSortOrder }]
    }

    const filterFormDefs: FilterFormDefs[] = [
        {
            widget: 'text',
            label: 'ชื่อสินค้า',
            name: 'keyword'
        }
    ]

    return (
        <PageContainer>
            <div className="mb-3 flex justify-between items-end py-3 -mt-3">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 tracking-tight">สินค้า</h1>
                    <Breadcrumbs size="sm" className="mt-1.5">
                        <BreadcrumbItem href="/backoffice/dashboard">Dashboard</BreadcrumbItem>
                        <BreadcrumbItem href="/backoffice/certificate/products">สินค้า</BreadcrumbItem>
                    </Breadcrumbs>
                </div>
                <Button color="primary" onPress={() => navigate('/backoffice/certificate/products/create')}>
                    + เพิ่มสินค้า
                </Button>
            </div>
            <GenericDataTable<ProductEntity>
                queryKey={['products']}
                queryFn={client.api.certificate.products.filter.post}
                viewRoute="/backoffice/certificate/products/:id"
                colDefs={colDefs}
                defaultFilter={defaultFilter}
                filterFormDefs={filterFormDefs}
            />
        </PageContainer>
    )
}