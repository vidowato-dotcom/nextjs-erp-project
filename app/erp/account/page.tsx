'use client'

import { useState, useEffect } from "react"
import { Config } from "@/app/Config"
import axios from "axios"
import Swal from "sweetalert2"
import Modal from "@/app/erp/components/Modal"
import { ProductionInterface } from "@/app/interface/ProductionInterface"

export default function AccountPage() {
    const [productions, setProductions] = useState<ProductionInterface[]>([])
    const [id, setId] = useState(0)
    const [price, setPrice] = useState(0)
    const [name, setName] = useState('')
    const [showModal, setShowModal] = useState(false)

    useEffect(() => {
        fetchProductions()
    }, [])

    const fetchProductions = async () => {
        const url = `${Config.apiUrl}/api/productions`
        const token = localStorage.getItem(Config.tokenKey)
        const headers = {
            'Authorization': 'Bearer ' + token
        }
        try {
            const response = await axios.get(url, { headers })
            if (response.status === 200) {
                setProductions(response.data)
            }
        } catch (error) {
            console.log(error)
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'ไม่สามารถดึงข้อมูลการผลิตสินค้าได้'
            })
        }
    }

    const openModal = (id: number) => {
        const production = productions.find(production => production.id === id)
        if (production) {
            setShowModal(true)
            setId(production.id)
            setName(production.name)
            setPrice(production.price)
        }
    }

    const closeModal = () => {
        setShowModal(false)
        setId(0)
        setPrice(0)
    }

    const handleUpdatePrice = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        const url = `${Config.apiUrl}/api/productions/update-price/${id}`
        const token = localStorage.getItem(Config.tokenKey)
        const payload = {
            production: {
                id: id
            },
            price: price
        }
        const headers = {
            'Authorization': 'Bearer ' + token
        }
        try {
            const response = await axios.put(url, payload, { headers })
            if (response.status === 200) {
                Swal.fire({
                    icon: 'success',
                    title: 'Success',
                    text: 'บันทึกราคาขายสินค้าได้'
                })
                fetchProductions()
                closeModal()
            }
        } catch (error) {
            console.log(error)
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'ไม่สามารถบันทึกราคาขายสินค้าได้'
            })
        }
    }

    return (
        <div>
            <div className="text-xl font-bold">
                บัญชี</div>
            <div>
                <h2>กำหนดราคาขายสินค้า</h2>
            </div>
            <div className="table-container">
                <table className="table">
                    <thead>
                        <tr>
                            <th>ชื่อสินค้า</th>
                            <th style={{ textAlign: 'right' }}>ราคาขาย</th>
                            <th className="w-[250px]" style={{ textAlign: 'center' }}>แก้ไขราคา</th>
                        </tr>
                    </thead>
                    <tbody>
                        {productions.map(production => (
                            <tr key={production.id}>
                                <td>{production.name}</td>
                                <td style={{ textAlign: 'right' }}>{production.price}</td>
                                <td className="flex justify-center gap-2">
                                    <button className="table-action-btn table-edit-btn" onClick={() => openModal(production.id)}>
                                        <i className="fas fa-pencil"></i>
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {showModal && (
                <Modal id="account-modal" title="กำหนดราคาขายสินค้า" size="md" onClose={() => closeModal()}>
                    <form onSubmit={handleUpdatePrice}>
                        <div className="mb-4">
                            <label className="block mb-2">ชื่อสินค้า</label>
                            <input type="text" className="form-input" value={name} disabled readOnly />
                        </div>
                        <div className="mb-4">
                            <label className="block mb-2">ราคาขาย</label>
                            <input type="number" className="form-input" value={price} onChange={(e) => setPrice(parseFloat(e.target.value))} />
                        </div>
                        <div className="flex justify-end gap-2">
                            <button type="button" onClick={() => closeModal()} className="modal-btn modal-btn-cancel">
                                <i className="fas fa-times mr-2"></i>
                                ยกเลิก
                            </button>
                            <button type="submit" className="modal-btn modal-btn-submit" >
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