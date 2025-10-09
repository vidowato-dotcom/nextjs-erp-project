'use client'

import {useEffect,useState} from "react"
import { Config } from "@/app/Config"
import axios from "axios"
import Swal from "sweetalert2"

export default function Dashboard() {

  const [sumQTY, setSumqty] = useState(0)
  const [sumSale, setSumSale] = useState(0)
  const [sumProdcut,setSumProduct] = useState(0)
  const [sumLoss,setSumLoss] = useState(0)

   useEffect(() => {
    fetchData();
   },[])

   const fetchData = async() =>{

    const url = `${Config.apiUrl}/api/reports/dashboard`
    const token = localStorage.getItem(Config.tokenKey)
    const headers = {
        'Authorization': 'Bearer ' + token
    }

    try{
      const response = await axios.get(url,{headers})
      if(response.status === 200){
        const data = response.data
        console.log(data)
        setSumqty(data.sumQTY)
        setSumSale(data.sumIncome)
        setSumProduct(data.totalProduct)
        setSumLoss(data.sumLoss)

      }
    }catch(error){
       Swal.fire({
        title:'Error',
        text: error as string,
        icon: 'error'
       })
    }
  
  }


  return (
    <div>
      <div className="text-2xl font-bold mb-2">Dashboard</div>

      <div className="flex gap-2 text-end">
        <div className="flex flex-col gap-2 bg-blue-500 text-white rounded-lg p-2 w-full">
          <div>ยอดการผลิต (ชิ้น)</div>
          <div>{sumQTY}</div>
        </div>

        <div className="flex flex-col gap-2 bg-green-700 text-white rounded-lg p-2 w-full">
          <div>ยอดการขาย (บาท)</div>
          <div>{sumSale.toLocaleString("th-TH",{minimumFractionDigits : 2})}</div>
        </div>

        <div className="flex flex-col gap-2 bg-yellow-500 text-white rounded-lg p-2 w-full">
          <div>สินค้า</div>
          <div>{sumProdcut}</div>
        </div>

        <div className="flex flex-col gap-2 bg-red-400 text-white rounded-lg p-2 w-full">
          <div>Loss(ชิ้น)</div>
          <div>{sumLoss}</div>
        </div>
      </div>
    </div>
  )
}