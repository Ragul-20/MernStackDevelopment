import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import API from '../components/api'

function Dashboard() {
  const location = useLocation()
  const [userdata, setuserdata] = useState(location.state || {})

  const checkendpoint = async () => {
    try {
      const response = await API.get("/api/users/get");
      console.log(response.data)
    } catch (error) {
      console.log(error.response?.data || error.message)
    }
  }

  return (
    <>
      <h1 className="text-3xl font-bold text-blue-500">Dashboard</h1>

      <div>{userdata.email}</div>
      <div>{userdata.password}</div>

      <br />

      <button onClick={checkendpoint}>
        Display data
      </button>
    </>
  )
}

export default Dashboard