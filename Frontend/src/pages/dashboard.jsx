import { useEffect, useState } from "react";
import API from "../components/api";

function Dashboard() {
  const [userdata, setUserdata] = useState({});

  useEffect(() => {
    const getUser = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await API.get("/api/users/getuserdata", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.data.success === true) {
          setUserdata(response.data.data);
        }

      } catch (error) {
        console.log(error.response?.data || error.message);
      }
    };

    getUser();
  }, []);

  return (
    <>
      <h1 className="text-3xl font-bold text-blue-500">
        Dashboard
      </h1>

      <div className="mt-5 p-5">
        <h2 className="text-xl">
          Welcome, {userdata.name}
        </h2>

        <div>User ID: {userdata._id}</div>
        <div>Name: {userdata.name}</div>
        <div>Email: {userdata.email}</div>
        <div>Age: {userdata.age}</div>
        <div>Role: {userdata.role}</div>
      </div>
    </>
  );
}

export default Dashboard;
