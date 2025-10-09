'use client'

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Config } from "@/app/Config"
import axios from "axios"
import Swal from "sweetalert2"

export default function EditProfile() {
    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')
    const [email, setEmail] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const router = useRouter()

    useEffect(() => {
        fetchData()
    }, [])

    const fetchData = async () => {
        const url = `${Config.apiUrl}/api/users/admin-info`
        const token = localStorage.getItem(Config.tokenKey)
        const headers = {
            'Authorization': 'Bearer ' + token
        }
        try {

            const response = await axios.get(url, {
                headers: headers
            })
            if (response.status === 200) {
                setUsername(response.data.username)
                setEmail(response.data.email)
            }
        } catch (error) {
            console.log(error)
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'ไม่สามารถดึงข้อมูลผู้ใช้งานได้'
            })
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        try {
            if (password != confirmPassword) {
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: 'รหัสผ่านกับรหัสผ่านยืนยันไม่ตรงกัน'
                })
            }

            const token = localStorage.getItem(Config.tokenKey)
            const url = `${Config.apiUrl}/api/users/admin-edit-profile`
            const payload = {
                username: username,
                password: password,
                email: email
            }
            const headers = {
                'Authorization': 'Bearer ' + token
            }
            const response = await axios.put(url, payload, { headers })
            if (response.status === 200) {
                Swal.fire({
                    icon: 'success',
                    title: 'Success',
                    text: 'แก้ไขข้อมูลผู้ใช้งานได้'
                })
                router.back()
            }
        } catch (error) {
            console.log(error)
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'ไม่สามารถอัปเดตข้อมูลผู้ใช้งานได้'
            })
        }
    }
    return (
        <div>
            <h1 className="login-title">แก้ไขข้อมูลส่วนตัว</h1>
            <form className="login-form" onSubmit={handleSubmit}>
                <div className="form-group">
                    <label className="form-label">username</label>
                    <input type="text" className="form-input" value={username} onChange={(e) => setUsername(e.target.value)} />
                </div>
                <div className="form-group">
                    <label className="form-label">email</label>
                    <input type="email" className="form-input" value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
                <div className="form-group">
                    <label className="form-label">password</label>
                    <input type="password" className="form-input" value={password} onChange={(e) => setPassword(e.target.value)} />
                </div>
                <div className="form-group">
                    <label className="form-label">confirm password</label>
                    <input type="password" className="form-input" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
                </div>
                <div className="form-group flex items-center">
                    <button type="submit" className="button"><i className="fas fa-save mr-2">
                        </i> บันทึก</button>
                </div>
            </form>
        </div>
    )
}
