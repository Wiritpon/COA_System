import {
    Table,
    TableHeader,
    TableColumn,
    TableBody,
    TableRow,
    TableCell,
    Spinner,
    Pagination,
    Button
} from "@heroui/react"
import { ColumnDef, createColumnHelper, flexRender, getCoreRowModel, Table as TanstackTable, useReactTable } from "@tanstack/react-table"
import { FaSort, FaSortDown, FaSortUp } from "react-icons/fa"
import { generatePath, useNavigate } from "react-router"
import { BaseEntity } from "../../../common/domains/baseEntity"
import { FilterDateRangeInput, filterForMapping, FilterFormDefs, FilterTextInput } from "./filterForm"
import { TFilterOperator, TPaginateQuery, TPaginateQueryForm, TPaginateResult } from "../../../common/types"
import { useForm } from "@tanstack/react-form"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useMemo } from "react"
import { debounce } from "../../../common/utils/debounce"

export interface ZZBYDatatableProps<T extends BaseEntity> {
    table: TanstackTable<T>,
    isFetching: boolean,
    filterForm: any,
    viewRoute?: string
}

export type EntityColumn<T> = {
    key: keyof T
    header: string
    cell: (info: any) => React.ReactNode
    meta?: {
        isTitle?: boolean
    }
}

export interface IGenericDataTableProps<T extends BaseEntity> {
    colDefs: EntityColumn<T>[]
    defaultFilter: TPaginateQueryForm<T>
    queryFn: (body: TPaginateQuery<T>) => Promise<{ data: TPaginateResult<T> | null } & any>,
    queryKey: string[]
    filterFormDefs: FilterFormDefs[],
    viewRoute?: string
}
export const GenericDataTable = <T extends BaseEntity>({ colDefs, defaultFilter, queryFn, queryKey, filterFormDefs, viewRoute }: IGenericDataTableProps<T>) => {


    const columnsFactory = <T extends BaseEntity>(colDefs: EntityColumn<T>[]) => {

        const columnHelper = createColumnHelper<T>()
        const columns: ColumnDef<T, any>[] = colDefs.map(col => {
            return columnHelper.accessor(col.key as any, {
                header: col.header,
                cell: col.cell,
                meta: {
                    isTitle: col.meta?.isTitle
                }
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

                        {filterFormDefs && filterFormDefs.map((def, index) => {
                            const widgetFn = filterForMapping[def.widget]
                            return (
                                <div key={`${def.widget}-${def.name}-${index}`}>
                                    {widgetFn({
                                        formObj: filterForm,
                                        name: `filter.${def.name}.value`,
                                        label: def.label,
                                        mutate: () => debouncedMutate()
                                    })}
                                </div>
                            )
                        })}
                    </form>

                    <Button
                        className="mt-3"
                        color="default"
                        size="sm"
                        onPress={() => filterForm.reset()}
                    >
                        Reset
                    </Button>
                </div>

                <ZZBYDatatable
                    filterForm={filterForm}
                    table={table}
                    isFetching={data.isFetching}
                    viewRoute="/backoffice/system/users/:id" />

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

export function ZZBYDatatable<T extends BaseEntity>({ table, isFetching, filterForm, viewRoute }: ZZBYDatatableProps<T>) {
    const navigate = useNavigate()
    return (
        <Table
            aria-label="Records Table"
            isHeaderSticky
            shadow="none"
            radius="none"
            classNames={{
                wrapper: "max-h-[700px] p-0 shadow-none border-b border-divider",
                th: "bg-default-100 text-default-500 text-tiny font-bold uppercase h-12",
                td: "py-3 px-6 text-small border-b border-divider last:border-b-0",
                tr: "transition-colors group hover:bg-default-50/50",
            }}
        >
            <TableHeader>
                {table.getHeaderGroups().flatMap(headerGroup =>
                    headerGroup.headers.map(header => (
                        <TableColumn
                            key={header.id}
                            className={header.column.getCanSort() ? 'cursor-pointer select-none group/col' : ''}
                            onClick={() => {
                                if (!header.column.getCanSort()) return;

                                const columnId = header.column.id;
                                const currentSort = ((filterForm.state.values as any).sort || []) as { key: string, order: 'asc' | 'desc' }[];
                                const existing = currentSort.find((s) => s.key === columnId);

                                let newSort: { key: string, order: 'asc' | 'desc' }[] = [];
                                if (!existing) {
                                    newSort = [{ key: columnId, order: 'asc' }];
                                } else if (existing.order === 'asc') {
                                    newSort = [{ key: columnId, order: 'desc' }];
                                } else {
                                    newSort = [];
                                }

                                filterForm.setFieldValue('sort', newSort as any);
                                filterForm.handleSubmit();
                            }}
                        >
                            <div className="flex items-center gap-2 group-hover/col:text-gray-600 transition-colors">
                                {header.isPlaceholder
                                    ? null
                                    : flexRender(
                                        header.column.columnDef.header,
                                        header.getContext()
                                    )}

                                {header.column.getCanSort() && (
                                    <span className="text-default-400">
                                        {{
                                            asc: <FaSortUp className="w-3 h-3" />,
                                            desc: <FaSortDown className="w-3 h-3" />,
                                        }[header.column.getIsSorted() as string] ?? (
                                                <FaSort className="w-3 h-3 opacity-0 group-hover/col:opacity-40 transition-opacity" />
                                            )}
                                    </span>
                                )}
                            </div>
                        </TableColumn>
                    ))
                )}
            </TableHeader>
            <TableBody
                items={table.getRowModel().rows}
                isLoading={isFetching}
                loadingContent={
                    <div className="flex flex-col items-center justify-center gap-3 py-10">
                        <Spinner size="lg" color="primary" />
                        <p className="text-small font-medium text-default-500 animate-pulse">
                            Loading data...
                        </p>
                    </div>
                }
                emptyContent={!isFetching ? "No data found." : " "}
            >
                {(row) => (
                    <TableRow key={row.id}>
                        {row.getVisibleCells().map(cell => {

                            if (cell.column.columnDef.meta?.isTitle) {
                                return (<TableCell
                                    className="cursor-pointer"
                                    onClick={() => {
                                        if (viewRoute) {
                                            navigate(generatePath(viewRoute, { ...row.original }))
                                        }
                                    }}
                                    key={cell.id}>
                                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                </TableCell>)
                            }

                            return (<TableCell
                                key={cell.id}>
                                {flexRender(cell.column.columnDef.cell, cell.getContext())}
                            </TableCell>)
                        })}
                    </TableRow>
                )}
            </TableBody>
        </Table>
    )
}

