import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import API from "../components/api";

function Dashboard() {
    const location=useLocation();
    const navigate=useNavigate();
    const[userdata, setUserdata] = useState("");
    //function displaydata(){
    //    setUserdata(location.state);
    //    console.log(userdata)
    //}

    useEffect(()=>{setUserdata(location.state);},[])

    const checkendpoint=async()=>{
        //const response=await API.get("/api/get");
        //console.log(response.data);
    }

    return (
        <>
            {/*<button onClick={displaydata}>button</button>*/}
            <div>{userdata.user}</div>
            <div>{userdata.pass}</div>
            <button onClick={checkendpoint}>click</button>
            <button onClick={()=>navigate("/profile")}>My Profile</button>
        </>
    );
}

export default Dashboard;