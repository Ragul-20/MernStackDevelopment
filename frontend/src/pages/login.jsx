import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useLocation } from "react-router-dom";
import API from "../components/api";
import {jwtDecode} from "jwt-decode"

function Login(){
    const navigate=useNavigate();
    const location = useLocation();
    const registerdata = location.state;
    //const[email,setEmail]=useState("")
    //const[pass,setPass]=useState("")
    const[formdata,setFormdata]=useState({email:"",password:""})

    const print = async (e)=>{
        e.preventDefault();
    try{
        const response = await API.post("/api/auth/login", formdata)
        if(response.data.success === true){
            localStorage.setItem("token",response.data.token)
            const decoded=jwtDecode(response.data.token)
            if(decoded.role==="user"){
                alert("User login success");
                navigate("/dashboard", {state: response.data.user})
            }
            else if(decoded.role==="admin"){
                alert("Admin login success");
                navigate("/admin/dashboard", {state: response.data.user})
            }else{
                alert("Invalid role!")
            }
        }
    }catch(error){
        console.log(error.response.data);
    }
}

    function handlechange(e){
        e.preventDefault();
        setFormdata({...formdata,[e.target.name]:e.target.value})
    }

    return( 
    <>
{/*
    <div>
        <label>Email </label>
        <input placeholder="Enter email" required type="email" value={email} onChange={(e)=>setEmail(e.target.value)} />

        <label>Password </label>
        <input placeholder="Enter Password" required type="password" value={pass} onChange={(e)=>setPass(e.target.value)} />

        <button onClick={()=>console.log(email,pass)}>Submit</button>
    </div>

    <form onSubmit={print}>
        <label>Email </label>
        <input placeholder="Enter email" required type="email" value={email} onChange={(e)=>setEmail(e.target.value)} />

        <label>Password </label>
        <input placeholder="Enter Password" required type="password" value={pass} onChange={(e)=>setPass(e.target.value)} />

        <button type="submit">Submit.</button>
    </form>
    */}
    <div className="min-h-screen flex justify-center items-center bg-gray-300">
        <form onSubmit={print} className="bg-white flex flex-col gap-4 px-8 py-10  border">
            <h1 className="text-center text-2xl font-semibold ">Login</h1>

            <label>Email </label>
            <input className="border border-black p-1 rounded-2xl" placeholder="Enter your email" required type="email" name="email" onChange={handlechange} />

            <label>Password </label>
            <input className="border border-black p-1 rounded-2xl mb-8" placeholder="Enter Password" required type="password" name="password" onChange={handlechange} />

            <button type="submit" className="bg-black text-white p-1 rounded-3xl">Submit</button>
        </form>
    </div>
    8</>
    );
}
export default Login;