import {
    BreadcrumbItem, Breadcrumbs, Button, Card, CardBody, CardHeader,
    Chip, Input, Radio, RadioGroup, Select, SelectItem, Spinner, Table,
    TableBody, TableCell, TableColumn, TableHeader, TableRow, Textarea,
    addToast
} from "@heroui/react";
import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { client, fetcher } from "../../../../../src/client";
import { FaTrash } from "react-icons/fa";
import { PageContainer } from "../../../../../src/public/components/PageContainer";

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

type LotRow = { id: string, indicatorName: string, resultValue: string, specificationValue: string, method: string, frequency: string }
type ManualRow = { id: string, category: string, indicatorName: string, specificationValue: string, method: string, frequency: string, resultValue: string }

export default function CertificateEdit() {
    const routeParams = useParams();
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const idStr = routeParams.id as string;
    const id = idStr ? parseInt(idStr) : undefined;
    const mode: "EDIT" | "CREATE" = id ? "EDIT" : "CREATE"
    const certId = mode === "EDIT" ? id : undefined
    const backRoute = '/backoffice/certificate/certificates'

    const [selectedProductId, setSelectedProductId] = useState<number | null>(null)
    const [selectedLotId, setSelectedLotId] = useState<number | null>(null)
    const [pendingLotId, setPendingLotId] = useState<number | null>(null)
    const [labNo, setLabNo] = useState('')
    const [certType, setCertType] = useState('coa')
    const [recommendedStorage, setRecommendedStorage] = useState('')
    const [remark, setRemark] = useState('')
    const [certificateInfo, setCertificateInfo] = useState('')
    const [lotRows, setLotRows] = useState<LotRow[]>([])
    const [manualRows, setManualRows] = useState<ManualRow[]>([])
    const [approvedAt, setApprovedAt] = useState<string | null>(null)
    const [saving, setSaving] = useState(false)
    const [approving, setApproving] = useState(false)

    const addManualRow = (category: string) => setManualRows(prev => [...prev, { id: `manual-${Date.now()}`, category, indicatorName: '', specificationValue: '', method: '', frequency: '', resultValue: '' }])
    const updateManualRow = (id: string, field: string, value: string) => setManualRows(prev => prev.map(r => r.id === id ? { ...r, [field]: value } : r))
    const deleteManualRow = (id: string) => setManualRows(prev => prev.filter(r => r.id !== id))
    const updateLotRow = (id: string, field: string, value: string) => setLotRows(prev => prev.map(r => r.id === id ? { ...r, [field]: value } : r))
    const deleteLotRow = (id: string) => setLotRows(prev => prev.filter(r => r.id !== id))

    const productsQuery = useQuery({
        queryKey: ['products-all'],
        queryFn: async () => {
            const res = await client.api.certificate.products.filter.post({ page: 1, limit: 100, filter: [], sort: [], withAudit: false })
            return (res.data as any)?.data ?? []
        }
    })

    const lotsQuery = useQuery({
        queryKey: ['lots-by-product', selectedProductId],
        queryFn: async () => {
            const res = await client.api.certificate.lots.filter.post({
                page: 1, limit: 100,
                filter: [{ key: 'productId' as any, operator: '=' as any, value: selectedProductId }],
                sort: [], withAudit: false
            })
            return (res.data as any)?.data ?? []
        },
        enabled: !!selectedProductId
    })

    const certQuery = useQuery({
        queryKey: ['certificate', id],
        queryFn: () => client.api.certificate.certificates({ id: id! }).get(),
        enabled: mode === "EDIT" && !!id
    })

    const existingResultsQuery = useQuery({
        queryKey: ['test-results-by-cert', id],
        queryFn: async () => {
            const res = await client.api.certificate['test-results'].filter.post({
                page: 1, limit: 100,
                filter: [{ key: 'certificateId' as any, operator: '=' as any, value: id }],
                sort: [], withAudit: false
            })
            return (res.data as any)?.data ?? []
        },
        enabled: mode === "EDIT" && !!id
    })

    useEffect(() => {
        if (mode === "EDIT" && certQuery.data?.data) {
            const data = certQuery.data.data as any
            setLabNo(data.labNo ?? '')
            setRecommendedStorage(data.recommendedStorage || '')
            setRemark(data.remark || '')
            setCertificateInfo(data.certificateInfo || '')
            if (data.isCoa) setCertType('coa')
            else if (data.isProductSpec) setCertType('productSpec')
            else if (data.isRawmatSpec) setCertType('rawmatSpec')
            setApprovedAt(data.approvedAt ?? null)
            client.api.certificate.lots({ id: data.lotId }).get().then((res) => {
                const lot = res.data as any
                if (lot?.productId) {
                    setSelectedProductId(lot.productId)
                    setPendingLotId(data.lotId)
                }
            })
        }
    }, [certQuery.data])

    useEffect(() => {
        if (mode === "EDIT" && existingResultsQuery.data && existingResultsQuery.data.length > 0) {
            const rows: LotRow[] = existingResultsQuery.data.map((r: any) => ({
                id: String(r.id),
                indicatorName: r.indicatorName ?? '',
                resultValue: r.resultValue ?? '',
                specificationValue: r.specificationValue ?? '',
                method: r.method ?? '',
                frequency: r.frequency ?? '',
            }))
            setLotRows(rows)
        }
    }, [existingResultsQuery.data])

    const products = productsQuery.data ?? []
    const lots = lotsQuery.data ?? []

    useEffect(() => {
        if (pendingLotId && lots.length > 0) {
            setSelectedLotId(pendingLotId)
            setPendingLotId(null)
        }
    }, [lots, pendingLotId])

    const handleSubmit = async () => {
        if (!selectedLotId || !labNo) {
            addToast({ title: "กรุณากรอกข้อมูลให้ครบ", color: "warning" })
            return
        }
        setSaving(true)
        try {
            const certPayload = {
                lotId: selectedLotId,
                employeeId: 1,
                labNo,
                isCoa: certType === 'coa',
                isProductSpec: certType === 'productSpec',
                isRawmatSpec: certType === 'rawmatSpec',
                issueDate: new Date().toISOString(),
                recommendedStorage: recommendedStorage || null,
                remark: remark || null,
                certificateInfo: certificateInfo || null,
                approvedAt: null,
            }

            let savedCertId = id
            if (mode === "CREATE") {
                const res = await fetcher("/api/certificate/certificates", { method: "POST", body: certPayload as any, headers: {} })
                savedCertId = (res.data as any)?.id
            } else {
                await fetcher("/api/certificate/certificates/:id", { method: "PUT", body: certPayload as any, params: { id: id!.toString() }, headers: {} })
            }

            // Save lot rows
            for (const row of lotRows) {
                if (!row.indicatorName) continue
                const existingId = !row.id.startsWith('manual-') ? parseInt(row.id) : null
                const existing = existingResultsQuery.data?.find((r: any) => r.id === existingId)
                const payload = {
                    indicatorName: row.indicatorName,
                    resultValue: row.resultValue,
                    specificationValue: row.specificationValue || null,
                    method: row.method || null,
                    frequency: row.frequency || null,
                }
                if (mode === "EDIT" && existing) {
                    await fetcher("/api/certificate/test-results/:id", { method: "PUT", body: payload as any, params: { id: existing.id.toString() }, headers: {} })
                } else {
                    await fetcher("/api/certificate/test-results", { method: "POST", body: { certificateId: savedCertId, lotId: null, indicatorId: null, testedDate: null, ...payload } as any, headers: {} })
                }
            }

            // Save manual rows
            for (const row of manualRows) {
                if (!row.indicatorName || !row.resultValue) continue
                await fetcher("/api/certificate/test-results", {
                    method: "POST",
                    body: { certificateId: savedCertId, lotId: null, indicatorId: null, indicatorName: row.indicatorName, resultValue: row.resultValue, specificationValue: row.specificationValue || null, method: row.method || null, frequency: row.frequency || null, testedDate: null } as any,
                    headers: {}
                })
            }

            addToast({ title: "บันทึกสำเร็จ", color: "success" })
            await queryClient.invalidateQueries({ queryKey: ['certificates'] })
            navigate(`/backoffice/certificate/certificates/${savedCertId}`)
        } catch (e) {
            addToast({ title: "เกิดข้อผิดพลาด", color: "danger" })
        } finally {
            setManualRows([])
            setSaving(false)
        }
    }

    const handleApprove = async () => {
        if (!confirm('ยืนยันอนุมัติ Certificate นี้?')) return
        setApproving(true)
        try {
            await fetcher("/api/certificate/certificates/:id/approve", { method: "POST", params: { id: id!.toString() }, headers: {}, body: {} })
            addToast({ title: "อนุมัติสำเร็จ", color: "success" })
            setApprovedAt(new Date().toISOString())
            await queryClient.invalidateQueries({ queryKey: ['certificates'] })
        } catch {
            addToast({ title: "เกิดข้อผิดพลาด", color: "danger" })
        } finally {
            setApproving(false)
        }
    }

    const renderLotRows = (rows: LotRow[]) => rows.map(r => (
        <TableRow key={r.id}>
            <TableCell><Input size="sm" value={r.indicatorName} onChange={e => updateLotRow(r.id, 'indicatorName', e.target.value)} /></TableCell>
            <TableCell><SuperInput value={r.specificationValue} onChange={v => updateLotRow(r.id, 'specificationValue', v)} /></TableCell>
            <TableCell><Input size="sm" value={r.method} onChange={e => updateLotRow(r.id, 'method', e.target.value)} /></TableCell>
            <TableCell><Input size="sm" value={r.frequency} onChange={e => updateLotRow(r.id, 'frequency', e.target.value)} /></TableCell>
            <TableCell><SuperInput placeholder="กรอกผล" value={r.resultValue} onChange={v => updateLotRow(r.id, 'resultValue', v)} /></TableCell>
            <TableCell><Button isIconOnly size="sm" color="danger" variant="flat" onPress={() => deleteLotRow(r.id)}><FaTrash /></Button></TableCell>
        </TableRow>
    ))

    if (mode === "EDIT" && certQuery.isLoading) return <div className="p-3">Loading...</div>

    return (
        <PageContainer>
            <div className="mb-3 flex justify-between items-end py-3 -mt-3">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
                        {mode === "CREATE" ? "สร้าง Certificate" : `Certificate : ${id}`}
                    </h1>
                    <Breadcrumbs size="sm" className="mt-1.5">
                        <BreadcrumbItem href="/backoffice/dashboard">Dashboard</BreadcrumbItem>
                        <BreadcrumbItem href="/backoffice/certificate/certificates">Certificate</BreadcrumbItem>
                        <BreadcrumbItem>{mode === "CREATE" ? "สร้างใหม่" : `#${id}`}</BreadcrumbItem>
                    </Breadcrumbs>
                </div>
                <div className="flex flex-row gap-3">
                    {mode === "EDIT" && (
                        <Button color="danger" variant="flat" onPress={async () => {
                            if (!confirm(`ยืนยันลบ Certificate #${id}?`)) return
                            try {
                                await fetcher("/api/certificate/certificates/:id", { method: "DELETE", params: { id: id!.toString() }, headers: {}, body: {} })
                                addToast({ title: "ลบสำเร็จ", color: "success" })
                                navigate(backRoute)
                            } catch { addToast({ title: "เกิดข้อผิดพลาด", color: "danger" }) }
                        }}>ลบ</Button>
                    )}
                    {mode === "EDIT" && (
                        approvedAt ? (
                            <Button color="success" variant="flat" isDisabled>✓ อนุมัติแล้ว</Button>
                        ) : (
                            <Button color="warning" variant="flat" isLoading={approving} onPress={handleApprove}>อนุมัติ</Button>
                        )
                    )}
                    {mode === "EDIT" && (
                        <Button variant="flat" isDisabled={!approvedAt} title={!approvedAt ? 'ต้องอนุมัติก่อนถึงจะ Export ได้' : ''} onPress={() => navigate(`/backoffice/certificate/certificates/${id}/pdf`)}>
                            Export PDF
                        </Button>
                    )}
                    <Button variant="flat" onPress={() => navigate(backRoute)}>ยกเลิก</Button>
                    <Button color="primary" isLoading={saving} onPress={handleSubmit}>บันทึก</Button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <Card>
                    <CardHeader className="font-bold">เลือกสินค้าและ Lot</CardHeader>
                    <CardBody className="flex flex-col gap-3">
                        <Select label="เลือกสินค้า" selectedKeys={selectedProductId ? [String(selectedProductId)] : []}
                            onChange={(e) => { setSelectedProductId(Number(e.target.value)); setSelectedLotId(null); setLotRows([]) }}>
                            {products.map((p: any) => <SelectItem key={String(p.id)}>{p.productName}</SelectItem>)}
                        </Select>
                        <Select label="เลือก Lot" isDisabled={!selectedProductId} selectedKeys={selectedLotId ? [String(selectedLotId)] : []}
                            onChange={async (e) => {
                                const lotId = Number(e.target.value)
                                setSelectedLotId(lotId)
                                setLotRows([])
                                setManualRows([])
                                try {
                                    const certRes = await client.api.certificate.certificates.filter.post({
                                        page: 1, limit: 1,
                                        filter: [{ key: 'lotId' as any, operator: '=' as any, value: lotId }],
                                        sort: [], withAudit: false
                                    })
                                    const existingCert = (certRes.data as any)?.data?.[0]
                                    const sourceFilter = existingCert
                                        ? { key: 'certificateId' as any, operator: '=' as any, value: existingCert.id }
                                        : { key: 'lotId' as any, operator: '=' as any, value: lotId }
                                    const trRes = await client.api.certificate['test-results'].filter.post({
                                        page: 1, limit: 100, filter: [sourceFilter], sort: [], withAudit: false
                                    })
                                    const results = (trRes.data as any)?.data ?? []
                                    if (results.length > 0) {
                                        setLotRows(results.map((r: any) => ({
                                            id: `prefill-${r.id}`,
                                            indicatorName: r.indicatorName ?? '',
                                            resultValue: r.resultValue ?? '',
                                            specificationValue: r.specificationValue ?? '',
                                            method: r.method ?? '',
                                            frequency: r.frequency ?? '',
                                        })))
                                    }
                                } catch { }
                            }}>
                            {lots.map((l: any) => <SelectItem key={String(l.id)}>{l.lotNumber}</SelectItem>)}
                        </Select>
                        <Input label="Lab No" placeholder="เช่น 275-25" value={labNo} onChange={(e) => setLabNo(e.target.value)} />
                    </CardBody>
                </Card>

                <Card>
                    <CardHeader className="font-bold">ประเภทเอกสาร</CardHeader>
                    <CardBody>
                        <RadioGroup value={certType} onValueChange={setCertType}>
                            <Radio value="coa">Certificate of Analysis (COA)</Radio>
                            <Radio value="productSpec">Product Specification</Radio>
                            <Radio value="rawmatSpec">Raw Material Specification</Radio>
                        </RadioGroup>
                    </CardBody>
                </Card>

                <Card className="lg:col-span-2">
                    <CardHeader className="font-bold">
                        ผลการทดสอบ
                        {!selectedProductId && <span className="text-sm font-normal text-gray-400 ml-2">— เลือกสินค้าก่อน</span>}
                        {selectedProductId && !selectedLotId && <span className="text-sm font-normal text-gray-400 ml-2">— เลือก Lot ก่อน</span>}
                    </CardHeader>
                    <CardBody>
                        {!selectedLotId ? (
                            <p className="text-gray-400 text-sm">เลือกสินค้าและ Lot ก่อนเพื่อดูผลการทดสอบ</p>
                        ) : (
                            <Table aria-label="test-results" removeWrapper classNames={{ th: "rounded-none" }}>
                                <TableHeader>
                                    <TableColumn style={{ minWidth: '120px' }}>รายการ</TableColumn>
                                    <TableColumn style={{ minWidth: '160px' }}>Specifications</TableColumn>
                                    <TableColumn style={{ minWidth: '140px' }}>Method</TableColumn>
                                    <TableColumn style={{ minWidth: '100px' }}>Frequency</TableColumn>
                                    <TableColumn style={{ minWidth: '160px' }}>Test Results</TableColumn>
                                    <TableColumn style={{ width: '60px' }}>จัดการ</TableColumn>
                                </TableHeader>
                                <TableBody>
                                    {[
                                        ...renderLotRows(lotRows),
                                        ...manualRows.map(r => (
                                            <TableRow key={r.id}>
                                                <TableCell><SuperInput value={r.indicatorName} onChange={v => updateManualRow(r.id, 'indicatorName', v)} placeholder="ชื่อรายการ" /></TableCell>
                                                <TableCell><SuperInput value={r.specificationValue} onChange={v => updateManualRow(r.id, 'specificationValue', v)} /></TableCell>
                                                <TableCell><Input size="sm" value={r.method} onChange={e => updateManualRow(r.id, 'method', e.target.value)} /></TableCell>
                                                <TableCell><Input size="sm" value={r.frequency} onChange={e => updateManualRow(r.id, 'frequency', e.target.value)} /></TableCell>
                                                <TableCell><SuperInput value={r.resultValue} onChange={v => updateManualRow(r.id, 'resultValue', v)} placeholder="กรอกผล" /></TableCell>
                                                <TableCell><Button isIconOnly size="sm" color="danger" variant="flat" onPress={() => deleteManualRow(r.id)}><FaTrash /></Button></TableCell>
                                            </TableRow>
                                        )),
                                        <TableRow key="add-row">
                                            <TableCell colSpan={6}>
                                                <Button size="sm" variant="light" onPress={() => addManualRow('Physical')}>+ เพิ่มรายการ</Button>
                                            </TableCell>
                                        </TableRow>,
                                    ]}
                                </TableBody>
                            </Table>
                        )}
                    </CardBody>
                </Card>

                <Card className="lg:col-span-2">
                    <CardHeader className="font-bold">ข้อมูลเพิ่มเติม</CardHeader>
                    <CardBody className="flex flex-col gap-3">
                        <Textarea label="Recommended Storage" placeholder="เช่น Store in cool dry place..." value={recommendedStorage} onChange={(e) => setRecommendedStorage(e.target.value)} />
                        <Textarea label="Remark" placeholder="เช่น ขนาดบรรจุ 25 กิโลกรัม/ถุง" value={remark} onChange={(e) => setRemark(e.target.value)} />
                        <Textarea label="Certificate" placeholder="เช่น GHPs, HACCP, Halal certificated" value={certificateInfo} onChange={(e) => setCertificateInfo(e.target.value)} />
                    </CardBody>
                </Card>
            </div>
        </PageContainer>
    )
}