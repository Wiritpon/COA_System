import { Spinner } from "@heroui/react"
import { flexRender, Table } from "@tanstack/react-table"

export interface ZZBYDatatableProps<T> {
    table: Table<T>,
    isFetching: boolean
}
export function ZZBYDatatable({ table, isFetching }: ZZBYDatatableProps<any>) {


    return (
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