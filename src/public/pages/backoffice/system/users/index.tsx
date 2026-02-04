import { BreadcrumbItem, Breadcrumbs, Button, DateRangePicker, Pagination } from '@heroui/react'
import { useForm } from '@tanstack/react-form'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ColumnDef, createColumnHelper, getCoreRowModel, useReactTable } from '@tanstack/react-table'
import { useMemo } from 'react'
import { client } from '../../../../../client'
import { TFilterOperator, TPaginateQuery, TPaginateQueryForm, TPaginateResult, TSortQuery } from '../../../../../common/types'
import { debounce } from '../../../../../common/utils/debounce'
import { UserEntity } from "../../../../../modules/core/domains/entities/user.entity"
import { FilterTextInput, FilterTextInputProps } from '../../../../components/Datatables/filterForm'
import { ZZBYDatatable } from '../../../../components/Datatables/zzbyDatatable'

type EntityColumn<T> = {
    key: keyof T
    header: string
    cell: (info: any) => React.ReactNode
}

interface IGenericDataTableProps<T> {
    colDefs: EntityColumn<T>[]
    defaultFilter: TPaginateQueryForm<T>
    queryFn: (body: TPaginateQuery<T>) => Promise<{ data: TPaginateResult<T> | null } & any>,
    queryKey: string[]
}
const GenericDataTable = <T,>({ colDefs, defaultFilter, queryFn, queryKey }: IGenericDataTableProps<T>) => {


    const columnsFactory = <T,>(colDefs: EntityColumn<T>[]) => {

        const columnHelper = createColumnHelper<T>()
        const columns: ColumnDef<T, any>[] = colDefs.map(col => {
            return columnHelper.accessor(col.key as any, {
                header: col.header,
                cell: col.cell,
            })
        })

        return columns
    }

    const columns = columnsFactory<T>(colDefs)

    const filterForm = useForm({
        defaultValues: defaultFilter,
        onSubmit: async () => {
            mutation.mutate()
        }
    })

    const queryClient = useQueryClient()

    const data = useQuery({
        queryKey: [...queryKey, filterForm.state.values],
        queryFn: async () => {
            const filterObj = filterForm.state.values.filter
            const filterArray = (Object.values(filterObj) as { key: keyof T, operator: TFilterOperator, value: any }[])
                .map((value) => {
                    if (value.value === '' || (Array.isArray(value.value) && value.value.length === 0) || value.value === null) {
                        return null
                    }
                    return value
                })
                .filter((v): v is { key: keyof T, operator: TFilterOperator, value: any } => v !== null)


            let filterReq: TPaginateQuery<T> = {
                page: filterForm.state.values.page,
                limit: filterForm.state.values.limit,
                filter: filterArray,
                sort: filterForm.state.values.sort
            }

            const data = await queryFn(filterReq)
            return data
        },
    })

    const mutation = useMutation({
        mutationFn: async () => {
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['users', filterForm.state.values] });
        },
    });

    const debouncedMutate = useMemo(
        () => debounce(() => mutation.mutate(), 500),
        [mutation.mutate]
    );

    const table = useReactTable({
        data: (data.data?.data?.data as T[]) || [],
        columns: columns,
        pageCount: data.data?.data?.totalPages ?? -1,
        manualPagination: true,
        manualSorting: true,
        state: {
            pagination: {
                pageIndex: filterForm.state.values.page - 1,
                pageSize: filterForm.state.values.limit,
            },
            sorting: filterForm.state.values.sort.map(s => ({
                id: s.key as string,
                desc: s.order === 'desc'
            })),
        },
        onPaginationChange: (updater) => {
            const nextState = typeof updater === 'function'
                ? updater({
                    pageIndex: filterForm.state.values.page - 1,
                    pageSize: filterForm.state.values.limit,
                })
                : updater;

            ; (filterForm as any).setFieldValue('page', nextState.pageIndex + 1);
            ; (filterForm as any).setFieldValue('limit', nextState.pageSize);
        },
        getCoreRowModel: getCoreRowModel(),
    })

    return (
        <div className="w-full">
            <div className="overflow-hidden border border-gray-200 rounded-xl bg-white shadow-sm">

                <div className="p-3">
                    <form className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3'>

                        <FilterTextInput
                            formObj={filterForm}
                            name={'filter.keyword.value'}
                            label="Username Or Email"
                            mutate={() => debouncedMutate()} />

                        <FilterDateRangeInput
                            formObj={filterForm}
                            name={'filter.createdAt.value'}
                            label="Created At"
                            mutate={() => debouncedMutate()} />

                    </form>

                    <Button
                        className="mt-3"
                        color="default"
                        size="sm"
                        onClick={() => filterForm.reset()}
                    >
                        Reset
                    </Button>
                </div>

                <ZZBYDatatable filterForm={filterForm} table={table} isFetching={data.isFetching} />

            </div>
            <div className="mt-6 flex items-center justify-between px-2">
                <p className="text-sm text-gray-500">
                    Showing <span className="font-medium">{table.getRowModel().rows.length}</span> results
                </p>
                <Pagination
                    total={table.getPageCount()}
                    page={table.getState().pagination.pageIndex + 1}
                    onChange={(page) => table.setPageIndex(page - 1)}
                    showControls
                    color="primary"
                    variant="flat"
                    size="sm"
                />
            </div>
        </div>
    )
}

export default function UserIndex() {



    const userColDefs: EntityColumn<UserEntity>[] = [
        {
            key: "id",
            header: "ID",
            cell: (info) => <span className="font-mono text-blue-600 font-medium">#{info.getValue()}</span>,
        },
        {
            key: "username",
            header: "Username",
            cell: (info) => <span className="font-medium text-gray-900">{info.getValue()}</span>,
        },
        {
            key: "email",
            header: "Email",
            cell: (info) => <span className="text-gray-600">{info.getValue()}</span>,
        },
        {
            key: "createdAt",
            header: "Created At",
            cell: (info) => <span className="text-gray-500">{(info.getValue() as Date).toLocaleDateString()}</span>,
        },
        {
            key: "updatedAt",
            header: "Updated At",
            cell: (info) => <span className="text-gray-500">{(info.getValue() as Date).toLocaleDateString()}</span>,
        },
    ]



    const userDefaultFilter = {
        page: 1,
        limit: 20,
        filter: {
            keyword: {
                key: 'username|email' as keyof UserEntity,
                operator: 'like' as TFilterOperator,
                value: ''
            },
            createdAt: {
                key: 'createdAt' as keyof UserEntity,
                operator: 'between' as TFilterOperator,
                value: []
            },
        },
        sort: [] as TSortQuery<UserEntity>
    }

    return (
        <div className="p-8 max-w-7xl mx-auto">
            <div className="mb-8 flex justify-between items-end">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Users Management</h1>
                    <Breadcrumbs size="sm" className="mt-1.5">
                        <BreadcrumbItem href="/backoffice/system">System</BreadcrumbItem>
                        <BreadcrumbItem href="/backoffice/system/users">Users</BreadcrumbItem>
                    </Breadcrumbs>

                </div>
                <button className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl font-semibold shadow-sm transition-all text-sm">
                    Add User
                </button>
            </div>
            <GenericDataTable<UserEntity>
                queryKey={['users']}
                queryFn={client.api.users.filter.post}
                colDefs={userColDefs} defaultFilter={userDefaultFilter} />
        </div>
    )
}

import { getLocalTimeZone, parseAbsolute, toCalendarDate } from "@internationalized/date"


export function FilterDateRangeInput({ formObj, name, label, mutate }: FilterTextInputProps) {

    const cvtDateRangeToArray = (dateRange: any) => {
        if (!dateRange) return [];
        return [
            dateRange.start.toDate(getLocalTimeZone()).toISOString(),
            dateRange.end.toDate(getLocalTimeZone()).toISOString(),
        ]
    };

    const cvtArrayISOStringToDateRange = (dateRange: string[]): any => {
        if (!dateRange || dateRange.length < 2 || !dateRange[0] || !dateRange[1]) {
            return null;
        }
        try {
            return {
                start: toCalendarDate(parseAbsolute(dateRange[0], getLocalTimeZone())),
                end: toCalendarDate(parseAbsolute(dateRange[1], getLocalTimeZone())),
            }
        } catch (e) {
            console.error('Failed to parse date range:', e);
            return null;
        }
    }

    return (
        <formObj.Field
            name={name}
            children={(field: any) => {
                return (
                    <DateRangePicker
                        size='sm'
                        hideTimeZone
                        aria-label={label}
                        label={label}
                        value={field.state.value && Array.isArray(field.state.value) ? cvtArrayISOStringToDateRange(field.state.value) : null}
                        onChange={(value) => {
                            formObj.setFieldValue(name, cvtDateRangeToArray(value))
                            mutate()
                        }}

                        onBlur={() => {
                            // mutate();
                        }}
                    />
                );
            }}
        />
    )
}