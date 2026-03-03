import { useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { useState } from "react";
import logo from "../assets/logo.png";
import { Container, Form, Navbar, Nav } from "react-bootstrap";
import NotificationCenter from "./NotificationCenter";
import "bootstrap-icons/font/bootstrap-icons.css";

function Header() {
  const navigate = useNavigate();
  const [searchInput, setSearchInput] = useState("");
  const { user, logout } = useContext(AuthContext);

  const isLoggedIn = !!user;
  const userRole = user?.role || null;

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchInput.trim() !== "") {
      navigate(`/libros?q=${encodeURIComponent(searchInput.trim())}`);
      setSearchInput("");
    }
  };

  return (
    <>
      <Navbar
        expand="lg"
        style={{ backgroundColor: "#F2F7FF", height: "70px" }}
      >
        <Container
          fluid
          className="d-flex align-items-center justify-between px-5"
        >
          <Navbar.Brand
            onClick={() => navigate("/")}
            style={{ cursor: "pointer" }}
          >
            <img src={logo} alt="Logo" height="40" />
          </Navbar.Brand>

          <Form
            className="mx-auto w-50 position-relative"
            onSubmit={handleSearchSubmit}
          >
            <Form.Control
              type="search"
              placeholder="Buscar por título del libro..."
              className="ps-3 pe-5 rounded-pill text-[12px]"
              aria-label="Buscar"
              style={{ fontFamily: "Montserrat", fontWeight: 400 }}
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
            <button
              type="submit"
              style={{
                border: "none",
                background: "none",
                position: "absolute",
                right: "15px",
                top: "50%",
                transform: "translateY(-50%)",
                color: "#000",
              }}
            >
              <i className="bi bi-search"></i>
            </button>
          </Form>

          <div className="d-flex align-items-center gap-4">
            {isLoggedIn && <NotificationCenter />}
            {isLoggedIn ? (
              <>
                {userRole === "admin" ? (
                  <div
                    className="d-flex flex-column align-items-center text-black text-[12px]"
                    onClick={() => navigate("/admin")}
                    style={{ cursor: "pointer" }}
                  >
                    <i className="bi bi-speedometer2 fs-5"></i>
                    <small>Backstage</small>
                  </div>
                ) : (
                  <div
                    className="d-flex flex-column align-items-center text-black text-[12px]"
                    onClick={() => navigate("/perfil")}
                    style={{ cursor: "pointer" }}
                  >
                    <i className="bi bi-person-circle fs-5"></i>
                    <small>Mi perfil</small>
                  </div>
                )}
                <div
                  className="d-flex flex-column align-items-center text-black text-[12px]"
                  onClick={logout}
                  style={{ cursor: "pointer" }}
                >
                  <i className="bi bi-box-arrow-right fs-5"></i>
                  <small>Salir</small>
                </div>
              </>
            ) : (
              <div
                className="d-flex flex-column align-items-center text-black text-[12px]"
                onClick={() => navigate("/login")}
                style={{ cursor: "pointer" }}
              >
                <i className="bi bi-person fs-5"></i>
                <small>Inicia Sesión</small>
              </div>
            )}

            <div className="d-flex flex-column align-items-center text-black text-[12px]">
              <i className="bi bi-cart2 fs-5"></i>
              <small>Carrito</small>
            </div>
            <div className="d-flex flex-column align-items-center text-black text-[12px]">
              <i className="bi bi-geo-alt fs-5"></i>
              <small>Ubicación</small>
            </div>
          </div>
        </Container>
      </Navbar>

      <Navbar bg="white" expand="lg" className="shadow-sm">
        <Container fluid className="px-5">
          <Navbar.Toggle aria-controls="nav-links" />
          <Navbar.Collapse id="nav-links" className="justify-content-center">
            <Nav
              className="fw-semibold text-center"
              style={{ fontFamily: "Montserrat", columnGap: "30px" }}
            >
              <Nav.Link as={Link} to="/" style={{ fontSize: "14px" }}>
                INICIO
              </Nav.Link>
              <Nav.Link as={Link} to="/libros" style={{ fontSize: "14px" }}>
                LIBROS
              </Nav.Link>
              <Nav.Link as={Link} to="/mis-prestamos" style={{ fontSize: "14px" }}>
                MIS PRÉSTAMOS
              </Nav.Link>
              <Nav.Link as={Link} to="/favoritos" style={{ fontSize: "14px" }}>
                FAVORITOS
              </Nav.Link>
              <Nav.Link as={Link} to="/colecciones" style={{ fontSize: "14px" }}>
                MIS COLECCIONES
              </Nav.Link>
              <Nav.Link as={Link} to="/ayuda" style={{ fontSize: "14px", color: "#1DB5BE" }}>
                AYUDA
              </Nav.Link>
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>
    </>
  );
}

export default Header;
