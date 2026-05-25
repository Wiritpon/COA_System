import { Autocomplete, AutocompleteItem, BreadcrumbItem, Breadcrumbs, Button, Card, CardBody, CardFooter, CardHeader, Modal, ModalBody, ModalContent, ModalFooter, ModalHeader, Select, SelectItem, Input, Table, TableBody, TableCell, TableColumn, TableHeader, TableRow, useDisclosure, addToast } from "@heroui/react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router";
import { client, fetcher } from "../../../../../src/client";
import { ProductCreateDto, ProductUpdateDto } from "../../../applications/dtos/product.dto";
import { ZZBYFormFieldInput, ZZBYFormFieldTextarea, ZZBYFormGeneratorWrapperProps, ZZBYFormWrapper } from "../../../../../src/public/components/ZZBYForm";
import { PageContainer } from "../../../../../src/public/components/PageContainer";
import { useState, useRef, useEffect } from "react";
import { FaEdit, FaPlus, FaTrash } from "react-icons/fa";

const SUPERSCRIPTS: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '+': '⁺', '-': '⁻', '=': '⁼', '(': '⁽', ')': '⁾' }
const SUBSCRIPTS: Record<string, string> = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉', '+': '₊', '-': '₋', '=': '₌', '(': '₍', ')': '₎' }

function SuperInput({ value, onChange, placeholder }: { value: string, onChange: (v: string) => void, placeholder?: string }) {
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
                style={{ height: '40px' }}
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

function ProductTestSpecSection({ productId }: { productId: number }) {
    const addModal = useDisclosure()
    const queryClient = useQueryClient()
    const [editingId, setEditingId] = useState<number | null>(null)
    const [form, setForm] = useState({ indicatorId: '', indicatorName: '', category: 'Physical', specificationValue: '', method: '', frequency: '' })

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

    const indicatorsQuery = useQuery({
        queryKey: ['test-indicators-all'],
        queryFn: async () => {
            const res = await client.api.certificate['test-indicators'].filter.post({
                page: 1, limit: 100, filter: [], sort: [], withAudit: false
            })
            return (res.data as any)?.data ?? []
        }
    })

    const specs = specsQuery.data ?? []
    const indicators = indicatorsQuery.data ?? []

    const getIndicatorName = (id: number) => {
        const ind = indicators.find((i: any) => i.id === id)
        return ind ? `${ind.indicatorName} (${ind.category})` : `#${id}`
    }

    const handleSave = async () => {
        if (!form.indicatorName || !form.specificationValue) return

        let indicatorId = form.indicatorId ? Number(form.indicatorId) : null

        // ถ้าไม่มี indicatorId ให้หาหรือสร้าง indicator ใหม่
        if (!indicatorId) {
            const existing = indicators.find((i: any) =>
                i.indicatorName.toLowerCase() === form.indicatorName.toLowerCase()
            )
            if (existing) {
                indicatorId = existing.id
            } else {
                const created = await fetcher("/api/certificate/test-indicators", {
                    method: "POST",
                    body: {
                        indicatorName: form.indicatorName,
                        category: form.category,
                        unit: null,
                        testMethod: null,
                        referenceStandard: null,
                        frequency: null,
                    } as any,
                    headers: {}
                })
                indicatorId = (created.data as any)?.id
                await queryClient.invalidateQueries({ queryKey: ['test-indicators-all'] })
            }
        }

        if (editingId) {
            await fetcher("/api/certificate/product-test-specs/:id", {
                method: "PUT",
                body: { specificationValue: form.specificationValue, method: form.method || null, frequency: form.frequency || null } as any,
                params: { id: editingId.toString() },
                headers: {}
            })
        } else {
            await fetcher("/api/certificate/product-test-specs", {
                method: "POST",
                body: { productId, indicatorId, specificationValue: form.specificationValue, method: form.method || null, frequency: form.frequency || null } as any,
                headers: {}
            })
        }
        await queryClient.invalidateQueries({ queryKey: ['product-test-specs', productId] })
        addModal.onClose()
        setForm({ indicatorId: '', indicatorName: '', category: 'Physical', specificationValue: '', method: '', frequency: '' })
        setEditingId(null)
    }

    const handleDelete = async (id: number) => {
        await fetcher("/api/certificate/product-test-specs/:id", {
            method: "DELETE",
            params: { id: id.toString() },
            headers: {},
            body: {}
        })
        await queryClient.invalidateQueries({ queryKey: ['product-test-specs', productId] })
    }

    const handleEdit = (spec: any) => {
        const ind = indicators.find((i: any) => i.id === spec.indicatorId)
        setEditingId(spec.id)
        setForm({
            indicatorId: String(spec.indicatorId),
            indicatorName: ind?.indicatorName ?? '',
            category: ind?.category ?? 'Physical',
            specificationValue: spec.specificationValue,
            method: spec.method ?? '',
            frequency: spec.frequency ?? '',
        })
        addModal.onOpen()
    }

    return (
        <Card className="lg:col-span-2">
            <CardHeader className="font-bold">ค่ามาตรฐานสินค้า</CardHeader>
            <CardBody>
                <Table aria-label="product-test-specs" removeWrapper classNames={{ th: "rounded-none" }}>
                    <TableHeader>
                        <TableColumn>รายการทดสอบ</TableColumn>
                        <TableColumn>Specification</TableColumn>
                        <TableColumn>จัดการ</TableColumn>
                    </TableHeader>
                    <TableBody emptyContent="ยังไม่มีค่ามาตรฐาน">
                        {specs.map((spec: any) => (
                            <TableRow key={spec.id} className="align-middle">
                                <TableCell>{getIndicatorName(spec.indicatorId)}</TableCell>
                                <TableCell>{spec.specificationValue}</TableCell>
                                <TableCell>
                                    <div className="flex gap-2">
                                        <Button isIconOnly size="sm" color="primary" onPress={() => handleEdit(spec)}>
                                            <FaEdit />
                                        </Button>
                                        <Button isIconOnly size="sm" color="danger" onPress={() => handleDelete(spec.id)}>
                                            <FaTrash />
                                        </Button>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardBody>
            <CardFooter>
                <Button onPress={() => { setEditingId(null); setForm({ indicatorId: '', indicatorName: '', category: 'Physical', specificationValue: '', method: '', frequency: '' }); addModal.onOpen() }}>
                    <FaPlus /> เพิ่มค่ามาตรฐาน
                </Button>
            </CardFooter>

            <Modal isOpen={addModal.isOpen} onOpenChange={addModal.onOpenChange} disableAnimation>
                <ModalContent>
                    {(onClose) => (
                        <>
                            <ModalHeader>{editingId ? 'แก้ไข' : 'เพิ่ม'}ค่ามาตรฐาน</ModalHeader>
                            <ModalBody>
                                <div className="flex flex-col gap-3">
                                    <Select
                                        label="ประเภทการทดสอบ"
                                        selectedKeys={[form.category]}
                                        isDisabled={!!editingId}
                                        onChange={(e) => setForm({ ...form, category: e.target.value, indicatorId: '', indicatorName: '' })}
                                    >
                                        <SelectItem key="Physical" textValue="Physical">Physical</SelectItem>
                                        <SelectItem key="Chemical" textValue="Chemical">Chemical</SelectItem>
                                        <SelectItem key="Microbiological" textValue="Microbiological">Microbiological</SelectItem>
                                    </Select>
                                    {editingId ? (
                                        <Input
                                            label="รายการทดสอบ"
                                            value={form.indicatorName}
                                            isReadOnly
                                        />
                                    ) : (
                                        <Autocomplete
                                            label="ชื่อรายการทดสอบ"
                                            placeholder="เช่น Moisture, pH, Total Plate Count"
                                            defaultInputValue={form.indicatorName}
                                            allowsCustomValue
                                            onInputChange={(val) => setForm({ ...form, indicatorName: val, indicatorId: '' })}
                                            onSelectionChange={(key) => {
                                                if (key) {
                                                    const ind = indicators.find((i: any) => String(i.id) === String(key))
                                                    if (ind) {
                                                        setForm({
                                                            ...form,
                                                            indicatorId: String(ind.id),
                                                            indicatorName: ind.indicatorName,
                                                            category: ind.category,
                                                        })
                                                    }
                                                }
                                            }}
                                        >
                                            {indicators
                                                .filter((i: any) => i.category === form.category)
                                                .map((ind: any) => (
                                                    <AutocompleteItem key={String(ind.id)} textValue={ind.indicatorName}>
                                                        {ind.indicatorName}
                                                    </AutocompleteItem>
                                                ))
                                            }
                                        </Autocomplete>
                                    )}
                                    <SuperInput
                                        value={form.specificationValue}
                                        onChange={(val) => setForm({ ...form, specificationValue: val })}
                                        placeholder="เช่น ≤ 10%"
                                    />
                                    <Input label="Method" placeholder="เช่น Moisture Analyzer" value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })} />
                                    <Input label="Frequency" placeholder="เช่น Every lot" value={form.frequency} onChange={(e) => setForm({ ...form, frequency: e.target.value })} />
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

export default function ProductEdit() {
    const routeParams = useParams();
    const navigate = useNavigate();

    const idStr = routeParams.id as string;
    const id = idStr ? parseInt(idStr) : undefined;
    const mode: "EDIT" | "CREATE" = id ? "EDIT" : "CREATE"

    const queryKey = mode === "EDIT" ? ['product', id] : ['products']
    const entityName = "Product"
    const validatorsOnSubmit = mode === "EDIT" ? ProductUpdateDto : ProductCreateDto

    const itemQuery = useQuery({
        queryKey: queryKey,
        queryFn: () => mode === "EDIT" ? client.api.certificate.products({ id: id! }).get() : null,
        enabled: mode === "EDIT" && !!id
    })

    // ─── Hooks ทั้งหมดต้องอยู่ก่อน early return ───────────
    const fileInputRef = useRef<HTMLInputElement>(null)
    const [uploading, setUploading] = useState(false)
    const [previewUrl, setPreviewUrl] = useState<string | null>(null)
    const [imageBase64, setImageBase64] = useState<string | null>(null)

    // โหลดรูปเดิมเป็น base64 ใน EDIT mode
    const existingImage = (itemQuery.data?.data as any)?.productImage
    useEffect(() => {
        if (existingImage && !previewUrl) {
            const filename = existingImage.split('/').pop()
            fetch(`/api/certificate/products/image-base64?file=${filename}`)
                .then(r => r.json())
                .then(data => { if (data.base64) setImageBase64(data.base64) })
                .catch(() => { })
        }
    }, [existingImage])

    const backRoute = '/backoffice/certificate/products'

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, form: any) => {
        const file = e.target.files?.[0]
        if (!file) return
        setUploading(true)
        try {
            const formData = new FormData()
            formData.append('file', file)
            const res = await fetch('/api/certificate/products/upload-image', {
                method: 'POST',
                body: formData
            })
            const data = await res.json()
            if (data.url) {
                form.setFieldValue('productImage', data.url)
                setPreviewUrl(data.url)
                // โหลด base64 ของรูปที่ upload ใหม่
                const filename = data.url.split('/').pop()
                fetch(`/api/certificate/products/image-base64?file=${filename}`)
                    .then(r => r.json())
                    .then(d => { if (d.base64) setImageBase64(d.base64) })
                    .catch(() => { })
                addToast({ title: "อัปโหลดสำเร็จ", color: "success" })
            }
        } catch {
            addToast({ title: "อัปโหลดไม่สำเร็จ", color: "danger" })
        } finally {
            setUploading(false)
        }
    }

    let formProps: ZZBYFormGeneratorWrapperProps<any>

    if (mode === "EDIT") {
        if (itemQuery.isLoading) return <div className="p-3">Loading...</div>
        if (itemQuery.error) throw itemQuery.error
        if (!itemQuery.data?.data) return (
            <div className="p-3">
                <div className="mb-4">Product not found</div>
                <Button color="primary" onPress={() => window.history.back()}>Back</Button>
            </div>
        )

        const data = itemQuery.data.data as any

        formProps = {
            mode,
            defaultValues: {
                productName: data.productName,
                productImage: data.productImage ?? '',
                plantName: data.plantName ?? '',
                partUsed: data.partUsed ?? '',
                shelfLife: data.shelfLife ?? '',
                description: data.description ?? '',
            },
            validators: { onSubmit: validatorsOnSubmit },
            apiSubmit: (value: any) => fetcher("/api/certificate/products/:id", {
                method: "PUT",
                body: value as any,
                params: { id: id!.toString() },
                headers: {}
            }),
            entityName,
            queryKey,
            redirectEdit: (id: string) => navigate(`/backoffice/certificate/products/${id}`)
        }
    } else {
        formProps = {
            mode,
            defaultValues: {
                productName: '',
                productImage: '',
                plantName: '',
                partUsed: '',
                shelfLife: '',
                description: '',
            },
            validators: { onSubmit: validatorsOnSubmit },
            apiSubmit: (value: any) => fetcher("/api/certificate/products", {
                method: "POST",
                body: value as any,
                headers: {}
            }),
            entityName,
            queryKey,
            redirectEdit: (id: string) => navigate(`/backoffice/certificate/products/${id}`, { replace: true })
        }
    }

    return (
        <ZZBYFormWrapper formProps={formProps}>
            {(form) => (
                <PageContainer>
                    <div className="mb-3 flex justify-between items-end py-3 -mt-3">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
                                {mode === "CREATE" ? "เพิ่มสินค้า" : `สินค้า : ${id}`}
                            </h1>
                            <Breadcrumbs size="sm" className="mt-1.5">
                                <BreadcrumbItem href="/backoffice/dashboard">Dashboard</BreadcrumbItem>
                                <BreadcrumbItem href="/backoffice/certificate/products">สินค้า</BreadcrumbItem>
                                <BreadcrumbItem>{mode === "CREATE" ? "เพิ่มใหม่" : `#${id}`}</BreadcrumbItem>
                            </Breadcrumbs>
                        </div>
                        <div className="flex flex-row gap-3">
                            {mode === "EDIT" && (
                                <Button color="danger" variant="flat" onPress={async () => {
                                    if (!confirm(`ยืนยันลบสินค้า #${id}?`)) return
                                    try {
                                        await fetcher("/api/certificate/products/:id", {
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
                            <CardHeader className="font-bold">ข้อมูลสินค้า</CardHeader>
                            <CardBody className="flex flex-col gap-3">
                                <ZZBYFormFieldInput form={form} name="productName" label="ชื่อสินค้า" placeholder="เช่น Curcuma Longa Powder" />
                                <ZZBYFormFieldInput form={form} name="plantName" label="Plant" placeholder="เช่น Curcuma longa L." />
                                <ZZBYFormFieldInput form={form} name="partUsed" label="Part Used" placeholder="เช่น Rhizome" />
                                <ZZBYFormFieldInput form={form} name="shelfLife" label="Shelf Life" placeholder="เช่น 2 Years" />
                            </CardBody>
                        </Card>

                        <Card>
                            <CardHeader className="font-bold">รายละเอียดเพิ่มเติม</CardHeader>
                            <CardBody className="flex flex-col gap-3">
                                <div className="hidden">
                                    <ZZBYFormFieldInput form={form} name="productImage" label="รูปภาพสินค้า (URL)" placeholder="เช่น /images/product.jpg" isReadOnly />
                                </div>
                                <div className="flex flex-col gap-2">
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept="image/*"
                                        className="hidden"
                                        onChange={(e) => {
                                            const file = e.target.files?.[0]
                                            if (file && file.size > 5 * 1024 * 1024) {
                                                addToast({ title: "ไฟล์ใหญ่เกินไป", description: "กรุณาเลือกไฟล์ขนาดไม่เกิน 5MB", color: "warning" })
                                                e.target.value = ''
                                                return
                                            }
                                            handleFileUpload(e, form)
                                        }}
                                    />
                                    <Button
                                        variant="flat"
                                        isLoading={uploading}
                                        onPress={() => fileInputRef.current?.click()}
                                    >
                                        {uploading ? 'กำลังอัปโหลด...' : 'เลือกรูปภาพ'}
                                    </Button>
                                    {imageBase64 && (
                                        <img
                                            src={imageBase64}
                                            alt="Product"
                                            className="w-full max-h-48 object-contain rounded-lg border"
                                        />
                                    )}
                                </div>
                                <ZZBYFormFieldTextarea form={form} name="description" label="Description" placeholder="รายละเอียดสินค้า" />
                            </CardBody>
                        </Card>

                        {mode === "EDIT" && id && <ProductTestSpecSection productId={id} />}
                    </div>
                </PageContainer>
            )}
        </ZZBYFormWrapper>
    )
}