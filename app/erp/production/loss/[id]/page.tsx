'use client'
import { useState, useEffect } from "react"
import { ProductionLossInterface } from "@/app/interface/ProductionLossInterface"
import { ProductionInterface } from "@/app/interface/ProductionInterface"
import { Config } from "@/app/Config"
import axios from "axios"
import Swal from "sweetalert2"
import Modal from "@/app/erp/components/Modal"
import { useParams } from "next/navigation"

export default function ProductionLossPage() {
    const { id } = useParams()
    const [production, setProduction] = useState<ProductionInterface | null>(null)
    const [productionLosses, setProductionLosses] = useState<ProductionLossInterface[]>([])
    const [showModal, setShowModal] = useState(false)
    const [remark, setRemark] = useState('')
    const [qty, setQty] = useState(0)
    const [createAt, setCreateAt] = useState(new Date())
    const [productionLossId, setProductionLossId] = useState(0)

    useEffect(() => {
        fetchProduction()
        fetchProductionLosses()
    }, [])

    const fetchProduction = async () => {
        const url = `${Config.apiUrl}/api/productions/${id}`
        const token = localStorage.getItem(Config.tokenKey)
        const headers = {
            'Authorization': 'Bearer ' + token
        }
        try {
            const response = await axios.get(url, { headers })
            if (response.status === 200) {
                setProduction(response.data)
            }
        } catch (error) {
            console.log(error)
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'ไม่สามารถดึงข้อมูลการผลิตได้'
            })
        }
    }

    const fetchProductionLosses = async () => {
        const url = `${Config.apiUrl}/api/production-loss/${id}`
        const token = localStorage.getItem(Config.tokenKey)
        const headers = {
            'Authorization': 'Bearer ' + token
        }
        try {
            const response = await axios.get(url, { headers })
            if (response.status === 200) {
                setProductionLosses(response.data)
            }
        } catch (error) {
            console.log(error)
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'ไม่สามารถดึงข้อมูลการสูญเสียการผลิตได้'
            })
        }
    }

    const openModal = () => {
        setShowModal(true)
        setProductionLossId(0)
        setQty(0)
        setRemark('')
        setCreateAt(new Date())
    }

    const closeModal = () => {
        setShowModal(false)
        setProductionLossId(0)
        setQty(0)
        setRemark('')
        setCreateAt(new Date())
    }

    const handleSave = async () => {
        const token = localStorage.getItem(Config.tokenKey)
        const payload = {
            createAt: createAt,
            qty: qty,
            remark: remark,
            production: {
                id: id
            }
        }
        const headers = {
            'Authorization': 'Bearer ' + token
        }
        try {
            let status = 0
            if (productionLossId > 0) {
                const url = `${Config.apiUrl}/api/production-loss/${productionLossId}`
                const response = await axios.put(url, payload, { headers })
                status = response.status
            } else {
                const url = `${Config.apiUrl}/api/production-loss`
                const response = await axios.post(url, payload, { headers })
                status = response.status
            }
            if (status === 200) {
                Swal.fire({
                    icon: 'success',
                    title: 'Success',
                    text: 'บันทึกข้อมูลการสูญเสียการผลิตได้'
                })
                setProductionLossId(0)
                setQty(0)
                setRemark('')
                fetchProductionLosses()
                closeModal()
            }
        } catch (error) {
            console.log(error)
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'ไม่สามารถบันทึกข้อมูลการสูญเสียการผลิตได้'
            })
        }
    }

    const handleEdit = (productionLoss: ProductionLossInterface) => {
        setProductionLossId(productionLoss.id)
        setQty(productionLoss.qty)
        setRemark(productionLoss.remark)
        setCreateAt(new Date(productionLoss.createAt))
        setShowModal(true)
    }

    const handleDelete = async (id: number) => {
        const result = await Swal.fire({
            title: 'ยืนยัน',
            text: 'คุณต้องการลบข้อมูลการสูญเสียการผลิตไหม',
            icon: 'warning',
            showConfirmButton: true,
            showCancelButton: true,
            cancelButtonColor: '#d33',
        })
        if (result.isConfirmed) {
            const url = `${Config.apiUrl}/api/production-loss/${id}`
            const token = localStorage.getItem(Config.tokenKey)
            const headers = {
                'Authorization': 'Bearer ' + token
            }
            try {
                const response = await axios.delete(url, { headers })
                if (response.status === 200) {
                    Swal.fire({
                        icon: 'success',
                        title: 'Success',
                        text: 'ลบข้อมูลการสูญเสียการผลิตได้'
                    })
                    fetchProductionLosses()
                }
            } catch (error) {
                console.log(error)
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: 'ไม่สามารถลบข้อมูลการสูญเสียการผลิตได้'
                })
            }
        }
    }


    return (
        <div>
            <h1>บันทึกสินค้าที่ผลิตเสียหาย, ไม่สมบูรณ์ : {production?.name}</h1>
            <div className="flex gap-3 mt-3 mb-5">
                <button className="button-add" onClick={openModal}>
                    <i className="fas fa-plus mr-2 "></i>
                    เพิ่มข้อมูล
                </button>
            </div>
            <div className="table-container">
                <table className="table">
                    <thead>
                        <tr>
                            <th>วันที่</th>
                            <th style={{ textAlign: 'right' }}>จำนวน</th>
                            <th>หมายเหตุ</th>
                            <th className="w-[120px]"></th>
                        </tr>
                    </thead>
                    <tbody>
                        {productionLosses.map(productionLosses => (
                            <tr key={productionLosses.id}>
                                <td>{new Date(productionLosses.createAt).toLocaleDateString()}</td>
                                <td className="text-right">{productionLosses.qty}</td>
                                <td>{productionLosses.remark}</td>
                                <td className="flex gap-2 justify-center">
                                    <button className="table-action-btn table-delete-btn" onClick={() => handleDelete(productionLosses.id)}>
                                        <i className="fas fa-trash"></i>
                                    </button>
                                    <button className="table-action-btn table-edit-btn" onClick={() => handleEdit(productionLosses)}>
                                        <i className="fas fa-edit"></i>
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {showModal && (
                <Modal title="บันทึกสินค้าที่ผลิตเสียหาย, ไม่สมบูรณ์" size="md" onClose={closeModal}>
                    <div className="flex flex-col gap-3">
                        <div className="mt-2">
                            <label>วันที่</label>
                            <input type="date" value={createAt.toISOString().split('T')[0]} onChange={(e) => setCreateAt(new Date(e.target.value))} />
                        </div>
                        <div className="mt-2">
                            <label>จำนวน</label>
                            <input type="number" value={qty} onChange={(e) => setQty(Number(e.target.value))} />
                        </div>
                        <div className="mt-2">
                            <label>หมายเหตุ</label>
                            <input type="text" value={remark} onChange={(e) => setRemark(e.target.value)} />
                        </div>
                        <div className="flex justify-end gap-2">
                            <button type="button" onClick={() => setShowModal(false)} className="modal-btn modal-btn-cancel">
                                <i className="fas fa-times mr-2"></i>
                                ยกเลิก
                            </button>
                            <button type="submit" onClick={handleSave} className="modal-btn modal-btn-submit">
                                <i className="fas fa-check mr-2"></i>
                                บันทึก
                            </button>
                        </div>
                    </div>
                </Modal>
            )}

        </div>
    )
}