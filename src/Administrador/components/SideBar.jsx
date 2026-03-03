import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useTheme } from "../../context/ThemeContext";
import {
  FaBook,
  FaThLarge,
  FaUser,
  FaSignOutAlt,
  FaUserFriends,
  FaTags,
  FaList,
  FaChartBar,
  FaShieldAlt,
  FaSun,
  FaMoon,
  FaBars,
} from "react-icons/fa";  

const Sidebar = () => {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();

  const menu = [
    { name: "Dashboard", path: "/admin", icon: <FaThLarge /> },
    { name: "Libros", path: "/admin/books", icon: <FaBook /> },
    { name: "Autores", path: "/admin/authors", icon: <FaUser /> },
    { name: "Categorías", path: "/admin/categories", icon: <FaTags /> },
    { name: "Usuarios", path: "/admin/users", icon: <FaUserFriends /> },
    { name: "Préstamos", path: "/admin/loans", icon: <FaList /> },
    { name: "Reportes", path: "/admin/reportes", icon: <FaChartBar /> },
    { name: "Auditoría", path: "/admin/auditoria", icon: <FaShieldAlt /> },
    { name: "Anuncios", path: "/admin/banners", icon: <FaThLarge /> },
    { name: "Atención", path: "/admin/ayuda", icon: <FaUserFriends /> },
  ];

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  return (
    <div
      style={{
        width: collapsed ? "80px" : "260px",
        backgroundColor: "var(--sidebar-bg)",
        color: "white",
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        position: "sticky",
        top: 0,
        transition: "width 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        boxShadow: "4px 0 10px rgba(0,0,0,0.1)",
        zIndex: 1000,
        overflow: "hidden"
      }}
    >
      {/* Header with Sandwich Button */}
      <div className="d-flex align-items-center justify-content-between p-3 mb-2" style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        {!collapsed && (
          <div className="d-flex align-items-center gap-2">
            <img src="/logo.png" alt="Logo" style={{ width: "120px", height: "auto" }} />
          </div>
        )}
        <button 
          onClick={() => setCollapsed(!collapsed)}
          className="btn text-white p-0 d-flex align-items-center justify-content-center"
          style={{ 
            width: "35px", 
            height: "35px", 
            backgroundColor: "rgba(255,255,255,0.05)", 
            borderRadius: "8px",
            margin: collapsed ? "0 auto" : "0"
          }}
        >
          <FaBars />
        </button>
      </div>

      {/* Scrollable Menu Section */}
      <div style={{ flex: 1, overflowY: "auto", overflowX: "hidden", padding: "10px" }} className="sidebar-scroll">
        <ul className="nav flex-column gap-1">
          {menu.map((item) => (
            <li className="nav-item" key={item.name}>
              <NavLink
                to={item.path}
                title={collapsed ? item.name : ""}
                className={({ isActive }) =>
                  `nav-link text-white d-flex align-items-center ${collapsed ? "justify-content-center" : "gap-3"} py-3 px-3 transition-all ${
                    isActive ? "bg-primary bg-opacity-25 text-primary fw-bold" : "hover-sidebar-item"
                  }`
                }
                style={{ 
                    borderRadius: "12px", 
                    textDecoration: "none",
                    whiteSpace: "nowrap"
                }}
              >
                <span style={{ fontSize: "1.2rem", display: 'flex' }}>{item.icon}</span>
                {!collapsed && <span style={{ transition: "opacity 0.2s" }}>{item.name}</span>}
              </NavLink>
            </li>
          ))}
        </ul>
      </div>

      {/* Fixed Bottom Section */}
      <div className="p-3 bg-black bg-opacity-20" style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
        <button
          onClick={toggleTheme}
          title={collapsed ? "Cambiar Tema" : ""}
          className="btn text-white w-100 d-flex align-items-center gap-2 justify-content-center mb-2"
          style={{ 
            backgroundColor: "rgba(255,255,255,0.05)", 
            border: "none", 
            padding: "10px", 
            borderRadius: "10px" 
          }}
        >
          {theme === 'light' ? <FaMoon /> : <FaSun />}
          {!collapsed && (theme === 'light' ? "Modo Oscuro" : "Modo Claro")}
        </button>

        <button
          onClick={handleLogout}
          title={collapsed ? "Cerrar Sesión" : ""}
          className="btn text-danger w-100 d-flex align-items-center gap-2 justify-content-center"
          style={{ 
            backgroundColor: "rgba(220, 53, 69, 0.1)", 
            border: "none", 
            padding: "10px", 
            borderRadius: "10px" 
          }}
        >
          <FaSignOutAlt />
          {!collapsed && "Cerrar sesión"}
        </button>
      </div>
      
      <style>{`
        .sidebar-scroll::-webkit-scrollbar { width: 4px; }
        .sidebar-scroll::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 10px; }
        .hover-sidebar-item:hover { background: rgba(255,255,255,0.05); }
        .transition-all { transition: all 0.2s ease; }
      `}</style>
    </div>
  );
};

export default Sidebar;
