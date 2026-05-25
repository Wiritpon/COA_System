import { Autocomplete, AutocompleteItem, BreadcrumbItem, Breadcrumbs, Button, Card, CardBody, CardFooter, CardHeader, Modal, ModalBody, ModalContent, ModalFooter, ModalHeader, Input, Table, TableBody, TableCell, TableColumn, TableHeader, TableRow, useDisclosure, addToast } from "@heroui/react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router";
import { client, fetcher } from "../../../../../src/client";
import { LotCreateDto, LotUpdateDto } from "../../../applications/dtos/lot.dto";
import { ZZBYFieldAsyncSelect, ZZBYFormFieldDatePicker, ZZBYFormFieldInput, ZZBYFormGeneratorWrapperProps, ZZBYFormWrapper } from "../../../../../src/public/components/ZZBYForm";
import { PageContainer } from "../../../../../src/public/components/PageContainer";
import { useState, useRef } from "react";
import { FaEdit, FaPlus, FaTrash } from "react-icons/fa";

const SUPERSCRIPTS: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '+': '⁺', '-': '⁻', '=': '⁼', '(': '⁽', ')': '⁾' }
const SUBSCRIPTS: Record<string, string> = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉', '+': '₊', '-': '₋', '=': '₌', '(': '₍', ')': '₎' }

function SuperInput({ value, onChange, placeholder, size = 'sm' }: { value: string, onChange: (v: string) => void, placeholder?: string, size?: 'sm' | 'md' }) {
    const inputRef = useRef<HTMLInputElement>(null)
    const [mode, setMode] = useState<'normal' | 'super' | 'sub'>('normal')

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (mode === 'normal') return
        const map = mode === 'super' ? SUPERSCRIPTS : SUBSCRIPTS
        const converted = map[e.key]
        if (converted) {
            e.preventDefault()
            const el = inputRef.current!
            const start = el.selectionStart ?? value.length
            const end = el.selectionEnd ?? value.length
            const newVal = value.slice(0, start) + converted + value.slice(end)
            onChange(newVal)
            setTimeout(() => { el.setSelectionRange(start + 1, start + 1) }, 0)
        } else if (e.key === 'Escape' || e.key === ' ') {
            setMode('normal')
        }
    }

    return (
        <div className="flex items-center gap-1">
            <input
                ref={inputRef}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={placeholder}
                className="w-full bg-default-100 hover:bg-default-200 rounded-xl px-3 py-1 text-sm focus:outline-none focus:bg-default-100 transition-colors"
                style={{ height: size === 'sm' ? '32px' : '40px' }}
            />
            <button onClick={() => { setMode(m => m === 'super' ? 'normal' : 'super'); inputRef.current?.focus() }}
                className={`text-xs px-1.5 py-0.5 border rounded whitespace-nowrap ${mode === 'super' ? 'bg-blue-500 text-white border-blue-500' : 'border-gray-300 hover:bg-gray-100'}`}>x²</button>
            <button onClick={() => { setMode(m => m === 'sub' ? 'normal' : 'sub'); inputRef.current?.focus() }}
                className={`text-xs px-1.5 py-0.5 border rounded whitespace-nowrap ${mode === 'sub' ? 'bg-blue-500 text-white border-blue-500' : 'border-gray-300 hover:bg-gray-100'}`}>x₂</button>
            <button onClick={() => { const el = inputRef.current!; const s = el.selectionStart ?? value.length; onChange(value.slice(0, s) + '≤' + value.slice(s)); setTimeout(() => { el.focus(); el.setSelectionRange(s + 1, s + 1) }, 0) }}
                className="text-xs px-1.5 py-0.5 border border-gray-300 rounded hover:bg-gray-100 whitespace-nowrap">≤</button>
            <button onClick={() => { const el = inputRef.current!; const s = el.selectionStart ?? value.length; onChange(value.slice(0, s) + '≥' + value.slice(s)); setTimeout(() => { el.focus(); el.setSelectionRange(s + 1, s + 1) }, 0) }}
                className="text-xs px-1.5 py-0.5 border border-gray-300 rounded hover:bg-gray-100 whitespace-nowrap">≥</button>
        </div>
    )
}

function TestResultSection({ lotId, productId }: { lotId: number, productId?: number }) {
    const addModal = useDisclosure()
    const queryClient = useQueryClient()
    const [editingId, setEditingId] = useState<number | null>(null)
    const [form, setForm] = useState({ indicatorName: '', resultValue: '', specificationValue: '', method: '', frequency: '' })

    const resultsQuery = useQuery({
        queryKey: ['lot-test-results', lotId],
        queryFn: async () => {
            const res = await client.api.certificate['test-results'].filter.post({
                page: 1, limit: 100,
                filter: [{ key: 'lotId' as any, operator: '=' as any, value: lotId }],
                sort: [], withAudit: false
            })
            return (res.data as any)?.data ?? []
        },
        enabled: !!lotId
    })

    const indicatorsQuery = useQuery({
        queryKey: ['test-indicators-all'],
        queryFn: async () => {
            const res = await client.api.certificate['test-indicators'].filter.post({
                page: 1, limit: 100, filter: [], sort: [], withAudit: false
            })
            return (res.data as any)?.data ?? []
        }
    })

    const specsQuery = useQuery({
        queryKey: ['product-test-specs', productId],
        queryFn: async () => {
            const res = await client.api.certificate['product-test-specs'].filter.post({
                page: 1, limit: 100,
                filter: [{ key: 'productId' as any, operator: '=' as any, value: productId }],
                sort: [], withAudit: false
            })
            return (res.data as any)?.data ?? []
        },
        enabled: !!productId
    })

    const results = resultsQuery.data ?? []
    const indicators = indicatorsQuery.data ?? []
    const specs = specsQuery.data ?? []

    const handleLoadFromProduct = async () => {
        if (!productId) return
        try {
            const [specsRes, indicatorsRes] = await Promise.all([
                client.api.certificate['product-test-specs'].filter.post({
                    page: 1, limit: 100,
                    filter: [{ key: 'productId' as any, operator: '=' as any, value: productId }],
                    sort: [], withAudit: false
                }),
                client.api.certificate['test-indicators'].filter.post({
                    page: 1, limit: 100, filter: [], sort: [], withAudit: false
                })
            ])
            const specs = (specsRes.data as any)?.data ?? []
            const indicators = (indicatorsRes.data as any)?.data ?? []

            const rows = specs.map((spec: any) => {
                const ind = indicators.find((i: any) => i.id === spec.indicatorId)
                return {
                    id: `load-${spec.id}-${Date.now()}`,
                    indicatorName: ind?.indicatorName ?? '',
                    resultValue: '',
                    specificationValue: spec.specificationValue ?? '',
                    method: spec.method ?? ind?.testMethod ?? '',
                    frequency: spec.frequency ?? ind?.frequency ?? '',
                }
            })
            setForm({ indicatorName: '', resultValue: '', specificationValue: '', method: '', frequency: '' })
            await queryClient.invalidateQueries({ queryKey: ['lot-test-results', lotId] })

            // บันทึกทุก row ลง DB
            for (const row of rows) {
                if (!row.indicatorName) continue
                await fetcher("/api/certificate/test-results", {
                    method: "POST",
                    body: {
                        lotId,
                        certificateId: null,
                        indicatorId: null,
                        indicatorName: row.indicatorName,
                        resultValue: row.resultValue || '-',
                        specificationValue: row.specificationValue || null,
                        method: row.method || null,
                        frequency: row.frequency || null,
                        testedDate: null,
                    } as any,
                    headers: {}
                })
            }
            await queryClient.invalidateQueries({ queryKey: ['lot-test-results', lotId] })
            addToast({ title: "โหลดข้อมูลสำเร็จ", color: "success" })
        } catch {
            addToast({ title: "โหลดข้อมูลไม่สำเร็จ", color: "danger" })
        }
    }

    const handleSave = async () => {
        if (!form.indicatorName || !form.resultValue) return

        if (editingId) {
            await fetcher("/api/certificate/test-results/:id", {
                method: "PUT",
                body: {
                    indicatorName: form.indicatorName,
                    resultValue: form.resultValue,
                    specificationValue: form.specificationValue || null,
                    method: form.method || null,
                    frequency: form.frequency || null,
                } as any,
                params: { id: editingId.toString() },
                headers: {}
            })
        } else {
            await fetcher("/api/certificate/test-results", {
                method: "POST",
                body: {
                    lotId,
                    certificateId: null,
                    indicatorId: null,
                    indicatorName: form.indicatorName,
                    resultValue: form.resultValue,
                    specificationValue: form.specificationValue || null,
                    method: form.method || null,
                    frequency: form.frequency || null,
                    testedDate: null,
                } as any,
                headers: {}
            })
        }

        await queryClient.invalidateQueries({ queryKey: ['lot-test-results', lotId] })
        addModal.onClose()
        setForm({ indicatorName: '', resultValue: '', specificationValue: '', method: '', frequency: '' })
        setEditingId(null)
    }

    const handleDelete = async (id: number) => {
        await fetcher("/api/certificate/test-results/:id", {
            method: "DELETE",
            params: { id: id.toString() },
            headers: {}, body: {}
        })
        await queryClient.invalidateQueries({ queryKey: ['lot-test-results', lotId] })
    }

    const handleEdit = (result: any) => {
        setEditingId(result.id)
        setForm({
            indicatorName: result.indicatorName ?? '',
            resultValue: result.resultValue,
            specificationValue: result.specificationValue ?? '',
            method: result.method ?? '',
            frequency: result.frequency ?? '',
        })
        addModal.onOpen()
    }

    return (
        <Card className="lg:col-span-2">
            <CardHeader className="font-bold">ผลการทดสอบ (พื้นฐาน)</CardHeader>
            <CardBody>
                <Table aria-label="lot-test-results" removeWrapper classNames={{ th: "rounded-none" }}>
                    <TableHeader>
                        <TableColumn>รายการ</TableColumn>
                        <TableColumn>ผลการทดสอบ</TableColumn>
                        <TableColumn>Specification</TableColumn>
                        <TableColumn>Method</TableColumn>
                        <TableColumn>Frequency</TableColumn>
                        <TableColumn>จัดการ</TableColumn>
                    </TableHeader>
                    <TableBody emptyContent="ยังไม่มีผลการทดสอบ">
                        {results.map((r: any) => (
                            <TableRow key={r.id}>
                                <TableCell>{r.indicatorName}</TableCell>
                                <TableCell>{r.resultValue}</TableCell>
                                <TableCell>{r.specificationValue ?? '-'}</TableCell>
                                <TableCell>{r.method ?? '-'}</TableCell>
                                <TableCell>{r.frequency ?? '-'}</TableCell>
                                <TableCell>
                                    <div className="flex gap-2">
                                        <Button isIconOnly size="sm" color="primary" onPress={() => handleEdit(r)}><FaEdit /></Button>
                                        <Button isIconOnly size="sm" color="danger" onPress={() => handleDelete(r.id)}><FaTrash /></Button>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardBody>
            <CardFooter className="flex gap-2">
                {productId && (
                    <Button color="secondary" variant="flat" onPress={handleLoadFromProduct}>
                        โหลดข้อมูลจากสินค้า
                    </Button>
                )}
                <Button onPress={() => { setEditingId(null); setForm({ indicatorName: '', resultValue: '', specificationValue: '', method: '', frequency: '' }); addModal.onOpen() }}>
                    <FaPlus /> เพิ่มผลการทดสอบ
                </Button>
            </CardFooter>

            <Modal isOpen={addModal.isOpen} onOpenChange={addModal.onOpenChange} disableAnimation>
                <ModalContent>
                    {(onClose) => (
                        <>
                            <ModalHeader>{editingId ? 'แก้ไข' : 'เพิ่ม'}ผลการทดสอบ</ModalHeader>
                            <ModalBody>
                                <div className="flex flex-col gap-3">
                                    <Autocomplete
                                        label="ชื่อรายการทดสอบ"
                                        placeholder="เช่น Moisture, pH"
                                        defaultInputValue={form.indicatorName}
                                        allowsCustomValue
                                        onInputChange={(val) => setForm({ ...form, indicatorName: val })}
                                        onSelectionChange={(key) => {
                                            if (key) {
                                                // หาจาก specs ของสินค้าก่อน
                                                const spec = specs.find((s: any) => String(s.indicatorId) === String(key))
                                                const ind = indicators.find((i: any) => String(i.id) === String(key))
                                                if (spec && ind) {
                                                    setForm({
                                                        ...form,
                                                        indicatorName: ind.indicatorName,
                                                        specificationValue: spec.specificationValue ?? '',
                                                        method: ind.testMethod ?? '',
                                                        frequency: ind.frequency ?? ''
                                                    })
                                                } else if (ind) {
                                                    setForm({ ...form, indicatorName: ind.indicatorName, method: ind.testMethod ?? '', frequency: ind.frequency ?? '' })
                                                }
                                            }
                                        }}
                                    >
                                        {specs.length > 0
                                            ? specs.map((spec: any) => {
                                                const ind = indicators.find((i: any) => i.id === spec.indicatorId)
                                                if (!ind) return null
                                                return (
                                                    <AutocompleteItem key={String(ind.id)} textValue={ind.indicatorName}>
                                                        {ind.indicatorName} {spec.specificationValue ? `(${spec.specificationValue})` : ''}
                                                    </AutocompleteItem>
                                                )
                                            }).filter(Boolean)
                                            : indicators.map((ind: any) => (
                                                <AutocompleteItem key={String(ind.id)} textValue={ind.indicatorName}>
                                                    {ind.indicatorName}
                                                </AutocompleteItem>
                                            ))
                                        }
                                    </Autocomplete>
                                    <div>
                                        <p className="text-sm text-gray-500 mb-1">ผลการทดสอบ</p>
                                        <SuperInput value={form.resultValue} onChange={(v) => setForm({ ...form, resultValue: v })} placeholder="เช่น 7.56%" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500 mb-1">Specification</p>
                                        <SuperInput value={form.specificationValue} onChange={(v) => setForm({ ...form, specificationValue: v })} placeholder="เช่น ≤10%" />
                                    </div>
                                    <Input label="Method" value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })} placeholder="เช่น Moisture Analyzer" />
                                    <Input label="Frequency" value={form.frequency} onChange={(e) => setForm({ ...form, frequency: e.target.value })} placeholder="เช่น Every lot" />
                                </div>
                            </ModalBody>
                            <ModalFooter>
                                <Button color="danger" variant="light" onPress={onClose}>ยกเลิก</Button>
                                <Button color="primary" onPress={handleSave}>บันทึก</Button>
                            </ModalFooter>
                        </>
                    )}
                </ModalContent>
            </Modal>
        </Card>
    )
}

export default function LotEdit() {
    const routeParams = useParams();
    const navigate = useNavigate();

    const idStr = routeParams.id as string;
    const id = idStr ? parseInt(idStr) : undefined;
    const mode: "EDIT" | "CREATE" = id ? "EDIT" : "CREATE"

    const queryKey = mode === "EDIT" ? ['lot', id] : ['lots']
    const entityName = "Lot"
    const validatorsOnSubmit = mode === "EDIT" ? LotUpdateDto : LotCreateDto

    const itemQuery = useQuery({
        queryKey: queryKey,
        queryFn: () => mode === "EDIT" ? client.api.certificate.lots({ id: id! }).get() : null,
        enabled: mode === "EDIT" && !!id
    })

    let formProps: ZZBYFormGeneratorWrapperProps<any>

    if (mode === "EDIT") {
        if (itemQuery.isLoading) return <div className="p-3">Loading...</div>
        if (itemQuery.error) throw itemQuery.error
        if (!itemQuery.data?.data) return (
            <div className="p-3">
                <div className="mb-4">Lot not found</div>
                <Button color="primary" onPress={() => window.history.back()}>Back</Button>
            </div>
        )

        const data = itemQuery.data.data as any

        formProps = {
            mode,
            defaultValues: {
                productId: data.productId,
                lotNumber: data.lotNumber,
                manufacturingDate: data.manufacturingDate ? new Date(data.manufacturingDate).toISOString().split('T')[0] : '',
                expiryDate: data.expiryDate ? new Date(data.expiryDate).toISOString().split('T')[0] : '',
                cityOfOrigin: data.cityOfOrigin ?? '',
                harvestingPeriod: data.harvestingPeriod ?? '',
            },
            validators: { onSubmit: validatorsOnSubmit },
            apiSubmit: (value: any) => fetcher("/api/certificate/lots/:id", {
                method: "PUT",
                body: value as any,
                params: { id: id!.toString() },
                headers: {}
            }),
            entityName,
            queryKey,
            redirectEdit: (id: string) => navigate(`/backoffice/certificate/lots/${id}`)
        }
    } else {
        formProps = {
            mode,
            defaultValues: {
                productId: null,
                lotNumber: '',
                manufacturingDate: new Date().toISOString().split('T')[0],
                expiryDate: new Date().toISOString().split('T')[0],
                cityOfOrigin: '',
                harvestingPeriod: '',
            },
            validators: { onSubmit: validatorsOnSubmit },
            apiSubmit: (value: any) => fetcher("/api/certificate/lots", {
                method: "POST",
                body: value as any,
                headers: {}
            }),
            entityName,
            queryKey,
            redirectEdit: (id: string) => navigate(`/backoffice/certificate/lots/${id}`, { replace: true })
        }
    }

    const backRoute = '/backoffice/certificate/lots'

    return (
        <ZZBYFormWrapper formProps={formProps}>
            {(form) => (
                <PageContainer>
                    <div className="mb-3 flex justify-between items-end py-3 -mt-3">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
                                {mode === "CREATE" ? "สร้าง Lot" : `Lot : ${id}`}
                            </h1>
                            <Breadcrumbs size="sm" className="mt-1.5">
                                <BreadcrumbItem href="/backoffice/dashboard">Dashboard</BreadcrumbItem>
                                <BreadcrumbItem href="/backoffice/certificate/lots">Lot สินค้า</BreadcrumbItem>
                                <BreadcrumbItem>{mode === "CREATE" ? "สร้างใหม่" : `#${id}`}</BreadcrumbItem>
                            </Breadcrumbs>
                        </div>
                        <div className="flex flex-row gap-3">
                            {mode === "EDIT" && (
                                <Button color="danger" variant="flat" onPress={async () => {
                                    if (!confirm(`ยืนยันลบ Lot #${id}?`)) return
                                    try {
                                        await fetcher("/api/certificate/lots/:id", {
                                            method: "DELETE",
                                            params: { id: id!.toString() },
                                            headers: {}, body: {}
                                        })
                                        addToast({ title: "ลบสำเร็จ", color: "success" })
                                        navigate(backRoute)
                                    } catch {
                                        addToast({ title: "เกิดข้อผิดพลาด", color: "danger" })
                                    }
                                }}>ลบ</Button>
                            )}
                            <Button variant="flat" onPress={() => navigate(backRoute)}>ยกเลิก</Button>
                            <Button color="primary" onPress={() => form.handleSubmit()}>บันทึก</Button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        <Card>
                            <CardHeader className="font-bold">ข้อมูล Lot</CardHeader>
                            <CardBody className="flex flex-col gap-3">
                                <ZZBYFieldAsyncSelect
                                    form={form}
                                    name="productId"
                                    label="เลือกสินค้า"
                                    queryFn={() => client.api.certificate.products.filter.post({
                                        page: 1, limit: 100, filter: [], sort: [], withAudit: false
                                    })}
                                    mapFn={(item: any) => ({ label: item.productName, value: String(item.id) })}
                                    afterSelectFn={(item: any) => form.setFieldValue('productId', Number(item?.id ?? item?.value))}
                                />
                                <ZZBYFormFieldInput form={form} name="lotNumber" label="Lot No" placeholder="เช่น 050368" />
                                <ZZBYFormFieldInput form={form} name="cityOfOrigin" label="City of Origin" placeholder="เช่น Kanchanaburi" />
                                <ZZBYFormFieldInput form={form} name="harvestingPeriod" label="Harvesting Period" placeholder="เช่น Jan - Mar 2025" />
                            </CardBody>
                        </Card>

                        <Card>
                            <CardHeader className="font-bold">วันที่</CardHeader>
                            <CardBody className="flex flex-col gap-3">
                                <ZZBYFormFieldDatePicker form={form} name="manufacturingDate" label="Manufacturing Date" />
                                <ZZBYFormFieldDatePicker form={form} name="expiryDate" label="Expiry Date" />
                            </CardBody>
                        </Card>

                        {mode === "EDIT" && id && <TestResultSection lotId={id} productId={(itemQuery.data?.data as any)?.productId} />}
                    </div>
                </PageContainer>
            )}
        </ZZBYFormWrapper>
    )
}