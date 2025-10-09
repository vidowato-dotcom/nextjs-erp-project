'use client'

import { useState, useEffect } from "react"
import { FormulaInterface } from "@/app/interface/FormulaInterface"
import { ProductionInterface } from "@/app/interface/ProductionInterface"
import { MaterialInterface } from "@/app/interface/MaterialInterface"
import axios from "axios"
import { Config } from "@/app/Config"
import Modal from "@/app/erp/components/Modal"
import Swal from "sweetalert2"
import { useParams } from "next/navigation"

export default function FormulaPage() {
    const { id } = useParams()
    const [formulas, setFormulas] = useState<FormulaInterface[]>([])
    const [Production, setProduction] = useState<ProductionInterface | null>(null)
    const [showModal, setShowModal] = useState(false)
    const [materials, setMaterials] = useState<MaterialInterface[]>([])
    const [materialID, setMaterialID] = useState(0)
    const [qty, setQty] = useState(0)
    const [unit, setUnit] = useState('')


    useEffect(() => {
        fetchFormulas()
        fetchMaterials()
        fetchProduction()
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

    const fetchMaterials = async () => {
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
            console.log(error)
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'ไม่สามารถดึงข้อมูลวัตถุดิบได้'
            })
        }
    }

    const fetchFormulas = async () => {
        const url = `${Config.apiUrl}/api/formulas/production/${id}`
        const token = localStorage.getItem(Config.tokenKey)
        const headers = {
            'Authorization': 'Bearer ' + token
        }
        try {
            const response = await axios.get(url, { headers })
            console.log(response.status)
            if (response.status === 200) {
                setFormulas(response.data)
                console.log(formulas)
            }
        } catch (error) {
            console.log(error)
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'ไม่สามารถดึงข้อมูลส่วนผสมได้'
            })
        }
    }

    const openModal = () => {
        setMaterialID(materials[0]?.id || 0)
        setQty(0)
        setUnit('')
        setShowModal(true)
    }

    const closeModal = () => {
        setShowModal(false)
        setMaterialID(0)
        setQty(0)
        setUnit('')
    }

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault()
        const token = localStorage.getItem(Config.tokenKey)
        const payload = {
            qty: qty,
            unit: unit,
            material: {
                id: materialID
            },
            production: {
                id: Production?.id
            }

        }
        const headers = {
            'Authorization': 'Bearer ' + token
        }
        try {
            const url = `${Config.apiUrl}/api/formulas`
            const response = await axios.post(url, payload, { headers })
            if (response.status === 200) {
                Swal.fire({
                    icon: 'success',
                    title: 'Success',
                    text: 'บันทึกข้อมูลส่วนผสมได้'
                })

                setShowModal(false)
                setMaterialID(0)
                setQty(0)
                setUnit('')
                fetchFormulas()
                closeModal()
            }
        } catch (error) {
            console.log(error)
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'ไม่สามารถบันทึกข้อมูลส่วนผสมได้'
            })
        }
    }

    const handleDelete = async (id: number) => {
        const url = `${Config.apiUrl}/api/formulas/${id}`
        const token = localStorage.getItem(Config.tokenKey)
        const headers = {
            'Authorization': 'Bearer ' + token
        }
        try {
            const result = await Swal.fire({
                title: 'ยืนยัน',
                text: 'คุณต้องการลบข้อมูลส่วนผสมนี้หรือไม่',
                icon: 'warning',
                showConfirmButton: true,
                showCancelButton: true,
                confirmButtonColor: '#3085d6'
            })
            if (result.isConfirmed) {
                const response = await axios.delete(url, { headers })
                if (response.status === 200) {
                    Swal.fire({
                        icon: 'success',
                        title: 'Success',
                        text: 'ลบข้อมูลส่วนผสมได้'
                    })
                    fetchFormulas()
                }
            }
        } catch (error) {
            console.log(error)
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'ไม่สามารถลบข้อมูลส่วนผสมได้'
            })
        }
    }


    return (
        <div>
            <h1>สูตรการผลิต {Production?.name}</h1>
            <div className="flex gap-2 mt-3 mb-5">
                <button className="button-add" onClick={openModal}>
                    <i className="fas fa-plus mr-2 "></i>
                    เพิ่มส่วนผสม
                </button>
            </div>
            <div className="table-container">
                <table className="table">
                    <thead>
                        <tr>
                            <th>วัตถุดิบ</th>
                            <th className="w-[100px]" style={{textAlign : 'right'}}>จำนวน</th>
                            <th className="w-[100px]">หน่วย</th>
                            <th className="w-[50px]"></th>
                        </tr>
                    </thead>
                    <tbody>
                        {formulas.map((formula) => (
                            <tr key={formula.id}>
                                <td>{formula.material.name}</td>
                                <td className="text-right">{formula.qty}</td>
                                <td>{formula.unit}</td>
                                <td className="text-center gap-2">
                                    <button className="table-action-btn table-delete-btn" onClick={() => handleDelete(formula.id)}>
                                        <i className="fas fa-trash"></i>
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

                {showModal && (
                    <Modal title="เพิ่มส่วนผสม" size="md" onClose={closeModal}>
                        <div className="flex flex-col gap-2">
                            <div className="flex flex-col gap-2 mb-4">
                                <label htmlFor="material">วัตถุดิบ</label>
                                <select name="material" id="materials" value={materialID}
                                    onChange={(e) => setMaterialID(Number(e.target.value))}>
                                    {materials?.map((material) => (
                                        <option key={material.id} value={material.id}>{material.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label htmlFor="qty">จำนวน</label>
                                <input type="number" className="form-input" value={qty} onChange={(e) => setQty(Number(e.target.value))} />
                            </div>
                            <div className="mt-2">
                                <label htmlFor="unit">หน่วย</label>
                                <input type="text" className="form-input" value={unit} onChange={(e) => setUnit(e.target.value)} />
                            </div>
                            <div className="flex justify-end gap-2 mt-4">
                                <button type="button" onClick={closeModal} className="modal-btn modal-btn-cancel">
                                    <i className="fas fa-times mr-2"></i>
                                    ยกเลิก
                                </button>
                                <button type="submit" className="modal-btn modal-btn-submit" onClick={handleSave}>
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
