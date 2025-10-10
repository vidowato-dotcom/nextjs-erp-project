'use client'

import { useState, useEffect } from "react"
import Swal from "sweetalert2"
import { Config } from "@/app/Config"
import axios from "axios"
import { BillSaleInteface } from "@/app/interface/BillSaleInterface"
import { BillSaleDetailInterface } from "@/app/interface/BillSaleDetailInterface"
import Modal from "@/app/erp/components/Modal"

export default function billSales() {
    const [billSales, setBillSales] = useState<BillSaleInteface[]>([])
    const [billSalesDetail, setBillSalesDetail] = useState<BillSaleDetailInterface[]>([])
    const [showModal, setShowModal] = useState<boolean>(false)

    useEffect(() => {
        fecthData()
    }, [])

    const fecthData = async () => {

        const url = `${Config.apiUrl}/api/reports/bill-sales`
        const token = localStorage.getItem(Config.tokenKey)
        const headers = {
            'Authorization': 'Bearer ' + token
        }
        try {
            const response = await axios.get(url, { headers });
            if (response.status == 200) {
                setBillSales(response.data)
            }

        } catch {
            Swal.fire({
                title: "Error",
                text: "Failed to fetch data",
                icon: "error"
            })
        }
    }

    const fetchDataBillSalesDetail = async (billSaleId: number) => {
        const url = `${Config.apiUrl}/api/reports/bill-sales-detail/${billSaleId}`
        const token = localStorage.getItem(Config.tokenKey)
        const headers = {
            'Authorization': 'Bearer ' + token
        }
        try {
            const response = await axios.get(url, { headers })
            if (response.status == 200) {
                setBillSalesDetail(response.data)
            }
        } catch (error) {
            Swal.fire({
                title: "Error",
                text: "Failed to fetch data",
                icon: "error"
            })
        }
    }

    const handleDelete = async(billSales : BillSaleInteface) => {
        const buttonConfirm = await Swal.fire({
            title:"ยืนยันการลบ",
            text:"คุณต้างการลบบิล" + billSales.id + "ใช่หรือไม่" ,
            icon:"question",
            showConfirmButton: true,
            showCancelButton : true
        })

        if(buttonConfirm.isConfirmed){
            const url = `${Config.apiUrl}/api/reports/bill-sales/${billSales.id}`
            const token = localStorage.getItem(Config.tokenKey)
            const headers = {
                'Authorization': 'Bearer ' + token
            }            

            const response = await axios.delete(url,{headers})
            if(response.status === 200){
                fecthData()
            }
        }
    }

    const handleOpenModal = (billSaleId: number) => {
        fetchDataBillSalesDetail(billSaleId)
        setShowModal(true)
    }

    const handleCloseModal = () => {
        setShowModal(false)
    }

    const handlePaid = async(id : number) =>{
     const buttonConfirm = await Swal.fire({
        title:"ยีนยันการชำระเงิน",
        text:"คุณต้องการยืนยันการชำระเงินของบิล " + id + "ใช่หรือไม่",
        icon:"question",
        showConfirmButton : true,
        showCancelButton : true
     })

     if(buttonConfirm.isConfirmed){
        const url = `${Config.apiUrl}/api/reports/bill-sales/${id}`
        const token = localStorage.getItem(Config.tokenKey)
        const headers = {
            'Authorization': 'Bearer ' + token
        }
        try{
         const response = await axios.put(url,{headers})
         if(response.status===200){
            fecthData()
         }
        }catch(error){
            Swal.fire({
                title:"Error",
                text:"Failed to update Paid Status",
                icon:"error"
            })
        }            
     }
    }


    const handleStatus = (status: string) => {
        if (status === 'paid') {
            return <div className="bg-green-600 text-white px-4 py-2 rounded-xl text-center">
                <i className="fas fa-check mr-2"></i>ชำระแล้ว</div>

        } else if (status === 'cancel') {
            return <div className="bg-red-600 text-white px-4 py-2 rounded-xl text-center">
                <i className="fas fa-times mr-2"></i>ยกเลิก </div>
        }
        else {
            return <div className="bg-blue-600 text-white px-4 py-2 rounded-xl text-center">
                <i className="fas fa-clock mr-2"></i>รอชำระ </div>
        }

    }


    return <div>
        <h1 className="text-2xl font-bold" >ใบเสร็จรับเงิน</h1>
        <div className="table-container mt-3">
            <table className="table table-bordered">
                <thead>
                    <tr>
                        <th>สถานะบิล</th>
                        <th>เลขบิล</th>
                        <th>วันที่</th>
                        <th>ยอดเงิน</th>
                        <th>ยกเลิก</th>
                    </tr>
                </thead>
                <tbody>
                    {billSales.map((item) => (
                        <tr key={item.id}>
                            <td>{handleStatus(item.status)}</td>
                            <td>{item.id}</td>
                            <td>{(new Date(item.createAt)).toLocaleDateString()}</td>
                            <td>{item.total.toLocaleString('th-TH',{minimumFractionDigits:2})}</td>
                            <td>
                                <button className="bg-blue-600 px-4 py-2 rounded-md text-white mr-1" onClick={() => handleOpenModal(item.id)}>
                                    <i className="fas fa-file mr-2"></i>
                                    ข้อมูลบิล
                                </button>
                                <button className="bg-red-500 px-4 py-2 rounded-md text-white mr-1" onClick={()=> handleDelete(item)}>
                                    <i className="fas fa-times mr-2"></i>
                                    ยกเลิก
                                </button>
                                <button className="bg-green-600 px-4 py-2 rounded-md text-white" onClick={()=> handlePaid(item.id)}
                                  disabled={item.status === "paid"}  style={{visibility : item.status === "paid" ? "hidden" : "visible"}} > 
                                    <i className="fas fa-check mr-2"></i>
                                    ชำระแล้ว
                                </button>
                            </td>
                        </tr>
                    ))
                    }
                </tbody>
            </table>
        </div>

        {showModal && (
            <Modal title="รายการบิลขาย" size="2xl" onClose={handleCloseModal}>
                <div className="table-container">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>รหัสสินค้า</th>
                                <th>รายการ</th>
                                <th className="text-right">จำนวน</th>
                                <th className="text-right">ราคา</th>
                                <th className="text-right">ยอดรวม</th>
                            </tr>
                        </thead>
                        <tbody>
                            {billSalesDetail.map((item => 
                               <tr key={item.id}>
                                <td>{item.production.id}</td>
                                <td>{item.production.name}</td>
                                <td className="text-right">{item.qty}</td>
                                <td className="text-right">{item.price.toLocaleString('th-TH',{minimumFractionDigits:2})}</td>
                                <td className="text-right">{(item.price * item.qty).toLocaleString('th-TH',{minimumFractionDigits:2})}</td>
                               </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Modal>
        )}
    </div>
}