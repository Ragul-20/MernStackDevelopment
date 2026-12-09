import { useState } from "react";
import { useEffect } from "react";
import API from "../../components/api";

function UserDetails() {
    const[userdata,setUserdata]=useState([])
        useEffect(()=>{
            const getdata=async()=>{
                try{
                    const token = localStorage.getItem("token");
                    const response = await API.get("/api/users/getUsers", {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    });
                    if(response.data.success===true){
                        setUserdata(response.data.data)
                    }else{
                        console.log(response.data.message)
                    }
                }catch(error){
                    console.log(error.response.data)
                }
            }
            getdata()
        },[])
    
    return (
        <>
            {userdata.length>0 ? (
                <div>
                    <h1>Admin DashBoard</h1>
                    <table className="border">
                        <thead className="border bg-gray-300">
                            <tr>
                                <th className="border px-4 py-2">S.No</th>
                                <th className="border px-4 py-2">User</th>
                                <th className="border px-4 py-2">Name</th>
                                <th className="border px-4 py-2">Email</th>
                                <th className="border px-4 py-2">Age</th>
                            </tr>
                        </thead>
                        <tbody>
                            {userdata.map((user,index)=>(
                                <tr key={user._id} className="border">
                                    <td className="border px-4">{index+1}</td>
                                    <td className="border px-4">{user._id}</td>
                                    <td className="border px-4">{user.name}</td>
                                    <td className="border px-4">{user.email}</td>
                                    <td className="border px-4">{user.age}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ):(
                <p>No user found</p>
            )}
        </>
    );
}

export default UserDetails;