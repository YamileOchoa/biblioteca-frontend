import { useEffect, useState } from "react";
import { Modal, Card, Container, Spinner, Row, Col, Badge } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import PaginationComponent from "../components/PaginationComponent";

function MyLoans() {
  const [loans, setLoans] = useState([]);
  const [books, setBooks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [modalMessage, setModalMessage] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const [pagination, setPagination] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    const user = JSON.parse(localStorage.getItem("user"));

    if (!token) {
      setIsLoggedIn(false);
      setModalMessage("Debes iniciar sesión para ver tus préstamos.");
      setShowModal(true);
      setTimeout(() => { navigate("/login"); }, 3000);
    } else {
      setIsLoggedIn(true);
      setUserEmail(user?.email || "");
      fetchLoanAndBook(token, currentPage);
    }
  }, [currentPage]);

  const fetchLoanAndBook = async (token, page = 1) => {
    setIsLoading(true);
    try {
      const loanRes = await fetch(`http://localhost:8000/api/loans?page=${page}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await loanRes.json();
      const loanList = data.data || [];
      setLoans(loanList);
      setPagination({
        current_page: data.current_page,
        last_page: data.last_page,
        total: data.total
      });
      
      setBooks(loanList.map(l => l.book));
    } catch (error) {
      console.error("Error fetching loans:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePayFine = async (loanId) => {
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`http://localhost:8000/api/loans/${loanId}/pay`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json"
        }
      });
      
      if (res.ok) {
        setModalMessage("¡Multa pagada con éxito! Ya puedes solicitar nuevos préstamos.");
        setShowModal(true);
        fetchLoanAndBook(token);
        setTimeout(() => setShowModal(false), 3000);
      } else {
        const error = await res.json();
        alert(error.message || "Error al pagar la multa");
      }
    } catch (error) {
      console.error("Error paying fine:", error);
    }
  };

  const handleRenew = async (loanId) => {
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`http://localhost:8000/api/loans/${loanId}/renew`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json"
        }
      });
      
      const data = await res.json();
      if (res.ok) {
        setModalMessage("¡Préstamo renovado por 7 días más!");
        setShowModal(true);
        fetchLoanAndBook(token, currentPage);
        setTimeout(() => setShowModal(false), 3000);
      } else {
        setModalMessage(data.message || "No se pudo renovar el préstamo");
        setShowModal(true);
        setTimeout(() => setShowModal(false), 3000);
      }
    } catch (error) {
      console.error("Error renewing loan:", error);
    }
  };

  return (
    <div
      style={{
        backgroundColor: "#D5FAFC",
        minHeight: "100vh",
        paddingTop: "3rem",
      }}
    >
      <Container>
        <div className="favorites-title text-center mb-4">
          <h2 className="fw-bold display-6">📖 Mis Préstamos</h2>
          <p className="subtitle text-muted">Consulta tu historial completo</p>
        </div>

        {isLoggedIn && isLoading ? (
          <div className="text-center">
            <Spinner animation="border" role="status" />
            <p className="mt-2 fw-semibold">Cargando préstamos...</p>
          </div>
        ) : isLoggedIn && loans.length === 0 ? (
          <div className="text-center my-5">
            No tienes préstamos registrados 😢
          </div>
        ) : (
          <Row className="favorites-list">
            {loans.map((loanItem, index) => (
              <Col key={loanItem.id} md={6} lg={4} className="mb-4">
                <Card className="shadow-sm h-100">
                  <Card.Body className="d-flex gap-3">
                    <img
                      src={
                        books[index]?.cover_image_url || "/books/default.webp"
                      }
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = "/books/default.webp";
                      }}
                      alt={books[index]?.title}
                      className="portada-fav"
                      style={{ width: "100px", height: "auto" }}
                    />
                    <div>
                      <h5 className="fw-semibold">{books[index]?.title}</h5>
                      <p className="mb-1 text-muted">
                        <strong>Correo:</strong> {userEmail}
                      </p>
                      <p className="mb-1 text-muted">
                        <strong>Fecha de préstamo:</strong> {loanItem.loan_date}
                      </p>
                      <p className="mb-1 text-muted">
                        <strong>Estado:</strong>{" "}
                        <span
                          style={{
                            color: loanItem.return_date ? "green" : "#1DB5BE",
                            fontWeight: "600",
                          }}
                        >
                          {loanItem.return_date ? "Devuelto" : "Activo"}
                        </span>
                      </p>
                      
                      {!loanItem.return_date && (
                        <p className="mb-1 text-muted small">
                          <strong>Vence:</strong> {loanItem.due_date}
                        </p>
                      )}

                      {!loanItem.return_date && (
                        <button 
                            className="btn btn-sm btn-outline-info mt-2 w-100"
                            onClick={() => handleRenew(loanItem.id)}
                            disabled={loanItem.renewal_count >= 1}
                        >
                            {loanItem.renewal_count >= 1 ? "Ya renovado" : "Renovar Préstamo"}
                        </button>
                      )}
                      {loanItem.return_date && (
                        <p className="mb-1 text-muted">
                          <strong>Venció el:</strong> {loanItem.due_date}
                        </p>
                      )}
                      
                      {loanItem.fine_amount > 0 && (
                        <div className={`mt-2 p-2 rounded ${loanItem.is_paid ? 'bg-success-subtle' : 'bg-danger-subtle'}`}>
                            <p className="mb-0 small">
                                <strong>Multa:</strong> ${loanItem.fine_amount} 
                                <Badge bg={loanItem.is_paid ? "success" : "danger"} className="ms-2">
                                    {loanItem.is_paid ? "Pagada" : "Pendiente"}
                                </Badge>
                            </p>
                            {!loanItem.is_paid && (
                                <button 
                                    className="btn btn-sm btn-danger mt-1 w-100"
                                    onClick={() => handlePayFine(loanItem.id)}
                                >
                                    Pagar ahora
                                </button>
                            )}
                        </div>
                      )}
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        )}

        {pagination && pagination.last_page > 1 && (
          <div className="mt-4 pb-5">
            <PaginationComponent 
                data={pagination} 
                onPageChange={(p) => setCurrentPage(p)} 
            />
          </div>
        )}

        <Modal show={showModal} centered backdrop="static" keyboard={false}>
          <Modal.Body className="text-center p-4">
            <i
              className="bi bi-info-circle-fill"
              style={{ fontSize: "3rem", color: "#1DB5BE" }}
            ></i>
            <p className="mt-3 fw-semibold" style={{ whiteSpace: "pre-line" }}>
              {modalMessage}
            </p>
          </Modal.Body>
        </Modal>
      </Container>
    </div>
  );
}

export default MyLoans;
