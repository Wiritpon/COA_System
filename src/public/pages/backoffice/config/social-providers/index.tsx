import { BreadcrumbItem, Breadcrumbs, Button, Chip, Table, TableBody, TableCell, TableColumn, TableHeader, TableRow, Tooltip, User } from "@heroui/react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { client } from "../../../../../client";
import { PageContainer } from "../../../../components/PageContainer";
import { SocialProviderEntity } from "../../../../../modules/config/domains/entities/social_provider.entity";

const columns = [
    { name: "PROVIDER", uid: "provider" },
    { name: "NAME", uid: "name" },
    { name: "CLIENT ID", uid: "clientId" },
    { name: "STATUS", uid: "status" },
    { name: "ACTIONS", uid: "actions" },
];

export default function SocialProviderIndex() {
    const navigate = useNavigate();

    const { data, isLoading } = useQuery({
        queryKey: ["social-providers"],
        queryFn: async () => {
            const res = await client.api.config["social-providers"].get();
            if (res.error) throw res.error;
            return res.data;
        }
    });

    const renderCell = (provider: SocialProviderEntity, columnKey: React.Key) => {
        const cellValue = provider[columnKey as keyof SocialProviderEntity];

        switch (columnKey) {
            case "provider":
                return (
                    <div className="flex flex-col">
                        <p className="text-bold text-sm capitalize">{provider.provider}</p>
                    </div>
                );
            case "name":
                return (
                    <div className="flex flex-col">
                        <p className="text-bold text-sm capitalize">{provider.name}</p>
                    </div>
                );
            case "clientId":
                return (
                    <div className="flex flex-col">
                        <p className="text-bold text-sm text-default-400">{provider.clientId}</p>
                    </div>
                );
            case "status":
                return (
                    <Chip className="capitalize" color={provider.isActive ? "success" : "danger"} size="sm" variant="flat">
                        {provider.isActive ? "Active" : "Inactive"}
                    </Chip>
                );
            case "actions":
                return (
                    <div className="relative flex items-center gap-2">
                        <Tooltip content="Edit provider">
                            <span className="text-lg text-default-400 cursor-pointer active:opacity-50" onClick={() => navigate(`/backoffice/system/config/social-providers/${provider.id}`)}>
                                <i className="fa-solid fa-pen-to-square"></i> Edit
                            </span>
                        </Tooltip>
                    </div>
                );
            default:
                return cellValue as React.ReactNode;
        }
    };

    return (
        <PageContainer>
            <div className="mb-3 flex justify-between items-end sticky top-0 z-20 bg-white/80 backdrop-blur-md py-3 -mt-3">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Social Providers</h1>
                    <Breadcrumbs size="sm" className="mt-1.5">
                        <BreadcrumbItem href="/backoffice/system">System</BreadcrumbItem>
                        <BreadcrumbItem href="/backoffice/system/config/social-providers">Social Providers</BreadcrumbItem>
                    </Breadcrumbs>
                </div>
                <Button color="primary" onPress={() => navigate('/backoffice/system/config/social-providers/create')}>
                    Add Provider
                </Button>
            </div>

            <Table aria-label="Example table with custom cells">
                <TableHeader columns={columns}>
                    {(column) => (
                        <TableColumn key={column.uid} align={column.uid === "actions" ? "center" : "start"}>
                            {column.name}
                        </TableColumn>
                    )}
                </TableHeader>
                <TableBody items={data?.data || []} emptyContent={"No rows to display."} isLoading={isLoading}>
                    {(item: SocialProviderEntity) => (
                        <TableRow key={item.id}>
                            {(columnKey) => <TableCell>{renderCell(item, columnKey)}</TableCell>}
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </PageContainer>
    );
}
