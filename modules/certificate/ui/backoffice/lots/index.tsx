import { BreadcrumbItem, Breadcrumbs, Button, addToast } from '@heroui/react'
import { client, fetcher } from '../../../../../src/client'
import { TFilterOperator, TPaginateQueryForm, TSortOrder } from '../../../../../src/common/types'
import { LotEntity } from '../../../domains/entities/lot.entity'
import { FilterFormDefs } from '../../../../../src/public/components/Datatables/filterForm'
import { EntityColumn, GenericDataTable } from '../../../../../src/public/components/Datatables/zzbyDatatable'
import { PageContainer } from '../../../../../src/public/components/PageContainer'
import { useNavigate } from 'react-router'
import { useQueryClient } from '@tanstack/react-query'
import { FaTrash } from 'react-icons/fa'

export default function LotIndex() {
    const navigate = useNavigate()
    const queryClient = useQueryClient()

    const handleDelete = async (id: number) => {
        if (!confirm(`ยืนยันลบ Lot #${id}?`)) return
        try {
            await fetcher("/api/certificate/lots/:id", {
                method: "DELETE",
                params: { id: id.toString() },
                headers: {}, body: {}
            })
            addToast({ title: "ลบสำเร็จ", color: "success" })
            await queryClient.invalidateQueries({ queryKey: ['lots'] })
        } catch {
            addToast({ title: "เกิดข้อผิดพลาด", color: "danger" })
        }
    }

    const colDefs: EntityColumn<LotEntity>[] = [
        {
            key: "id",
            header: "ID",
            cell: (info) => <span className="font-mono text-blue-600 font-medium">#{info.getValue()}</span>,
        },
        {
            key: "lotNumber",
            header: "Lot No",
            meta: { isTitle: true },
            cell: (info) => <span className="font-medium text-gray-900">{info.getValue()}</span>,
        },
        {
            key: "productId",
            header: "Product ID",
            cell: (info) => <span className="font-mono">#{info.getValue()}</span>,
        },
        {
            key: "manufacturingDate",
            header: "Manufacturing Date",
            cell: (info) => <span className="text-gray-600">{info.getValue() ? new Date(info.getValue()).toLocaleDateString('th-TH') : '-'}</span>,
        },
        {
            key: "expiryDate",
            header: "Expiry Date",
            cell: (info) => <span className="text-gray-600">{info.getValue() ? new Date(info.getValue()).toLocaleDateString('th-TH') : '-'}</span>,
        },
        {
            key: "cityOfOrigin",
            header: "City of Origin",
            cell: (info) => <span className="text-gray-600">{info.getValue() ?? '-'}</span>,
        },
        {
            key: "id" as keyof LotEntity,
            header: "จัดการ",
            cell: (info) => (
                <Button
                    isIconOnly size="sm" color="danger" variant="flat"
                    onPress={() => handleDelete(info.getValue() as number)}
                >
                    <FaTrash />
                </Button>
            ),
        },
    ]

    const defaultFilter: TPaginateQueryForm<LotEntity> = {
        page: 1,
        limit: 20,
        withAudit: true,
        filter: {
            keyword: {
                key: 'lotNumber' as keyof LotEntity,
                operator: 'ilike' as TFilterOperator,
                value: ''
            },
        },
        sort: [{ key: 'id', order: 'desc' as TSortOrder }]
    }

    const filterFormDefs: FilterFormDefs[] = [
        {
            widget: 'text',
            label: 'Lot No',
            name: 'keyword'
        }
    ]

    return (
        <PageContainer>
            <div className="mb-3 flex justify-between items-end py-3 -mt-3">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Lot สินค้า</h1>
                    <Breadcrumbs size="sm" className="mt-1.5">
                        <BreadcrumbItem href="/backoffice/dashboard">Dashboard</BreadcrumbItem>
                        <BreadcrumbItem href="/backoffice/certificate/lots">Lot สินค้า</BreadcrumbItem>
                    </Breadcrumbs>
                </div>
                <Button color="primary" onPress={() => navigate('/backoffice/certificate/lots/create')}>
                    + สร้าง Lot
                </Button>
            </div>
            <GenericDataTable<LotEntity>
                queryKey={['lots']}
                queryFn={client.api.certificate.lots.filter.post}
                viewRoute="/backoffice/certificate/lots/:id"
                colDefs={colDefs}
                defaultFilter={defaultFilter}
                filterFormDefs={filterFormDefs}
            />
        </PageContainer>
    )
}