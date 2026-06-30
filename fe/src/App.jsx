import { BrowserRouter, Navigate, Routes, Route } from "react-router-dom";
import MainLayout from "./layout/MainLayout";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import StudentDashboard from "./pages/student/Dashboard";
import AdminDashboard from "./pages/admin/Dashboard";
import ProtectedRoute from "./routes/ProtectedRoute";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Notifications from "./pages/Notifications";
import GeneralInfo from "./pages/GeneralInfo";
import Guide from "./pages/Guide";

import RegisterRoom from "./pages/student/RegisterRoom";
import ChangeRoom from "./pages/student/ChangeRoom";
import LeaveRoom from "./pages/student/LeaveRoom";
import ExtendContract from "./pages/student/ExtendContract";
import Residence from "./pages/student/Residence";
import Issues from "./pages/student/Issues";
import BillRoom from "./pages/student/BillRoom";
import BillService from "./pages/student/BillService";
import Chat from "./pages/student/Chat";
import StudentProfile from "./pages/student/Profile";
import NearbyPlaces from "./pages/student/NearbyPlaces";

import Rooms from "./pages/admin/Rooms";
import Items from "./pages/admin/Items";
import Students from "./pages/admin/Students";
import Periods from "./pages/admin/Periods";
import Requests from "./pages/admin/Requests";
import Bills from "./pages/admin/Bills";
import Incidents from "./pages/admin/Incidents";
import AdminChat from "./pages/admin/Chat";
import AdminCards from "./pages/admin/Cards";
import AdminParking from "./pages/admin/Parking";
import AdminMarketplace from "./pages/admin/Marketplace";

import StudentParking from "./pages/student/Parking";
import StudentMarketplace from "./pages/student/Marketplace";
import MyAssets from "./pages/student/MyAssets";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/info" element={<GeneralInfo />} />
        <Route path="/guide" element={<Guide />} />

        {/* Sinh viên */}
        <Route
          element={
            <ProtectedRoute role="student">
              <MainLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/student" element={<StudentDashboard />} />
          <Route path="/student/register-room" element={<RegisterRoom />} />
          <Route path="/student/change-room" element={<ChangeRoom />} />
          <Route path="/student/leave-room" element={<LeaveRoom />} />
          <Route path="/student/extend-contract" element={<ExtendContract />} />
          <Route path="/student/residence" element={<Residence />} />
          <Route path="/student/issues" element={<Issues />} />
          <Route path="/student/bill-room" element={<BillRoom />} />
          <Route path="/student/bill-service" element={<BillService />} />
          <Route path="/student/chat" element={<Chat />} />
          <Route path="/student/profile" element={<StudentProfile />} />
          <Route path="/student/my-card" element={<Navigate to="/student/residence" replace />} />
          <Route path="/student/parking" element={<StudentParking />} />
          <Route path="/student/marketplace" element={<StudentMarketplace />} />
          <Route path="/student/my-assets" element={<MyAssets />} />
          <Route path="/student/nearby" element={<NearbyPlaces />} />
        </Route>

        {/* Quản lý */}
        <Route
          element={
            <ProtectedRoute role="admin">
              <MainLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/rooms" element={<Rooms />} />
          <Route path="/admin/items" element={<Items />} />
          <Route path="/admin/students" element={<Students />} />
          <Route path="/admin/periods" element={<Periods />} />
          <Route path="/admin/requests" element={<Requests />} />
          <Route path="/admin/bills" element={<Bills />} />
          <Route path="/admin/incidents" element={<Incidents />} />
          <Route path="/admin/chat" element={<AdminChat />} />
          <Route path="/admin/cards" element={<AdminCards />} />
          <Route path="/admin/parking" element={<AdminParking />} />
          <Route path="/admin/marketplace" element={<AdminMarketplace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
