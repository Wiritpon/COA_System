import { useForm } from "@tanstack/react-form"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { createColumnHelper, getCoreRowModel, useReactTable } from "@tanstack/react-table"
import { useMemo, useCallback } from "react"
import { BaseEntity, JustEntity } from "../../../common/domains/baseEntity"
import { TFilterOperator, TPaginateQuery, TPaginateQueryForm, TPaginateResult } from "../../../common/types"
import { debounce } from "../../../common/utils/debounce"
import { EntityColumn } from "./zzbyDatatable"
import { addToast } from "@heroui/react"

export interface UseGenericDataTableProps<T extends object> {
    colDefs: EntityColumn<T>[]
    defaultFilter: TPaginateQueryForm<T>
    queryFn: (body: TPaginateQuery<T>) => Promise<{ data: TPaginateResult<T> | null } & any>
    queryKey: string[]
}

export function useGenericDataTable<T extends JustEntity>({
    colDefs,
    defaultFilter,
    queryFn,
    queryKey
}: UseGenericDataTableProps<T>) {
    const queryClient = useQueryClient()

    // 1. Columns definition - Memoized
    const columns = useMemo(() => {
        const columnHelper = createColumnHelper<T>()
        return colDefs.map(col =>
            columnHelper.accessor(col.key as any, {
                header: col.header,
                cell: col.cell,
                meta: {
                    isTitle: col.meta?.isTitle
                }
            })
        )
    }, [colDefs])

    // 2. Filter Form
    const filterForm = useForm({
        defaultValues: defaultFilter,
    })

    // 3. Mutation for manual/debounced invalidation
    const mutation = useMutation({
        mutationFn: async () => { },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [...queryKey, filterForm.state.values] })
        },
    })

    const debouncedMutate = useMemo(
        () => debounce(() => mutation.mutate(), 500),
        [mutation]
    )

    // 4. Data Query
    const query = useQuery({
        queryKey: [...queryKey, filterForm.state.values],
        queryFn: async () => {
            const filterObj = filterForm.state.values.filter
            const filterArray = Object.values(filterObj)
                .map((value) => {
                    const v = value as { key: keyof T, operator: TFilterOperator, value: any }
                    if (v.value === '' || (Array.isArray(v.value) && v.value.length === 0) || v.value === null) {
                        return null
                    }
                    return v
                })
                .filter((v): v is { key: keyof T, operator: TFilterOperator, value: any } => v !== null)

            const filterReq: TPaginateQuery<T> = {
                ...filterForm.state.values,
                filter: filterArray,
            }

            let response = await queryFn(filterReq)
            if (response.status === 200) {
                return response
            }
            return response
        },
    })

    // 5. Sorting Handler
    const handleSort = useCallback((columnId: string) => {
        const currentSort = [...(filterForm.state.values.sort || [])] as { key: string, order: 'asc' | 'desc' }[]
        const existingIndex = currentSort.findIndex((s) => s.key === columnId)

        let newSort: { key: string, order: 'asc' | 'desc' }[] = []
        if (existingIndex === -1) {
            newSort = [{ key: columnId, order: 'asc' }]
        } else if (currentSort[existingIndex].order === 'asc') {
            newSort = [{ key: columnId, order: 'desc' }]
        } else {
            newSort = []
        }

        (filterForm as any).setFieldValue('sort', newSort as any);
        mutation.mutate();
    }, [filterForm, mutation])

    // 6. Table Instance
    const table = useReactTable({
        data: (query.data?.data?.data as T[]) || [],
        columns: columns,
        pageCount: query.data?.data?.totalPages ?? -1,
        manualPagination: true,
        manualSorting: true,
        state: {
            pagination: {
                pageIndex: filterForm.state.values.page - 1,
                pageSize: filterForm.state.values.limit,
            },
            sorting: filterForm.state.values.sort.map((s: any) => ({
                id: s.key as string,
                desc: s.order === 'desc'
            })),
        },
        onPaginationChange: (updater: any) => {
            const nextState = typeof updater === 'function'
                ? updater({
                    pageIndex: filterForm.state.values.page - 1,
                    pageSize: filterForm.state.values.limit,
                })
                : updater;

            (filterForm as any).setFieldValue('page', nextState.pageIndex + 1);
            (filterForm as any).setFieldValue('limit', nextState.pageSize);
            mutation.mutate();
        },
        getCoreRowModel: getCoreRowModel(),
    })

    return {
        table,
        filterForm,
        query,
        debouncedMutate,
        handleSort,
        isFetching: query.isFetching
    }
}
