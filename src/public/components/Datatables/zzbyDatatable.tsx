import { Spinner } from "@heroui/react"
import { FormApi, useForm } from "@tanstack/react-form"
import { flexRender, Table } from "@tanstack/react-table"
import { FaSort, FaSortDown, FaSortUp } from "react-icons/fa"

export interface ZZBYDatatableProps<T> {
    table: Table<T>,
    isFetching: boolean,
    filterForm: ReturnType<typeof useForm>
}
export function ZZBYDatatable({ table, isFetching, filterForm }: ZZBYDatatableProps<any>) {


    return (
        <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50/80 backdrop-blur-sm">
                {table.getHeaderGroups().map(headerGroup => (
                    <tr key={headerGroup.id}>
                        {headerGroup.headers.map(header => (
                            <th
                                key={header.id}
                                className={`px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider ${header.column.getCanSort() ? 'cursor-pointer select-none hover:bg-gray-100 transition-colors' : ''}`}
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
                                <div className="flex items-center gap-2">
                                    {header.isPlaceholder
                                        ? null
                                        : flexRender(
                                            header.column.columnDef.header,
                                            header.getContext()
                                        )}

                                    {header.column.getCanSort() && (
                                        <span className="text-gray-400">
                                            {{
                                                asc: <FaSortUp className="w-3 h-3 text-blue-500" />,
                                                desc: <FaSortDown className="w-3 h-3 text-blue-500" />,
                                            }[header.column.getIsSorted() as string] ?? <FaSort className="w-3 h-3 opacity-20" />}
                                        </span>
                                    )}
                                </div>
                            </th>
                        ))}
                    </tr>
                ))}
            </thead>
            <tbody className="bg-white divide-y divide-gray-100 relative min-h-[200px]">
                {isFetching ? (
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
    )
}