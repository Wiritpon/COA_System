import { useQuery } from "@tanstack/react-query";
import { client } from "../../../../../client";
import { PageContainer } from "../../../../components/PageContainer";
import { createColumnHelper, getCoreRowModel, useReactTable, getSortedRowModel, SortingState } from "@tanstack/react-table";
import { ZZBYDatatable } from "../../../../components/Datatables/zzbyDatatable";
import { useState, useMemo } from "react";
import { Chip, Switch, addToast } from "@heroui/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

interface ModuleEntity {
    id: number;
    key: string;
    name: string;
    description: string;
    icon: string;
    is_active: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const columnHelper = createColumnHelper<ModuleEntity>();

export default function ModuleIndex() {
    const queryClient = useQueryClient();
    const [sorting, setSorting] = useState<SortingState>([]);

    const query = useQuery({
        queryKey: ["modules"],
        queryFn: async () => {
            const res = await client.api.configs.modules.get();
            if (res.error) throw res.error;
            return res.data;
        }
    });

    const toggleMutation = useMutation({
        mutationFn: async ({ key, isActive }: { key: string, isActive: boolean }) => {
            const res = isActive
                ? await client.api.configs.modules.activate.post({ key })
                : await client.api.configs.modules.deactivate.post({ key });
            if (res.error) throw res.error;
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["modules"] });
            addToast({
                title: "Success",
                description: "Module status updated",
                color: "success"
            });
        },
        onError: (error: any) => {
            addToast({
                title: "Error",
                description: error.message || "Failed to update module status",
                color: "danger"
            });
        }
    });

    const columns = useMemo(() => [
        columnHelper.accessor("key", {
            header: "Key",
            cell: info => info.getValue(),
        }),
        columnHelper.accessor("name", {
            header: "Name",
            cell: info => <span className="font-semibold">{info.getValue()}</span>,
        }),
        columnHelper.accessor("description", {
            header: "Description",
            cell: info => info.getValue(),
        }),
        columnHelper.accessor("icon", {
            header: "Icon",
            cell: info => info.getValue(),
        }),
        columnHelper.accessor("is_active", {
            header: "Status",
            cell: info => (
                <div className="flex items-center gap-4">
                    <Chip size="sm" color={info.getValue() ? "success" : "danger"} variant="flat">
                        {info.getValue() ? "Active" : "Inactive"}
                    </Chip>
                    <Switch
                        size="sm"
                        isSelected={info.getValue()}
                        onValueChange={(isSelected) => {
                            toggleMutation.mutate({
                                key: info.row.original.key,
                                isActive: isSelected
                            });
                        }}
                    />
                </div>
            ),
        }),
    ], []);

    const table = useReactTable({
        data: query.data || [],
        columns,
        state: {
            sorting,
        },
        onSortingChange: setSorting,
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
    });

    return (
        <PageContainer>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-900">System Modules</h1>
            </div>
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                <ZZBYDatatable
                    table={table}
                    isFetching={query.isLoading}
                    handleSort={(id) => {
                        const col = table.getColumn(id);
                        col?.toggleSorting();
                    }}
                />
            </div>
        </PageContainer>
    );
}
