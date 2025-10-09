'use client'
import { useState, useEffect } from "react"
import { MaterialInterface } from "@/app/interface/MaterialInterface"
import axios from "axios"
import Swal from "sweetalert2"
import Modal from "@/app/erp/components/Modal"
import { Config } from "@/app/Config"

export default function MaterialPage() {
    const [materials, setMaterials] = useState<MaterialInterface[]>([])
    const [showModal, setShowModal] = useState(false)
    const [id, setId] = useState(0)
    const [name, setName] = useState('')
    const [unitName, setUnitName] = useState('')
    const [qty, setQty] = useState(0)


    useEffect(() => {
        fetcData()
    }, [])

    const fetcData = async () => {
        const url = `${Config.apiUrl}/api/materials`
        const token = localStorage.getItem(Config.tokenKey)
        const headers = {
            'Authorization': 'Bearer ' + token
        }
        try {
            const response = await axios.get(url, { headers })
            if (response.status === 200) {
                setMaterials(response.data)
            }
        } catch (error) {
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'ไม่สามารถดึงข้อมูลวัตถุดิบได้'
            })
        }
    }

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault()
        const token = localStorage.getItem(Config.tokenKey)
        const payload = {
            name: name,
            unitName: unitName,
            qty: qty
        }
        const headers = {
            'Authorization': 'Bearer ' + token
        }        
        let status = 0
        try {
            if (id > 0) {
                const url = `${Config.apiUrl}/api/materials/${id}`
                const response = await axios.put(url, payload, { headers })
                status = response.status
            } else {
                const url = `${Config.apiUrl}/api/materials`
                const response = await axios.post(url, payload, { headers })
                status = response.status
            }
            if (status == 200) {
                Swal.fire({
                    icon: 'success',
                    title: 'Success',
                    text: 'บันทึกข้อมูลวัตถุดิบได้'
                })
                setShowModal(false)
                setId(0)
                setName('')
                setUnitName('')
                setQty(0)
                fetcData()
            }
        } catch (error) {
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'ไม่สามารถบันทึกข้อมูลวัตถุดิบได้'
            })
        }
    }

    const handleEdit = (id: number) => {
        const material = materials.find(material => material.id == id)

        if (material) {
            setId(material.id)
            setName(material.name)
            setUnitName(material.unitName)
            setQty(material.qty)
            setShowModal(true)
        }
    }

    const handleDelete = async (id: number) => {
     try{
        const result = await Swal.fire({
            title: 'ยืนยัน',
            text: 'คุณต้องการลบข้อมูลวัตถุดิบนี้หรือไม่',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#3085d6'
        })
        if (result.isConfirmed) {
            const url = `${Config.apiUrl}/api/materials/${id}`
            const token = localStorage.getItem(Config.tokenKey)
            const headers = {
                'Authorization': 'Bearer ' + token
            }
            const response = await axios.delete(url, { headers })
            if (response.status === 200) {
                Swal.fire({
                    icon: 'success',
                    title: 'Success',
                    text: 'ลบข้อมูลวัตถุดิบได้'
                })
            }
            fetcData()
        }
     }catch(error){
        console.log(error)
        Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'ไม่สามารถลบข้อมูลวัตถุดิบได้'
        })
     }
    }


    return (
        <div>
            <h1 className='text-2xl font-bold mp-5'>วัตถุดิบ</h1>
            <button className="button-add mt-3" onClick={() => setShowModal(true)}>
                <i className="fas fa-plus mr-2 "></i>
                เพิ่มรายการ
            </button>
            <div className="table-container mt-5">
                <table className="table">
                    <thead>
                        <tr>
                            <th>ชื่อ</th>
                            <th className="w-[120px]">หน่วย</th>
                            <th className="w-[120px]">จำนวน</th>
                            <th className="w-[120px]"></th>
                        </tr>
                    </thead>
                    <tbody>
                        {materials.map(material => (
                            <tr key={material.id}>
                                <td>{material.name}</td>
                                <td>{material.unitName}</td>
                                <td>{material.qty}</td>
                                <td className ="flex gap-2">
                                <button className="table-action-btn table-edit-btn" onClick={() => handleEdit(material.id)}>
                                    <i className="fas fa-pencil"></i>
                                </button>
                                <button className="table-action-btn table-delete-btn" onClick={() => handleDelete(material.id)}>
                                    <i className="fas fa-trash"></i>
                                </button>
                               
                               </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {showModal && (
                <Modal title="วัตถุดิบ" size="md" onClose={() => setShowModal(false)}>
                    <form onSubmit={handleSave}>
                        <div className="mt-2">
                            <label>ชื่อวัตถุดิบ</label>
                            <input type="text" className="form-input" value={name} onChange={(e) => setName(e.target.value)} />
                        </div>
                        <div className="mt-2">
                            <label>หน่วย</label>
                            <input type="text" className="form-input" value={unitName} onChange={(e) => setUnitName(e.target.value)} />
                        </div>
                        <div className="mt-2">
                            <label>จำนวน</label>
                            <input type="number" className="form-input" value={qty} onChange={(e) => setQty(Number(e.target.value))} />
                        </div>
                        <div className="flex justify-end gap-2 mt-4">
                            <button type="button" onClick={() => setShowModal(false)} className="modal-btn modal-btn-cancel">
                                <i className="fas fa-times mr-2"></i>
                                ยกเลิก
                            </button>
                            <button type="submit" className="modal-btn modal-btn-submit">
                                <i className="fas fa-check mr-2"></i>
                                บันทึก
                            </button>
                        </div>
                        </form>
                </Modal>
            )}
        </div>
    )
}
