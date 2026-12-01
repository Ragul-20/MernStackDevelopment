
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { registerSchema } from "../components/formSchema/registerSchema";
import API from "../components/api";
function Register() {
    const navigate = useNavigate();

    const {
        register,
        handleSubmit,
        formState: { errors }
    } = useForm({
        resolver: zodResolver(registerSchema)
    });

    const onSubmit1 = async (data)=>{
        try{
            const response = await API.post("/api/users/register", data)
            if(response.data.success===true){
                alert("register success");
                navigate("/")
            }else{
                console.log(response.data)
            }
        }catch(error){
            alert(error.response?.data?.message || "Registration failed");
            console.log(error.response?.data);  }
       
    }
    return (
        <div className="min-h-screen flex items-center justify-center bg-green-100 p-4">

            <form onSubmit={handleSubmit(onSubmit1)} className="w-full max-w-md bg-white p-8 rounded-xl shadow-lg space-y-4">
                <h1 className="text-3xl font-bold text-center mb-6">Register</h1>
                <div>
                    <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                    <input placeholder="Enter your name" type="text" id="name" {...register("name")} 
                    className="w-full border border-gray-300 rounded-lg px-4 py-2 outline-none focus:ring-2 focus:ring-blue-500"/>
                    <p className="text-red-500 text-sm mt-1">{errors.name?.message}</p>
                </div>
                <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                    <input placeholder="Enter your email" type="email"  id="email" {...register("email")}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2 "/>
                    <p className="text-red-500 text-sm mt-1">{errors.email?.message}</p>
                </div>
                <div>
                    <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">Password </label>
                    <input placeholder="Enter password" type="password" id="password"  {...register("password")}
                        className="w-full border border-gray-300 rounded-lg px-4 py-2"/>
                    <p className="text-red-500 text-sm mt-1">  {errors.password?.message}</p>
                </div>
                <div>
                    <label htmlFor="age" className="block text-sm font-medium text-gray-700 mb-1"> Age </label>
                    <input placeholder="Enter your age" type="number" id="age" {...register("age", { valueAsNumber: true })}
                        className="w-full border border-gray-300 rounded-lg px-4 py-2 "/>
                    <p className="text-red-500 text-sm mt-1"> {errors.age?.message}</p>
                </div>
                <button type="submit"
                    className="w-full bg-green-600 text-white font-semibold py-2.5 rounded-lg hover:bg-green-700"> Register
                </button>

            </form>
        </div>
    );
}

export default Register;
