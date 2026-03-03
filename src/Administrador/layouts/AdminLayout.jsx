// src/admin/layouts/AdminLayout.jsx
import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";

const AdminLayout = () => {
  return (
    <div
      style={{
        display: "flex",
        minHeight: "100vh",
        backgroundColor: "var(--bg-color)",
        transition: "background-color 0.3s ease",
      }}
    >
      <Sidebar />
      <div 
        style={{ 
            flex: 1, 
            padding: "20px",
            height: "100vh",
            overflowY: "auto",
            backgroundColor: "var(--bg-color)"
        }}
        className="main-content-scroll"
      >
        <Outlet />
      </div>
      <style>{`
        .main-content-scroll::-webkit-scrollbar { width: 8px; }
        .main-content-scroll::-webkit-scrollbar-thumb { background: var(--border-color); border-radius: 10px; }
      `}</style>
    </div>
  );
};

export default AdminLayout;
