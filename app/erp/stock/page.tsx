'use client'

import { useState, useEffect } from "react"
import { StoreInterface } from "@/app/interface/StoreInterface"
import { ProductionInterface } from "@/app/interface/ProductionInterface"
import { Config } from "@/app/Config"
import axios from "axios"
import Swal from "sweetalert2"
import Modal from "@/app/erp/components/Modal"
import { StoreImportInterface } from "@/app/interface/StoreImportInterface"
import { TransferStoreInterface } from "@/app/interface/TransferStoreInterface"

export default function StockPage() {
    const [stores, setStores] = useState<StoreInterface[]>([])
    const [showModal, setShowModal] = useState(false)
    const [id, setId] = useState(0)
    const [name, setName] = useState('')
    const [address, setAddress] = useState('')
    const [remark, setRemark] = useState('')

    const [productions, setProductions] = useState<ProductionInterface[]>([])
    const [productionId, setProductionId] = useState(0)

    const [showModalImport, setShowModalImport] = useState(false)
    const [totalProductionLog, setTotalProductionLog] = useState<number>(0)
    const [totalProductionLoss, setTotalProductionLoss] = useState<number>(0)
    const [totalProductionFree, setTotalProductionFree] = useState<number>(0)
    const [remarkImport, setRemarkImport] = useState<string>('')
    const [qtyImport, setQtyImport] = useState<number>(0)

    const [showModalHistory, setShowModalHistory] = useState(false)
    const [storeImports, setStoreImports] = useState<StoreImportInterface[]>([])

    const [showModalTransfer, setShowModalTransfer] = useState(false)
    const [fromStore, setFromStore] = useState<StoreInterface | null>(null)
    const [toStore, setToStore] = useState<StoreInterface | null>(null)
    const [toStoreId, setToStoreId] = useState<number>(0)
    const [productionTransferId, setProductionTransferId] = useState<number>(0)
    const [qtyTransfer, setQtyTransfer] = useState<number>(0)
    const [remarkTransfer, setRemarkTransfer] = useState<string>('')
    const [transferDate, setTransferDate] = useState<Date>(new Date())

    const [showModalTransferHistory, setShowModalTransferHistory] = useState(false)
    const [transferStore, setTransferStore] = useState<TransferStoreInterface[]>([])


    useEffect(() => {
        fetchStores()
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
                changeProduction(response.data[0].id)
            }
        } catch (error) {
            console.log(error)
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'ไม่สามารถดึงข้อมูลสินค้าได้'
            })
        }
    }

    const fetchStores = async () => {
        const url = `${Config.apiUrl}/api/stores`
        const token = localStorage.getItem(Config.tokenKey)
        const headers = {
            'Authorization': 'Bearer ' + token
        }
        try {
            const response = await axios.get(url, { headers })
            if (response.status === 200) {
                setStores(response.data)
            }
        } catch (error) {
            console.log(error)
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'ไม่สามารถดึงข้อมูลสต๊อคได้'
            })
        }
    }

    const fetchStoreImport = async (id: number) => {
        const url = `${Config.apiUrl}/api/stores/import/${id}`
        const token = localStorage.getItem(Config.tokenKey)
        const headers = {
            'Authorization': 'Bearer ' + token
        }
        try {
            const response = await axios.get(url, { headers })
            console.log(response.data)
            if (response.status === 200) {
                setStoreImports(response.data)
            }
        } catch (error) {
            console.log(error)
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'ไม่สามารถดึงข้อมูลประวัติการนำเข้าสต๊อกได้'
            })
        }
    }

    const fetchTransferHistory = async () => {
        const url = `${Config.apiUrl}/api/transfer-stock`
        const token = localStorage.getItem(Config.tokenKey)
        const headers = {
            'Authorization': 'Bearer ' + token
        }
        try {
            const response = await axios.get(url, { headers })
            if (response.status === 200) {
                setTransferStore(response.data)
            }
        } catch (error) {
            console.log(error)
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'ไม่สามารถดึงข้อมูลประวัติการโอนสินค้าได้'
            })
        }
    }

    const openModal = () => {
        setShowModal(true)
        setId(0)
        setName('')
        setAddress('')
        setRemark('')
    }

    const closeModal = () => {
        setShowModal(false)
        setId(0)
        setName('')
        setAddress('')
        setRemark('')
    }

    const handleModalImport = (id: number) => {
        setId(id)
        setShowModalImport(true)
        changeProduction(productions[0].id)
    }

    const closeModalImport = () => {
        setShowModalImport(false)
        setProductionId(0)
        setTotalProductionLog(0)
        setTotalProductionLoss(0)
        setTotalProductionFree(0)
        setRemarkImport('')
        setQtyImport(0)
    }

    const openModalHistory = (id: number) => {
        setId(id)
        fetchStoreImport(id)
        setShowModalHistory(true)
    }

    const closeModalHistory = () => {
        setShowModalHistory(false)
        setStoreImports([])
        setId(0)
    }

    const openModalTransfer = (storeFrom: StoreInterface) => {
        setShowModalTransfer(true)
        setFromStore(storeFrom)
        setProductionTransferId(productions[0].id)
        setToStoreId(stores.filter(store => store.id !== storeFrom.id)[0].id)
    }

    const closeModalTransfer = () => {
        setShowModalTransfer(false)
        setFromStore(null)
        setToStore(null)
        setQtyTransfer(0)
        setRemarkTransfer('')
        setTransferDate(new Date())
    }

    const openModalTransferHistory = () => {
        fetchTransferHistory()
        setShowModalTransferHistory(true)
    }

    const closeModalTransferHistory = () => {
        setShowModalTransferHistory(false)
    }

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault()
        const token = localStorage.getItem(Config.tokenKey)
        const payload = {
            name: name,
            address: address,
            remark: remark
        }
        const headers = {
            'Authorization': 'Bearer ' + token
        }
        let status = 0
        try {
            if (id > 0) {
                const url = `${Config.apiUrl}/api/stores/${id}`
                const response = await axios.put(url, payload, { headers })
                status = response.status
            } else {
                const url = `${Config.apiUrl}/api/stores`
                const response = await axios.post(url, payload, { headers })
                status = response.status
            }
            if (status === 200) {
                Swal.fire({
                    icon: 'success',
                    title: 'Success',
                    text: 'บันทึกข้อมูลสต๊อคได้'
                })
                setShowModal(false)
                setId(0)
                setName('')
                setAddress('')
                setRemark('')
                fetchStores()
            }
        } catch (error) {
            console.log(error)
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'ไม่สามารถบันทึกข้อมูลสต๊อคได้'
            })
        }
    }

    const handleDelete = async (id: number) => {
        const url = `${Config.apiUrl}/api/stores/${id}`
        const token = localStorage.getItem(Config.tokenKey)
        const headers = {
            'Authorization': 'Bearer ' + token
        }
        const result = await Swal.fire({
            title: 'ยืนยัน',
            text: 'คุณต้องการลบข้อมูลสต๊อคนี้หรือไม่',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#3085d6'
        })
        if (result.isConfirmed) {
            try {
                const response = await axios.delete(url, { headers })
                if (response.status === 200) {
                    Swal.fire({
                        icon: 'success',
                        title: 'Success',
                        text: 'ลบข้อมูลสต๊อคได้'
                    })
                    fetchStores()
                }
            } catch (error) {
                console.log(error)
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: 'ไม่สามารถลบข้อมูลสต๊อคได้'
                })
            }
        }
    }

    const handleEdit = (store: StoreInterface) => {
        setId(store.id)
        setName(store.name)
        setAddress(store.address)
        setRemark(store.remark)
        setShowModal(true)
    }

    const changeProduction = async (id: number) => {
        setProductionId(id)
        try {
            const url = `${Config.apiUrl}/api/stores/data-for-import/${id}`
            const token = localStorage.getItem(Config.tokenKey)
            const headers = {
                'Authorization': 'Bearer ' + token
            }
            const response = await axios.get(url, { headers })
            if (response.status === 200) {
                setTotalProductionLog(response.data.TotalProductionLog)
                setTotalProductionLoss(response.data.TotalProductionLoss)
                setTotalProductionFree(response.data.TotalProductionLog - response.data.TotalProductionLoss)
                console.log(response.data)
            }
        } catch (error) {
            console.log(error)
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'ไม่สามารถดึงข้อมูลสินค้าได้'
            })
        }
    }

    const handleImport = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()

        const token = localStorage.getItem(Config.tokenKey)
        const payload = {
            production: {
                id: productionId
            },
            store: {
                id: id
            },
            qty: qtyImport,
            remark: remarkImport,
            importDate: new Date().toISOString()
        }
        const headers = {
            'Authorization': 'Bearer ' + token
        }
        try {
            const url = `${Config.apiUrl}/api/stores/import`
            const response = await axios.post(url, payload, { headers })
            if (response.status === 200) {
                Swal.fire({
                    icon: 'success',
                    title: 'Success',
                    text: 'รับของเข้าสต๊อกได้'
                })
                closeModalImport()
            }
        } catch (error) {
            console.log(error)
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'ไม่สามารถรับของเข้าสต๊อกได้'
            })
        }

    }

    const handleDeleteImport = async (id: number, storeId: number) => {
        const url = `${Config.apiUrl}/api/stores/import/${id}`
        const token = localStorage.getItem(Config.tokenKey)
        const headers = {
            'Authorization': 'Bearer ' + token
        }
        const result = await Swal.fire({
            title: 'ยืนยัน',
            text: 'คุณต้องการลบข้อมูลประวัติการนำเข้าสต๊อกนี้หรือไม่',
            icon: 'warning',
            showConfirmButton: true,
            showCancelButton: true,
        })
        if (result.isConfirmed) {
            const response = await axios.delete(url, { headers })
            if (response.status === 200) {
            }
        }
        openModalHistory(storeId)
    }

    const handleTransferStore = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        const url = `${Config.apiUrl}/api/transfer-stock`
        const token = localStorage.getItem(Config.tokenKey)
        const payload = {
            fromStore: {
                id: fromStore?.id
            },
            toStore: {
                id: toStoreId
            },
            production: {
                id: productionTransferId
            },
            qty: qtyTransfer,
            remark: remarkTransfer,
            createAt: transferDate.toISOString()
        }
        const headers = {
            'Authorization': 'Bearer ' + token
        }
        try {
            const response = await axios.post(url, payload, { headers })
            if (response.status === 200) {
                Swal.fire({
                    icon: 'success',
                    title: 'Success',
                    text: 'โอนสินค้าได้'
                })
                closeModalTransfer()
            }
        }
        catch (error) {
            console.log(error)
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'ไม่สามารถโอนสินค้าได้'
            })
        }
    }

    const handleDeleteTransfer = async (id: number) => {
        const url = `${Config.apiUrl}/api/transfer-stock/${id}`
        const token = localStorage.getItem(Config.tokenKey)
        const headers = {
            'Authorization': 'Bearer ' + token
        }
        const result = await Swal.fire({
            title: 'ยืนยัน',
            text: 'คุณต้องการลบข้อมูลโอนสินค้าไหม',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#3085d6'
        })
        if (result.isConfirmed) {
            try {
                const response = await axios.delete(url, { headers })
                if (response.status === 200) {
                    fetchTransferHistory()
                }
            } catch (error) {
                console.log(error)
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: 'ไม่สามารถลบข้อมูลโอนสินค้าได้'
                })
            }

        }
        openModalTransferHistory()
    }


    return (
        <div>
            <h1 className="text-2xl font-bold">คลังสินค้า</h1>
            <div className="flex gap-2 mt-3 mb-5">
                <button className="button-add" onClick={openModal}>
                    <i className="fas fa-plus mr-2"></i>
                    เพิ่มรายการ
                </button>
                <button className="button-add" onClick={openModalTransferHistory}>
                    <i className="fas fa-history mr-2"></i>
                    ประวัติการโอนสินค้า
                </button>
            </div>
            <div className="table-container mt-3">
                <table className="table">
                    <thead>
                        <tr>
                            <th>ชื่อ</th>
                            <th>ที่อยู่</th>
                            <th>หมายเหตุ</th>
                            <th className="w-[120px]"></th>
                        </tr>
                    </thead>
                    <tbody>
                        {stores.map(store => (
                            <tr key={store.id}>
                                <td>{store.name}</td>
                                <td>{store.address}</td>
                                <td>{store.remark}</td>
                                <td>
                                    <div className="flex gap-1 justify-center">
                                        <button className="table-action-btn table-edit-btn" onClick={() => openModalTransfer(store)}>
                                            <i className="fas fa-exchange-alt mr-2"></i>
                                            โอนสินค้า
                                        </button>
                                        <button className="table-action-btn table-edit-btn" onClick={() => handleModalImport(store.id)}>
                                            <i className="fas fa-plus mr-2"></i>
                                            รับของเข้าสต๊อก
                                        </button>
                                        <button className="table-action-btn table-edit-btn" onClick={() => openModalHistory(store.id)}>
                                            <i className="fas fa-history mr-2"></i>
                                            ประวัติ
                                        </button>
                                        <button className="table-action-btn table-edit-btn" onClick={() => handleEdit(store)}>
                                            <i className="fas fa-edit"></i>
                                        </button>
                                        <button className="table-action-btn table-delete-btn" onClick={() => handleDelete(store.id)}>
                                            <i className="fas fa-trash"></i>
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {showModal && (
                <Modal title="เพิ่มรายการ" onClose={closeModal}>
                    <form onSubmit={(e) => handleSave(e)}>
                        <div className="mt-2">
                            <label>ชื่อ</label>
                            <input type="text" className="form-input" value={name}
                                onChange={(e) => setName(e.target.value)} />
                        </div>
                        <div className="mt-2">
                            <label>ที่อยู่</label>
                            <input type="text" className="form-input" value={address}
                                onChange={(e) => setAddress(e.target.value)} />
                        </div>
                        <div className="mt-2">
                            <label>หมายเหตุ</label>
                            <input type="text" className="form-input" value={remark}
                                onChange={(e) => setRemark(e.target.value)} />
                        </div>
                        <div className="flex justify-end gap-2 mt-4">
                            <button type="button" onClick={closeModal} className="modal-btn modal-btn-cancel">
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


            {showModalImport && (
                <Modal title="รับของเข้าสต๊อก" onClose={closeModalImport}>
                    <form onSubmit={(e) => handleImport(e)}>
                        <div>
                            <label>สินค้าที่จะนำเข้าสต๊อก</label>
                            <select className="form-input" value={productionId}
                                onChange={(e) => changeProduction(Number(e.target.value))}>
                                {productions.map(product => (
                                    <option key={product.id} value={product.id}>{product.name}</option>
                                ))}
                            </select>
                        </div>
                        <div className="mt-2">
                            <label>จำนวนที่ผลิต</label>
                            <input type="number" className="input-field" value={totalProductionLog} readOnly disabled />
                        </div>
                        <div className="mt-2">
                            <label>เสียหาย</label>
                            <input type="number" className="input-field" value={totalProductionLoss} readOnly disabled />
                        </div>
                        <div className="mt-2">
                            <label>คงเหลือ</label>
                            <input type="number" className="input-field" value={totalProductionFree} readOnly disabled />
                        </div>
                        <div className="mt-2">
                            <label>รับของเข้าสต๊อก</label>
                            <input type="number" className="input-field" value={qtyImport} onChange={(e) => setQtyImport(Number(e.target.value))} />
                        </div>
                        <div className="mt-2">
                            <label>หมายเหตุ</label>
                            <input type="text" className="input-field" value={remarkImport} onChange={(e) => setRemarkImport(e.target.value)} />
                        </div>
                        <div className="flex justify-end gap-2 mt-4">
                            <button type="button" onClick={closeModalImport} className="modal-btn modal-btn-cancel">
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

            {showModalHistory && (
                <Modal title="ประวัติการนำเข้าสต๊อก" size="2xl" onClose={closeModalHistory}>
                    <div className="table-container">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>สินค้า</th>
                                    <th>จำนวน</th>
                                    <th>หมายเหตุ</th>
                                    <th>วันที่</th>
                                    <th className="w-[60px]"></th>
                                </tr>
                            </thead>
                            <tbody>
                                {storeImports.map(storeImport => (
                                    <tr key={storeImport.id}>
                                        <td>{storeImport.production.name}</td>
                                        <td>{storeImport.qty}</td>
                                        <td>{storeImport.remark}</td>
                                        <td>{new Date(storeImport.importDate).toLocaleDateString()}</td>
                                        <td>
                                            <button className="table-action-btn table-delete-btn" onClick={() => handleDeleteImport(storeImport.id, storeImport.store.id)}>
                                                <i className="fas fa-trash"></i>
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Modal>
            )}


            {showModalTransfer && (
                <Modal title="โอนสินค้า" onClose={closeModalTransfer} size='xl'>
                    <form className='flex flex-col gap-2' onSubmit={(e) => handleTransferStore(e)}>
                        <div>
                            <label>ต้นทาง</label>
                            <input type="text" className="form-input" value={fromStore?.name} readOnly disabled />
                        </div>
                        <div>
                            <label>ปลายทาง</label>
                            <select className="form-input" value={(toStoreId)} onChange={(e) => setToStoreId(Number(e.target.value))}>
                                {stores.filter(store => store.id !== fromStore?.id).map(store => (
                                    <option key={store.id} value={store.id}>
                                        {store.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label>สินค้า</label>
                            <select className="form-input" value={(productionTransferId)} onChange={(e) => setProductionTransferId(Number(e.target.value))}>
                                {productions.map(production => (
                                    <option key={production.id} value={production.id}>
                                        {production.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label>จำนวน</label>
                            <input type="number" className="form-input" value={qtyTransfer} onChange={(e) => setQtyTransfer(Number(e.target.value))} />
                        </div>
                        <div>
                            <label>หมายเหตุ</label>
                            <input type="text" className="form-input" value={remarkTransfer} onChange={(e) => setRemarkTransfer(e.target.value)} />
                        </div>
                        <div>
                            <label>วันที่</label>
                            <input type="date" className="form-input" value={transferDate.toISOString().split('T')[0]} onChange={(e) => setTransferDate(new Date(e.target.value))} />
                        </div>
                        <div className="flex justify-end gap-2 mt-4">
                            <button type="button" onClick={closeModalTransfer} className="modal-btn modal-btn-cancel">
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

            {showModalTransferHistory && (
                <Modal title="ประวัติการโอนสินค้า" onClose={closeModalTransferHistory} size='3xl'>
                    <div className="table-container">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>ต้นทาง</th>
                                    <th>ปลายทาง</th>
                                    <th>สินค้า</th>
                                    <th>จำนวน</th>
                                    <th>หมายเหตุ</th>
                                    <th>วันที่</th>
                                    <th className="w-[60px]"></th>
                                </tr>
                            </thead>
                            <tbody>
                                {transferStore.map(transfer => (
                                    <tr key={transfer.id}>
                                        <td>{transfer.fromStore.name}</td>
                                        <td>{transfer.toStore.name}</td>
                                        <td>{transfer.production.name}</td>
                                        <td>{transfer.qty}</td>
                                        <td>{transfer.remark}</td>
                                        <td>{new Date(transfer.createAt).toLocaleDateString()}</td>
                                        <td>
                                            <button className="table-action-btn table-delete-btn" onClick={() => handleDeleteTransfer(transfer.id)}>
                                                <i className="fas fa-trash"></i>
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Modal>
            )}

        </div>
    )
}
