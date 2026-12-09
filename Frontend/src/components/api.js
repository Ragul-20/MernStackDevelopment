import axios from "axios"
const API=axios.create({
    baseURL: "https://full-stack-demo-backend-puce.vercel.app"
})
export default API