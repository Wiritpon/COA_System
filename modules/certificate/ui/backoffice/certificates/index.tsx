import { BreadcrumbItem, Breadcrumbs, Button, Chip, addToast } from '@heroui/react'
import { client, fetcher } from '../../../../../src/client'
import { TFilterOperator, TPaginateQueryForm, TSortOrder } from '../../../../../src/common/types'
import { CertificateEntity } from '../../../domains/entities/certificate.entity'
import { FilterFormDefs } from '../../../../../src/public/components/Datatables/filterForm'
import { EntityColumn, GenericDataTable } from '../../../../../src/public/components/Datatables/zzbyDatatable'
import { PageContainer } from '../../../../../src/public/components/PageContainer'
import { useNavigate } from 'react-router'
import { useQueryClient } from '@tanstack/react-query'
import { FaTrash } from 'react-icons/fa'

export default function CertificateIndex() {
    const navigate = useNavigate()
    const queryClient = useQueryClient()

    const handleDelete = async (id: number) => {
        if (!confirm(`ยืนยันลบ Certificate #${id}?`)) return
        try {
            await fetcher("/api/certificate/certificates/:id", {
                method: "DELETE",
                params: { id: id.toString() },
                headers: {},
                body: {}
            })
            addToast({ title: "ลบสำเร็จ", color: "success" })
            await queryClient.invalidateQueries({ queryKey: ['certificates'] })
        } catch {
            addToast({ title: "เกิดข้อผิดพลาด", color: "danger" })
        }
    }

    const colDefs: EntityColumn<CertificateEntity>[] = [
        {
            key: "id",
            header: "ID",
            cell: (info) => <span className="font-mono text-blue-600 font-medium">#{info.getValue()}</span>,
        },
        {
            key: "labNo",
            header: "Lab No",
            meta: { isTitle: true },
            cell: (info) => <span className="font-medium text-gray-900">{info.getValue()}</span>,
        },
        {
            key: "lotId",
            header: "Lot ID",
            cell: (info) => <span className="font-mono">#{info.getValue()}</span>,
        },
        {
            key: "isCoa" as any,
            header: "ประเภทเอกสาร",
            cell: (info) => {
                const row = info.row.original as any
                if (row.isCoa) return <Chip size="sm" color="primary" variant="flat">COA</Chip>
                if (row.isProductSpec) return <Chip size="sm" color="secondary" variant="flat">Product Spec</Chip>
                if (row.isRawmatSpec) return <Chip size="sm" color="warning" variant="flat">Raw Mat Spec</Chip>
                return <Chip size="sm" color="default" variant="flat">-</Chip>
            },
        },
        {
            key: "approvedAt",
            header: "สถานะ",
            cell: (info) => info.getValue()
                ? <Chip size="sm" color="success" variant="flat">อนุมัติแล้ว</Chip>
                : <Chip size="sm" color="warning" variant="flat">รอดำเนินการ</Chip>,
        },
        {
            key: "issueDate",
            header: "วันที่ออก",
            cell: (info) => <span className="text-gray-500">{info.getValue() ? new Date(info.getValue()).toLocaleDateString('th-TH') : '-'}</span>,
        },
        {
            key: "id" as keyof CertificateEntity,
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

    const defaultFilter: TPaginateQueryForm<CertificateEntity> = {
        page: 1,
        limit: 20,
        withAudit: true,
        filter: {
            keyword: {
                key: 'labNo' as keyof CertificateEntity,
                operator: 'ilike' as TFilterOperator,
                value: ''
            },
        },
        sort: [{ key: 'id', order: 'desc' as TSortOrder }]
    }

    const filterFormDefs: FilterFormDefs[] = [
        {
            widget: 'text',
            label: 'Lab No',
            name: 'keyword'
        }
    ]

    return (
        <PageContainer>
            <div className="mb-3 flex justify-between items-end py-3 -mt-3">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 tracking-tight">รายการ Certificate</h1>
                    <Breadcrumbs size="sm" className="mt-1.5">
                        <BreadcrumbItem href="/backoffice/dashboard">Dashboard</BreadcrumbItem>
                        <BreadcrumbItem href="/backoffice/certificate/certificates">Certificate</BreadcrumbItem>
                    </Breadcrumbs>
                </div>
                <Button color="primary" onPress={() => navigate('/backoffice/certificate/certificates/create')}>
                    + สร้าง Certificate
                </Button>
            </div>
            <GenericDataTable<CertificateEntity>
                queryKey={['certificates']}
                queryFn={client.api.certificate.certificates.filter.post}
                viewRoute="/backoffice/certificate/certificates/:id"
                colDefs={colDefs}
                defaultFilter={defaultFilter}
                filterFormDefs={filterFormDefs}
            />
        </PageContainer>
    )
}