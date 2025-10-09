'use client'
import { useState, useEffect } from "react"
import { ProductionInterface } from "@/app/interface/ProductionInterface"
import axios from "axios"
import Swal from "sweetalert2"
import Modal from "@/app/erp/components/Modal"
import { Config } from "@/app/Config"
import Link from "next/link"

export default function ProductionPage() {
    const [productions, setProductions] = useState<ProductionInterface[]>([])
    const [showModal, setShowModal] = useState(false)
    const [editingProduction, setEditingProduction] = useState<ProductionInterface | null>(null)
    const [name, setName] = useState('')
    const [detail, setDetail] = useState('')


    useEffect(() => {
        fetchProductions()
    }, [])

    const fetchProductions = async () => {
        try {
            const url = `${Config.apiUrl}/api/productions`
            const token = localStorage.getItem(Config.tokenKey)
            const headers = {
                'Authorization': 'Bearer ' + token
            }
            const response = await axios.get(url, {
                headers: headers
            })
            if (response.status === 200) {
                setProductions(response.data)
            }
        }
        catch (error) {
            console.log(error)
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'ไม่สามารถดึงข้อมูลการผลิตสินค้าได้'
            })
        }
    }

    const handleAdd = () => {
        setEditingProduction(null)
        setName('')
        setDetail('')
        setShowModal(true)
    }

    const handleEdit = (production: ProductionInterface) => {
        setEditingProduction(production)
        setName(production.name)
        setDetail(production.detail)
        setShowModal(true)
    }

    const handleDelete = async (id: number) => {
        try {

            const result = await Swal.fire({
                title: 'ยืนยัน',
                text: 'คุณต้องการลบสินค้านี้หรือไม่',
                icon: 'warning',
                showCancelButton: true,
                confirmButtonColor: '#3085d6'
            })
            if (result.isConfirmed) {
                const url = `${Config.apiUrl}/api/productions/${id}`
                const token = localStorage.getItem(Config.tokenKey)
                const headers = {
                    'Authorization': 'Bearer ' + token
                }
                const response = await axios.delete(url, { headers })
                if (response.status === 200) {
                    Swal.fire({
                        icon: 'success',
                        title: 'Success',
                        text: 'ลบสินค้าเรียบรอบร้อย'
                    })
                    fetchProductions()
                }
            }
        }
        catch (error) {
            console.log(error)
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'ไม่สามารถลบสินค้าได้'
            })
        }
    }


    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        try {
            const url = editingProduction ? `${Config.apiUrl}/api/productions/${editingProduction.id}`
                : `${Config.apiUrl}/api/productions`
            const payload = {
                name: name,
                detail: detail
            }
            const token = localStorage.getItem(Config.tokenKey)
            const headers = {
                'Authorization': 'Bearer ' + token
            }
            if (editingProduction) {
                await axios.put(url, payload, { headers })
            } else {
                await axios.post(url, payload, { headers })
            }
            Swal.fire({
                icon: 'success',
                title: 'Success',
                text: editingProduction ? 'แก้ไขข้อมูลการผลิตสินค้าได้' : 'บันทึกข้อมูลการผลิตสินค้าได้'
            })
            setShowModal(false)
            setEditingProduction(null)
            setName('')
            setDetail('')
            fetchProductions()
        } catch (error) {
            console.log(error)
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'ไม่สามารถบันทึกข้อมูลการผลิตสินค้าได้'
            })
        }
    }


    return (
        <div className="container">
            <h1 className='text-2xl font-bold mp-5'>การผลิตสินค้า</h1>
            <div className="flex mb-3 mt-3 gap-2">
                <button className="button-add" onClick={handleAdd}>
                    <i className="fas fa-plus mr-2"></i>
                    เพิ่มการผลิต
                </button>
                <button className="button">
                    <Link href="/erp/material">
                    <i className="fas fa-box mr-2"></i>
                    วัตถุดิบ
                    </Link>
                </button>
            </div>
            <div className="table-container">
                <table className="table">
                    <thead>
                        <tr>
                            <th className="w-[200px]">ชื่อสินค้า</th>
                            <th>รายละเอียด</th>
                            <th className="w-[120px]">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {productions.map(production => (
                            <tr key={production.id}>
                                <td>{production.name}</td>
                                <td>{production.detail}</td>
                                <td className="flex gap-2">
                                    <Link href={`/erp/formula/${production.id}`} className="button" >
                                        <i className="fas fa-file-alt mr-2"></i>
                                        สูตร
                                    </Link>
                                    <Link href={`/erp/production/log/${production.id}`} className="button" >
                                        <i className="fas fa-list mr-2"></i>
                                        บันทึกการผลิต
                                    </Link>
                                    <Link href={`/erp/production/loss/${production.id}`} className="button" >
                                        <i className="fas fa-file-alt mr-2"></i>
                                         บันทึก loss
                                    </Link>
                                    <button className="table-action-btn table-edit-btn" onClick={() => handleEdit(production)}>
                                        <i className="fas fa-edit"></i>
                                    </button>
                                    <button className="table-action-btn table-delete-btn" onClick={() => handleDelete(production.id)}>
                                        <i className="fas fa-trash"></i>
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {showModal && (
                <Modal id="production-modal" title="ข้อมูลการผลิตสินค้า" size="md" onClose={() => setShowModal(false)}>
                    <form onSubmit={handleSubmit}>
                        <div className="mb-4">
                            <label className="block mb-2">ชื่อสินค้า</label>
                            <input type="text" className="form-input" value={name} onChange={(e) => setName(e.target.value)} />
                        </div>
                        <div className="mb-4">
                            <label className="block mb-2">รายละเอียด</label>
                            <input type="text" className="form-input" value={detail} onChange={(e) => setDetail(e.target.value)} />
                        </div>
                        <div className="flex justify-end gap-2">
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