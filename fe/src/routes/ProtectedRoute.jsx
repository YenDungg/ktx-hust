import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ children, role }) {
  const currentRole = localStorage.getItem("role");

  // Chưa đăng nhập
  if (!currentRole) {
    return <Navigate to="/login" replace />;
  }

  // Sai vai trò
  if (role && currentRole !== role) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
