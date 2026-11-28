import './App.css'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Projects from './pages/projects'
import Login from './pages/login'
import Task from './pages/task'
import Clients from './pages/clients'
import Calander from './pages/calander'
import Settings from './pages/settings'
import Team from './pages/team'
import Dashboard from './pages/dashboard'
import Register from './pages/register'
import AdminLayout from './pages/admin/adminlayout'
import AdminDashboard from './pages/admin/admindashboard'
import AdminSettings from './pages/admin/adminSettings'
import UserDetails from './pages/admin/userdetails'
function App() {
  return (
    <BrowserRouter>
    <Routes>
      <Route path='/task' element={<Task/>}></Route>
      <Route path='/' element={<Login/>}></Route>
      <Route path='/projects' element={<Projects/>}></Route>
      <Route path='/calander' element={<Calander/>}></Route>
      <Route path='/clients' element={<Clients/>}></Route>
      <Route path='/settings' element={<Settings/>}></Route>
      <Route path='/team' element={<Team/>}></Route>
      <Route path='/dashboard' element={<Dashboard/>}></Route>
      <Route path='/register' element={<Register/>}></Route>
      <Route path="/admin" element={<AdminLayout />}>
        <Route path="admindashboard" element={<AdminDashboard />} />
        <Route path="userdetails" element={<UserDetails />} />
        <Route path="adminsettings" element={<AdminSettings />} />
</Route>
    </Routes>
    </BrowserRouter>
  )
}

export default App 