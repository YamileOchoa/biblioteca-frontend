import { useState, useEffect } from "react";
import { Container, Row, Col, Card, Form, Button, Modal, Badge } from "react-bootstrap";
import { Send, History, Info, CheckCircle, Clock } from "lucide-react";
import PaginationComponent from "../components/PaginationComponent";

const API = import.meta.env.VITE_API_URL;

const Help = () => {
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [modalContent, setModalContent] = useState({ title: "", text: "", type: "info" });
  
  const token = localStorage.getItem("token");

  const fetchHistory = (page = 1) => {
    fetch(`${API}/help-requests?page=${page}`, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
    })
      .then((res) => res.json())
      .then((data) => {
        setHistory(data.data);
        setPagination({
          current_page: data.current_page,
          last_page: data.last_page,
          total: data.total,
        });
      })
      .catch((err) => console.error("Error fetching help history:", err));
  };

  useEffect(() => {
    if (token) fetchHistory(currentPage);
  }, [token, currentPage]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) return;

    setLoading(true);
    try {
      const res = await fetch(`${API}/help-requests`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ subject, message }),
      });

      if (res.ok) {
        setSubject("");
        setMessage("");
        setModalContent({
          title: "Solicitud Enviada",
          text: "Tu solicitud de ayuda ha sido enviada con éxito. Un administrador la revisará pronto.",
          type: "success",
        });
        setShowModal(true);
        fetchHistory(1);
      } else {
        throw new Error("Error al enviar solicitud");
      }
    } catch (error) {
      setModalContent({
        title: "Error",
        text: "No se pudo enviar tu solicitud. Inténtalo de nuevo más tarde.",
        type: "danger",
      });
      setShowModal(true);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "pending": return <Badge bg="warning">Pendiente</Badge>;
      case "in_progress": return <Badge bg="info">En proceso</Badge>;
      case "resolved": return <Badge bg="success">Resuelto</Badge>;
      default: return <Badge bg="secondary">{status}</Badge>;
    }
  };

  return (
    <Container className="my-5">
      <Row className="justify-content-center">
        <Col lg={8}>
          <div className="text-center mb-5">
            <h2 className="fw-bold display-6" style={{ color: "#10274C" }}>Centro de Ayuda 🤝</h2>
            <p className="text-muted">¿Tienes algún problema o duda? Estamos aquí para ayudarte.</p>
          </div>

          <Card className="border-0 shadow-lg mb-5" style={{ borderRadius: "20px" }}>
            <Card.Body className="p-4 p-md-5">
              <h4 className="fw-bold mb-4 d-flex align-items-center">
                <Send className="me-2" size={24} color="#1DB5BE" />
                Nueva Solicitud de Ayuda
              </h4>
              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3">
                  <Form.Label className="fw-semibold">Asunto</Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="Ej: Problema con un préstamo, Error en mi perfil..."
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    required
                    style={{ borderRadius: "10px", padding: '12px' }}
                  />
                </Form.Group>
                <Form.Group className="mb-4">
                  <Form.Label className="fw-semibold">Mensaje detallado</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={5}
                    placeholder="Cuéntanos más detalles sobre tu situación..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    required
                    style={{ borderRadius: "10px", padding: '12px' }}
                  />
                </Form.Group>
                <div className="d-grid">
                  <Button 
                    type="submit" 
                    variant="info" 
                    size="lg" 
                    disabled={loading}
                    style={{ borderRadius: "10px", fontWeight: "bold", padding: '12px' }}
                  >
                    {loading ? "Enviando..." : "Enviar Solicitud"}
                  </Button>
                </div>
              </Form>
            </Card.Body>
          </Card>

          <div className="mt-5">
            <h4 className="fw-bold mb-4 d-flex align-items-center">
              <History className="me-2" size={24} color="#A08FE2" />
              Historial de Solicitudes
            </h4>
            
            {history.length === 0 ? (
              <Card className="text-center p-5 border-dashed" style={{ backgroundColor: '#f8f9fa', border: '2px dashed #dee2e6' }}>
                <p className="my-0 text-muted italic">Aún no has enviado ninguna solicitud de ayuda.</p>
              </Card>
            ) : (
              <>
                {history.map((req) => (
                  <Card key={req.id} className="mb-3 border-0 shadow-sm" style={{ borderRadius: "15px" }}>
                    <Card.Body>
                      <div className="d-flex justify-content-between align-items-start mb-2">
                        <h6 className="fw-bold m-0">{req.subject}</h6>
                        {getStatusBadge(req.status)}
                      </div>
                      <p className="text-muted small mb-3">{req.message}</p>
                      
                      {req.admin_response && (
                        <div className="p-3 bg-light rounded" style={{ borderLeft: '4px solid #1DB5BE' }}>
                          <p className="fw-bold small mb-1">Respuesta del Admin:</p>
                          <p className="small mb-0">{req.admin_response}</p>
                        </div>
                      )}
                      
                      <div className="mt-2 text-end text-muted" style={{ fontSize: '0.75rem' }}>
                        Enviado el {new Date(req.created_at).toLocaleDateString()}
                      </div>
                    </Card.Body>
                  </Card>
                ))}
                
                {pagination && (
                  <div className="mt-4">
                    <PaginationComponent data={pagination} onPageChange={(p) => setCurrentPage(p)} />
                  </div>
                )}
              </>
            )}
          </div>
        </Col>
      </Row>

      <Modal show={showModal} onHide={() => setShowModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>{modalContent.title}</Modal.Title>
        </Modal.Header>
        <Modal.Body className="text-center p-4">
          {modalContent.type === "success" ? (
            <CheckCircle size={60} color="#28a745" className="mb-3" />
          ) : (
            <Info size={60} color="#17a2b8" className="mb-3" />
          )}
          <p className="fw-semibold">{modalContent.text}</p>
          <Button variant="info" onClick={() => setShowModal(false)} className="px-5 mt-2">Entendido</Button>
        </Modal.Body>
      </Modal>
    </Container>
  );
};

export default Help;
