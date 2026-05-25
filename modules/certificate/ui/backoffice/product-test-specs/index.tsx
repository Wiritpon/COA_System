import { BreadcrumbItem, Breadcrumbs, Button } from '@heroui/react'
import { client } from '../../../../../src/client'
import { TFilterOperator, TPaginateQueryForm, TSortOrder } from '../../../../../src/common/types'
import { ProductTestSpecEntity } from '../../../domains/entities/product_test_spec.entity'
import { FilterFormDefs } from '../../../../../src/public/components/Datatables/filterForm'
import { EntityColumn, GenericDataTable } from '../../../../../src/public/components/Datatables/zzbyDatatable'
import { PageContainer } from '../../../../../src/public/components/PageContainer'
import { useNavigate } from 'react-router'

export default function ProductTestSpecIndex() {
    const navigate = useNavigate()

    const colDefs: EntityColumn<ProductTestSpecEntity>[] = [
        {
            key: "id",
            header: "ID",
            cell: (info) => <span className="font-mono text-blue-600 font-medium">#{info.getValue()}</span>,
        },
        {
            key: "productId",
            header: "Product ID",
            meta: { isTitle: true },
            cell: (info) => <span className="font-mono">#{info.getValue()}</span>,
        },
        {
            key: "indicatorId",
            header: "Indicator ID",
            cell: (info) => <span className="font-mono">#{info.getValue()}</span>,
        },
        {
            key: "specificationValue",
            header: "Specification",
            cell: (info) => <span className="font-medium text-gray-900">{info.getValue()}</span>,
        },
    ]

    const defaultFilter: TPaginateQueryForm<ProductTestSpecEntity> = {
        page: 1,
        limit: 20,
        withAudit: true,
        filter: {},
        sort: [{ key: 'id', order: 'desc' as TSortOrder }]
    }

    const filterFormDefs: FilterFormDefs[] = []

    return (
        <PageContainer>
            <div className="mb-3 flex justify-between items-end sticky top-0 z-20 bg-white/80 backdrop-blur-md py-3 -mt-3">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 tracking-tight">ค่ามาตรฐานสินค้า</h1>
                    <Breadcrumbs size="sm" className="mt-1.5">
                        <BreadcrumbItem href="/backoffice/dashboard">Dashboard</BreadcrumbItem>
                        <BreadcrumbItem href="/backoffice/certificate/product-test-specs">ค่ามาตรฐานสินค้า</BreadcrumbItem>
                    </Breadcrumbs>
                </div>
                <Button color="primary" onPress={() => navigate('/backoffice/certificate/product-test-specs/create')}>
                    + เพิ่มค่ามาตรฐาน
                </Button>
            </div>
            <GenericDataTable<ProductTestSpecEntity>
                queryKey={['product-test-specs']}
                queryFn={client.api.certificate['product-test-specs'].filter.post}
                viewRoute="/backoffice/certificate/product-test-specs/:id"
                colDefs={colDefs}
                defaultFilter={defaultFilter}
                filterFormDefs={filterFormDefs}
            />
        </PageContainer>
    )
}