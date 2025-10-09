'use client'

import { useState, useEffect } from "react"
import { ProductionInterface } from "@/app/interface/ProductionInterface"
import { Config } from '@/app/Config'
import axios from "axios"
import Modal from "@/app/erp/components/Modal"
import Swal from "sweetalert2"
import { SalesTempInterface } from "@/app/interface/SaleTempinterface"

export default function SalePage() {
    const [productions, setProductions] = useState<ProductionInterface[]>([])
    const [totalSale, setTotalSale] = useState<number>(0)
    const [qty, setQty] = useState<number>(0)
    const [discount, setDiscount] = useState<number>(0)
    const [showProductionModal, setShowProductionModal] = useState<boolean>(false)
    const [salesTemps, setSalesTemps] = useState<SalesTempInterface[]>([])
    const [salesTempsFilter,setSalesTempsFilter] = useState<SalesTempInterface[]>([])
    const [showModalEndSale, setShowModalEndSale] = useState<boolean>(false)
    const [inputMoney, setinputMoney] = useState<number>(0)
    const [returnMoney, setReturnMoney] = useState<number>(0)
    const [productSearch,setProductSearch] =useState<string>('')
    const [ProductionsFilter,setProductionsFilter] = useState<ProductionInterface[]>([])

    useEffect(() => {
        fetchProductions()
        fetchDataSalesTemp()
    }, [])

    useEffect(()=> {
      handleProductNameSearch()
    },[productSearch,salesTemps])


    useEffect(() => {
        let total = 0
        let SumQty = 0
        for (const salesTemp of salesTemps) {
            total += salesTemp.production.price * salesTemp.qty
            SumQty += salesTemp.qty
        }
        setQty(SumQty)
        setTotalSale(total)
    }, [salesTemps])

    const fetchProductions = async () => {
        const url = `${Config.apiUrl}/api/productions`
        const token = localStorage.getItem(Config.tokenKey)
        const headers = {
            'Authorization': 'Bearer ' + token
        }
        try {
            const response = await axios.get(url, { headers })
            if (response.status === 200) {
                
                const data: ProductionInterface[] = response.data
                setProductions(data)

                // Exclude products already present in salesTemps by id
                setProductionsFilter(
                    data.filter(p => !salesTemps.some(s => s.production.id === p.id))
                )
            }
        } catch (error) {
            console.log(error)
        }
    }

    const handleOpenProductionModal = () => {
        setShowProductionModal(true)
    }

    const handleCloseProductionModal = () => {
        setShowProductionModal(false)
    }

    const openModalEndSale = () => {
        setShowModalEndSale(true)
    }

    const closeModalEndSale = () => {
        setShowModalEndSale(false)
        setinputMoney(0)
        setReturnMoney(0)
        setDiscount(0)
    }

    const handleChooseProduction = async (production: ProductionInterface) => {
        const token = localStorage.getItem(Config.tokenKey)
        const url = `${Config.apiUrl}/api/sales-temp`
        const payload = {
            production: {
                id: production.id
            }
        }
        const headers = {
            'Authorization': 'Bearer ' + token
        }
        try {
            const response = await axios.post(url, payload, { headers })
            if (response.status === 200) {
                fetchDataSalesTemp()
                handleCloseProductionModal()
            }
        } catch (error) {
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'ไม่สามารถเลือกสินค้าได้'
            })
        }

    }

    const fetchDataSalesTemp = async () => {
        const url = `${Config.apiUrl}/api/sales-temp`
        const token = localStorage.getItem(Config.tokenKey)
        const headers = {
            'Authorization': 'Bearer ' + token
        }
        try {
            const response = await axios.get(url, { headers })
            if (response.status === 200) {
                setSalesTemps(response.data)
            }
        } catch (error) {
            console.log(error)
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'ไม่สามารถดึงข้อมูลการขายสินค้าได้'
            })
        }
    }

    const handleDeleteSalesTemp = async (id: number) => {
        const url = `${Config.apiUrl}/api/sales-temp/${id}`
        const token = localStorage.getItem(Config.tokenKey)
        const headers = {
            'Authorization': 'Bearer ' + token
        }
        const result = await Swal.fire({
            title: 'ยืนยัน',
            text: 'คุณต้องการลบข้อมูลการขายสินค้าไหม',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#3085d6'
        })
        if (result.isConfirmed) {
            try {
                const response = await axios.delete(url, { headers })
                if (response.status === 200) {
                    fetchDataSalesTemp()
                }
            } catch (error) {
                console.log(error)
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: 'ไม่สามารถลบข้อมูลการขายสินค้าได้'
                })
            }
        }
    }

    const handleUpQty = async (salesTemp: SalesTempInterface) => {
        const url = `${Config.apiUrl}/api/sales-temp/${salesTemp.id}`
        const token = localStorage.getItem(Config.tokenKey)
        const headers = {
            'Authorization': 'Bearer ' + token
        }
        const payload = {
            qty: salesTemp.qty + 1
        }
        try {
            const response = await axios.put(url, payload, { headers })
            if (response.status === 200) {
                fetchDataSalesTemp()
            }
        } catch (error) {
            console.log(error)
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'ไม่สามารถบันทึกข้อมูลการขายสินค้าได้'
            })
        }
    }

    const handleDownQty = async (salesTemp: SalesTempInterface) => {
        if (salesTemp.qty <= 0) {
            Swal.fire({
                title: 'Error',
                text: 'จำนวนสินค้าไม่สามารถลดลงได้',
                icon: 'error',
                confirmButtonColor: '#3085d6'
            })
            return
        }

        const url = `${Config.apiUrl}/api/sales-temp/${salesTemp.id}`
        const token = localStorage.getItem(Config.tokenKey)
        const headers = {
            'Authorization': 'Bearer ' + token
        }
        const payload = {
            qty: salesTemp.qty - 1
        }
        try {
            const response = await axios.put(url, payload, { headers })
            if (response.status === 200) {
                fetchDataSalesTemp()
            }
        } catch (error) {
            console.log(error)
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'ไม่สามารถบันทึกข้อมูลการขายสินค้าได้'
            })
        }
    }

    const handleChangeInputMoney = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value.trim()
        const doublevalue = Number(value)
        if (!isNaN(doublevalue)) {
            setinputMoney(doublevalue)
        } else {
            e.target.value = inputMoney.toString()
            return
        }

        setReturnMoney(doublevalue - (totalSale - discount))
    }

    const handleChangeDiscount = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value.trim()
        const doublevalue = Number(value)
        if (!isNaN(doublevalue)) {
            setDiscount(doublevalue)
        } else {
            e.target.value = discount.toString()
            return
        }

        setReturnMoney(inputMoney - (totalSale - doublevalue))
    }

    const handlePayfill = () => {
        setinputMoney(totalSale)
        setReturnMoney(0)
        setDiscount(0)
    }

    const handleEndSale = async () => {

        const confirmButton = await Swal.fire({
            title: 'ยืนยันการจบการขาย',
            text: 'คุณต้องการจบการขายหรือไม่',
            icon: 'warning',
            showConfirmButton: true,
            showCancelButton: true,
            confirmButtonColor: '#3085d6'
        })
        const url = `${Config.apiUrl}/api/sales-temp/end-sale`
        const token = localStorage.getItem(Config.tokenKey)
        const payload = {
            inputMoney: inputMoney,
            discount: discount,
            total: totalSale
        }
        const headers = {
            'Authorization': 'Bearer ' + token
        }
        if (confirmButton.isConfirmed) {
            try {
                const response = await axios.post(url, payload, { headers })
                if (response.status === 200) {
                    closeModalEndSale()
                    fetchDataSalesTemp()
                }
            } catch (error) {
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: 'ไม่สามารถจบการขายได้'
                })
            }
        }else{
            openModalEndSale()
        }
    }

    const handleProductNameSearch = () => {
        if (!productSearch.trim()) {
            setSalesTempsFilter(salesTemps)
            return
        }
        
        const term = productSearch.trim().toLowerCase()
        setSalesTempsFilter(
            salesTemps.filter(t => t.production.name.trim().toLowerCase().startsWith(term))
        )
    }

    return (
        <div className="container">
            <h1 className="text-2xl font-bold">ขายสินค้า</h1>
            <div className="flex justify-end">
                <span className="text-2xl font-bold bg-gray-950 px-4 py-2 rounded-md text-green-300 border border-green-300">
                    {totalSale.toLocaleString(
                        'th-TH', { minimumFractionDigits: 2 }
                    )}
                </span>
            </div>
            <div className="flex flex-col gap-2">
                <div className="flex gap-2">
                    <input type="text" placeholder="กรอกชื่อสินค้า" className="form-input"
                     onChange={(e) => setProductSearch(e.target.value)} />
                    <button className="button" onClick={handleOpenProductionModal}>
                        <i className="fas fa-search mr-3"></i>
                        ค้นหา
                    </button>
                </div>
                <div className="flex justify-end">
                    <button className="button" onClick={openModalEndSale}>
                        <i className="fas fa-check mr-3"></i>
                        จบการขาย
                    </button>
                </div>
                <div className="table-container">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>รหัสสินค้า</th>
                                <th>ชื่อสินค้า</th>
                                <th>ราคา</th>
                                <th>จำนวน</th>
                                <th>ราคารวม</th>
                                <th className="w-[120px]">จัดการ</th>
                            </tr>
                        </thead>
                        <tbody>
                            {salesTempsFilter.map(salesTemp => (
                                <tr key={salesTemp.id}>
                                    <td>{salesTemp.production.id}</td>
                                    <td>{salesTemp.production.name}</td>
                                    <td>{salesTemp.production.price.toLocaleString(
                                        'th-TH', { minimumFractionDigits: 2 }
                                    )}</td>
                                    <td>
                                        <div className="flex gap-2">
                                            <button className="table-action-btn table-edit-btn" onClick={() => handleDownQty(salesTemp)}>
                                                <i className="fas fa-minus"></i>
                                            </button>
                                            <span>{salesTemp.qty}</span>
                                            <button className="table-action-btn table-edit-btn" onClick={() => handleUpQty(salesTemp)}>
                                                <i className="fas fa-plus"></i>
                                            </button>
                                        </div>
                                    </td>
                                    <td>{(salesTemp.production.price * salesTemp.qty).toLocaleString(
                                        'th-TH', { minimumFractionDigits: 2 }
                                    )}</td>
                                    <td className="flex gap-2">
                                        <button className="table-action-btn table-delete-btn" onClick={() => handleDeleteSalesTemp(salesTemp.id)}>
                                            <i className="fas fa-trash"></i>
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <div className="flex gap-3">
                    จำนวน <span className="font-bold"> {salesTemps.length} </span> รายการ
                    และ <span className="font-bold"> {qty} </span> ชิ้น
                </div>
            </div>

            {showProductionModal && (
                <Modal id="sale-modal" title="สินค้า" size="xl" onClose={handleCloseProductionModal}>
                    <div className="table-container">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>เลือก</th>
                                    <th>รหัสสินค้า</th>
                                    <th>ชื่อสินค้า</th>
                                    <th>ราคา</th>
                                </tr>
                            </thead>
                            <tbody>
                                {ProductionsFilter.map(production => (
                                    <tr key={production.id}>
                                        <td>
                                            <button className="button" onClick={() => handleChooseProduction(production)}>
                                                <i className="fas fa-check mr-2"></i>
                                                เลือก
                                            </button>
                                        </td>
                                        <td>{production.id}</td>
                                        <td>{production.name}</td>
                                        <td>{production.price}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Modal>
            )}

            {showModalEndSale && (
                <Modal title="จบการขาย" size="xl" onClose={closeModalEndSale}>
                    <div className="flex flex-col gap-2">
                        <div>
                            <div className="text-2xl font-bol text-right mb-2 text-gray-500">ยอดเงินทั้งหมด</div>
                            <input type="text" disabled value={totalSale.toLocaleString()} className="text-right text-4xl font-bold" />
                        </div>
                        <div>
                            <div className="text-2xl font-bol text-right mb-2 mt-2 text-gray-500">รับเงิน</div>
                            <input type="text" value={inputMoney} className="input-money"
                                onChange={(e) => handleChangeInputMoney(e)} />
                        </div>
                        <div>
                            <div className="text-2xl font-bol text-right mb-2 mt-2 text-gray-500">ส่วนลด</div>
                            <input type="text" value={discount.toLocaleString()} className="input-discount"
                                onChange={(e) => handleChangeDiscount(e)} />
                        </div>
                        <div>
                            <div className="text-2xl font-bol text-right mb-2 mt-2 text-gray-500">เงินทอน</div>
                            <input type="text" disabled value={returnMoney.toLocaleString()} className="return-money" />
                        </div>
                        <div className="flex justify-end mt-5 gap-3">
                            <button className="button text-2xl" onClick={handlePayfill}>
                                <i className="fas fa-check mr-3"></i>
                                จ่ายพอดี
                            </button>
                            <button className="button text-2xl" onClick={handleEndSale}>
                                <i className="fas fa-check mr-3"></i>
                                จบการขาย
                            </button>
                        </div>
                    </div>
                </Modal>
            )}
        </div>
    )
}