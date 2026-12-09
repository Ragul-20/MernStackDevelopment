import { useEffect, useState } from "react";
import API from "../components/api";

function Profile() {
    const [userdata,setUserdata]=useState({});
    useEffect(()=>{
        const getdata=async()=>{
            try{
                const token=localStorage.getItem("token")
                const response=await API.get("/api/users/getUserById",{
                    headers:{
                        Authorization:`Bearer ${token}`
                    }
                })
                if(response.data.success===true){
                    setUserdata(response.data.data)
                }
            }catch(error){
                console.log(error.message)
            }
        }
        getdata()
    },[])

    return (
        <div className="min-h-screen bg-gray-100 flex justify-center items-center">
            <div className="bg-white border p-8 w-96">
                <h1 className="text-2xl font-semibold text-center mb-6">My Profile</h1>
                <div className="space-y-4">
                    <div>
                        <label className="text-gray-500">Name </label>
                        <p className="text-lg">{userdata.name}</p>
                    </div>
                    <div>
                        <label className="text-gray-500">Email</label>
                        <p className="text-lg">{userdata.email}</p>
                    </div>
                    <div>
                        <label className="text-gray-500">Age</label>
                        <p className="text-lg">{userdata.age}</p>
                    </div>
                    <div>
                        <label className="text-gray-500">User ID</label>
                        <p className="text-sm break-all">{userdata._id}</p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Profile;