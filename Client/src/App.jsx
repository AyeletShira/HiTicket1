import { Routes, Route, Navigate } from 'react-router-dom';
import './App.css';
import Home from '../Components/Home';
import Login from '../Components/Login';
import HomeLayout from '../Components/HomeLayout'; 
import PurchaseLayout from '../Components/PurchaseLayout';
import FullEvent from '../Components/FullEvent';
import PurchaseContainer from '../Components/PurchaseContainer';
import AdminDashboard from "../Components/AdminDashboard";
import { ToastContainer } from 'react-toastify';
import Confirmation from '../Components/Confirmation';
import 'react-toastify/dist/ReactToastify.css';

function App() {
  return (
    <>
    <Routes>
      <Route path="/" element={<Navigate to="/hiticket" replace />} />
      <Route path="/hiticket" element={<HomeLayout />}>
        <Route index element={<Home />} />
        <Route path="register/login" element={<Login />} />
        <Route path="events/:id" element={<FullEvent />} />  
      </Route>
      <Route path='/hiticket/purchase' element={<PurchaseLayout />}>
        <Route path=':hallid' index element={<PurchaseContainer />} />
        <Route path="confirmation" element={<Confirmation />} />

      </Route>
      <Route path="admin" element={<AdminDashboard />} />
    </Routes>
    <ToastContainer />
    </>
  );
}

export default App;
