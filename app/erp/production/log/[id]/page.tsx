'use client'
import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { ProductionLogInterface } from '@/app/interface/ProductionLogInterface'
import { ProductionInterface } from '@/app/interface/ProductionInterface'
import { MaterialInterface } from '@/app/interface/MaterialInterface'
import { Config } from '@/app/Config'
import axios from 'axios'
import Swal from 'sweetalert2'
import Modal from '@/app/erp/components/Modal'



export default function ProductionLogPage() {
    const { id } = useParams()
    const [production, setProduction] = useState<ProductionInterface | null>(null)
    const [productionLogs, setProductionLogs] = useState<ProductionLogInterface[]>([])
    const [showModal, setShowModal] = useState(false);
    const [remark, setRemark] = useState('')
    const [qty, setQty] = useState(0)
    const [createAt, setCreateAt] = useState(new Date())
    const [ProductionLogID, setProductionLogID] = useState(0)

    useEffect(() => {
        fetchProduction()
        fetchProductionLog()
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


    const fetchProductionLog = async () => {
        const url = `${Config.apiUrl}/api/production-logs/${id}`
        const token = localStorage.getItem(Config.tokenKey)
        const headers = {
            'Authorization': 'Bearer ' + token
        }

        console.log(url)
        try {
            const response = await axios.get(url, { headers })
            if (response.status === 200) {
                setProductionLogs(response.data)
            }
        } catch (error) {
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'ไม่สามารถดึงข้อมูลการผลิตได้'
            })
        }
    }

    const openModal = () => {
        setShowModal(true)
        setProductionLogID(0)
        setQty(0)
        setRemark('')
    }

    const closeModal = () => {
        setShowModal(false)
        setProductionLogID(0)
        setQty(0)
        setRemark('')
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
        let status = 0
        try {
            if (ProductionLogID > 0) {
                const url = `${Config.apiUrl}/api/production-logs/${ProductionLogID}`
                const response = await axios.put(url, payload, { headers })
                status = response.status
            } else {
                const url = `${Config.apiUrl}/api/production-logs`
                const response = await axios.post(url, payload, { headers })
                status = response.status
            }
            if (status == 200) {
                Swal.fire({
                    icon: 'success',
                    title: 'Success',
                    text: 'บันทึกข้อมูลการผลิตได้'
                })
                setShowModal(false)
                setProductionLogID(0)
                setQty(0)
                setRemark('')
                fetchProductionLog()
                closeModal()
            }

        } catch (error) {
            console.log(error)
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'ไม่สามารถบันทึกข้อมูลการผลิตได้'
            })
        }
    }

    const handleEdit = (productionLog: ProductionLogInterface) => {
        setProductionLogID(productionLog.id)
        setQty(productionLog.qty)
        setRemark(productionLog.remark)
        setCreateAt(new Date(productionLog.createAt))
        setShowModal(true)
    }

    const handleDelete = async (id: number) => {
        const result = await Swal.fire({
            title: 'ยืนยัน',
            text: 'คุณต้องการลบข้อมูลการผลิตไหม',
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#3085d6'
        })
        if (result.isConfirmed) {
            const url = `${Config.apiUrl}/api/production-logs/${id}`
            const token = localStorage.getItem(Config.tokenKey)
            const headers = {
                'Authorization': 'Bearer ' + token
            }
            try {
                const response = await axios.delete(url, { headers })
                if (response.status == 200) {
                    Swal.fire({
                        icon: 'success',
                        title: 'Success',
                        text: 'ลบข้อมูลการผลิตได้'
                    })
                    fetchProductionLog()
                }
            }
            catch (error) {
                console.log(error)
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: 'ไม่สามารถลบข้อมูลการผลิตได้'
                })
            }
            fetchProductionLog()
        }

    }


    return (
        <div>
            <h1>บันทึกการผลิต ของสินค้า :  {production?.name}</h1>
            <div className="flex flex-col gap-3 mt-3"></div>
            <div className="mb-5">
                <button className="button-add" onClick={openModal}>
                    <i className="fas fa-plus mr-2"></i>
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
                        {productionLogs.map(productionLog => (
                            <tr key={productionLog.id}>
                                <td>{new Date(productionLog.createAt).toLocaleDateString()}</td>
                                <td className="text-right">{productionLog.qty}</td>
                                <td>{productionLog.remark}</td>
                                <td className="flex gap-2 justify-center">
                                    <button className="table-action-btn table-edit-btn" onClick={() => handleEdit(productionLog)}>
                                        <i className="fas fa-pencil"></i>
                                    </button>
                                    <button className="table-action-btn table-delete-btn" onClick={() => handleDelete(productionLog.id)}>
                                    <i className="fas fa-trash"></i>
                                </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {showModal && (
                <Modal title="เพิ่มข้อมูลการผลิต" size="md" onClose={() => setShowModal(false)}>
                    <div className="felx flex-cal gap-3">
                        <div className="mt-2">
                            <label>วันที่</label>
                            <input type="date" value={createAt.toISOString().split('T')[0]} 
                            onChange={(e) => setCreateAt(new Date(e.target.value))} />
                        </div>
                        <div className="mt-2">
                             <label>จำนวน</label>
                             <input type="number" value={qty} onChange={(e) => setQty(Number(e.target.value))} />
                        </div>
                        <div className="mt-2 mb-3">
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