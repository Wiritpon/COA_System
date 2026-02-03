import { createColumnHelper, getCoreRowModel, useReactTable, flexRender } from '@tanstack/react-table'
import { UserEntity } from "../../../../../modules/core/domains/entities/user.entity"
import { Card, CardHeader, form, Input, Pagination, Spinner } from '@heroui/react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { client } from '../../../../../client'
import { useForm } from '@tanstack/react-form'
import { TFilterOperator, TSortQuery } from '../../../../../common/types'



function UserDataTable() {

    const columnHelper = createColumnHelper<UserEntity>()
    const filterForm = useForm({
        defaultValues: {
            page: 1,
            limit: 20,
            filter: [{
                key: 'username|email' as keyof UserEntity,
                operator: 'like' as TFilterOperator,
                value: ''
            }],
            sort: [] as TSortQuery<UserEntity>
        }
    })

    const queryClient = useQueryClient()

    const users = useQuery({
        queryKey: ['users', filterForm.state.values],
        queryFn: async () => await client.api.users.filter.post(filterForm.state.values),
    })

    const mutation = useMutation({
        mutationFn: async () => await client.api.users.filter.post(filterForm.state.values),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['users', filterForm.state.values] });
        },
    });

    const table = useReactTable({
        data: users.data?.data?.data || [],
        columns: [
            columnHelper.accessor("id", {
                header: "ID",
                cell: (info) => <span className="font-mono text-blue-600 font-medium">#{info.getValue()}</span>,
            }),
            columnHelper.accessor("username", {
                header: "Username",
                cell: (info) => <span className="font-medium text-gray-900">{info.getValue()}</span>,
            }),
            columnHelper.accessor("email", {
                header: "Email",
                cell: (info) => <span className="text-gray-600">{info.getValue()}</span>,
            }),
            columnHelper.accessor("createdAt", {
                header: "Created At",
                cell: (info) => <span className="text-gray-500">{(info.getValue() as Date).toLocaleDateString()}</span>,
            }),
            columnHelper.accessor("updatedAt", {
                header: "Updated At",
                cell: (info) => <span className="text-gray-500">{(info.getValue() as Date).toLocaleDateString()}</span>,
            }),
        ],
        pageCount: users.data?.data?.totalPages ?? -1,
        manualPagination: true,
        state: {
            pagination: {
                pageIndex: filterForm.state.values.page - 1,
                pageSize: filterForm.state.values.limit,
            },
        },
        onPaginationChange: (updater) => {
            const nextState = typeof updater === 'function'
                ? updater({
                    pageIndex: filterForm.state.values.page - 1,
                    pageSize: filterForm.state.values.limit,
                })
                : updater;

            filterForm.setFieldValue('page', nextState.pageIndex + 1);
            filterForm.setFieldValue('limit', nextState.pageSize);
        },
        getCoreRowModel: getCoreRowModel(),
    })

    return (
        <div className="w-full">
            <div className="overflow-hidden border border-gray-200 rounded-xl bg-white shadow-sm">

                <div className="p-4">
                    <form className='grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-3'>
                        <filterForm.Field name={'filter[0]'}
                            children={(field) => {
                                console.log('field', field)
                                return <Input
                                    label="Username Or Email"
                                    type="text" value={field.state.value.value} onChange={(e) => {
                                        filterForm.setFieldValue('filter', (prev) => {
                                            return prev.map((item) => {
                                                if (item.key === field.state.value.key) {
                                                    return { ...item, value: e.target.value }
                                                }
                                                return item
                                            })
                                        })

                                        mutation.mutate()
                                    }} />
                            }
                            }
                        />

                    </form>
                </div>

                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50/80 backdrop-blur-sm">
                        {table.getHeaderGroups().map(headerGroup => (
                            <tr key={headerGroup.id}>
                                {headerGroup.headers.map(header => (
                                    <th
                                        key={header.id}
                                        className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
                                    >
                                        {header.isPlaceholder
                                            ? null
                                            : flexRender(
                                                header.column.columnDef.header,
                                                header.getContext()
                                            )}
                                    </th>
                                ))}
                            </tr>
                        ))}
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-100 relative min-h-[200px]">
                        {users.isFetching ? (
                            <tr>
                                <td colSpan={table.getAllColumns().length} className="px-6 py-12 text-center">
                                    <div className="flex flex-col items-center justify-center gap-3">
                                        <Spinner size="lg" color="primary" labelColor="primary" />
                                        <p className="text-sm font-medium text-gray-500 animate-pulse">
                                            Fetching data...
                                        </p>
                                    </div>
                                </td>
                            </tr>
                        ) : table.getRowModel().rows.length === 0 ? (
                            <tr>
                                <td colSpan={table.getAllColumns().length} className="px-6 py-12 text-center text-gray-500">
                                    No data found
                                </td>
                            </tr>
                        ) : (
                            table.getRowModel().rows.map(row => (
                                <tr
                                    key={row.id}
                                    className="hover:bg-blue-50/40 transition-colors duration-200"
                                >
                                    {row.getVisibleCells().map(cell => (
                                        <td
                                            key={cell.id}
                                            className="px-6 py-4 whitespace-nowrap text-sm"
                                        >
                                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                        </td>
                                    ))}
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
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
    return (
        <div className="p-8 max-w-7xl mx-auto">
            <div className="mb-8 flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Users Control Center</h1>
                    <p className="text-gray-500 text-lg mt-2">Manage your team members and account permissions efficiently.</p>
                </div>
                <button className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl font-semibold shadow-sm transition-all text-sm">
                    Add User
                </button>
            </div>
            <UserDataTable />
        </div>
    )
}