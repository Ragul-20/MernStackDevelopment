import { useState } from 'react'
import { data, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { registerSchema } from '../components/formSchema/registerSchema'
import Register from './register'


function Login() {
  const Navigate = useNavigate()
  const location = useLocation()
  const registerdata = location.state;
  const [logindata, setformdata] = useState({
    email: "",
    password: "" 
  })
  function print(e) {
    e.preventDefault()
    console.log("login data", logindata)
    if (logindata.email === registerdata.email && logindata.password === registerdata.password) {
      console.log(" login successfull")
      Navigate("/dashboard", { state: logindata })
    }
    else {
      console.log("invalid credentials")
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
      <div className="min-h-screen flex items-center justify-center bg-green-100 p-4">
        <div className="w-full max-w-md bg-white p-8 rounded-xl shadow-lg">
          <form onSubmit={(e) => print(e)} className="space-y-5">
            <h1 className="text-3xl font-bold text-center mb-6">Login</h1>
            <div>
              <label htmlFor='email' className="block text-gray-700 font-medium mb-2">Email :</label>
              <input placeholder="Enter your email" required type="email" id='email'  name='email' onChange={handleChange}
                className="w-full px-4 py-2 border border-black-300 rounded-lg "/>
            </div>
            <div>
              <label htmlFor='password' className="block text-gray-700 font-medium mb-2">Password :</label>
              <input placeholder="Enter your password" required type="password" id='password' name='password' onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"/>
            </div>
            <button type="submit"
              className="w-full bg-green-500 text-white font-semibold py-2.5 rounded-lg hover:bg-green-600">Submit</button>
          </form>
        </div>
      </div>
    </>
  )
}

export default Login
