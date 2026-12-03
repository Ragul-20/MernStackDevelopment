import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import API from "../components/api"

function Login() {
    const navigate = useNavigate()

    const [logindata, setformdata] = useState({
        email: "",
        password: ""
    })

    const handlesubmit = async (event) => {
        event.preventDefault()

        try {
            const response = await API.post("/api/users/login", logindata)

            if (response.data.success === true) {
                alert("Login success")
                navigate("/dashboard", { state: response.data.user })
            }
        }
        catch (error) {
            console.log("Login Error:", error.response?.data);
            console.log("Status:", error.response?.status);
        }
    }

    function handleChange(e) {
        setformdata({
            ...logindata,
            [e.target.name]: e.target.value
        })
    }
return (
    <>
        <div className="min-h-screen flex justify-center items-center bg-green-100">
            <form onSubmit={handlesubmit} className="bg-white flex flex-col gap-4 px-8 py-10 border rounded-xl shadow-lg w-full max-w-md">

                <h1 className="text-center text-2xl font-semibold">Login</h1>

                <label>Email</label>
                <input className="border border-gray-300 p-2 rounded-lg" placeholder="Enter your email" required type="email" name="email" onChange={handleChange} />

                <label>Password</label>
                <input className="border border-gray-300 p-2 rounded-lg" placeholder="Enter your Password" required type="password" name="password" onChange={handleChange} />

                <button type="submit" className="bg-green-500 text-white p-2 rounded-lg hover:bg-green-600">Submit</button>

            </form>
        </div>
    </>
)
}

export default Login