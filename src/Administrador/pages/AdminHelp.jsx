import { useState, useEffect } from "react";
import { Table, Button, Modal, Form, Badge } from "react-bootstrap";
import { MessageSquare, Check, Clock, Trash } from "lucide-react";
import PaginationComponent from "../../components/PaginationComponent";
import { useNotification } from "../../context/NotificationContext";

const API = import.meta.env.VITE_API_URL;

const AdminHelp = () => {
  const [requests, setRequests] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedReq, setSelectedReq] = useState(null);
  const [response, setResponse] = useState("");
  const [status, setStatus] = useState("pending");
  const [loading, setLoading] = useState(false);
  
  const { showNotification } = useNotification();
  const token = localStorage.getItem("token");

  const fetchRequests = (page = 1) => {
    fetch(`${API}/help-requests?page=${page}`, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
    })
      .then((res) => {
        if (!res.ok) throw new Error("Error en el servidor");
        return res.json();
      })
      .then((data) => {
        if (data && data.data) {
          setRequests(data.data);
          setPagination({
            current_page: data.current_page,
            last_page: data.last_page,
            total: data.total,
          });
        } else if (Array.isArray(data)) {
           // Si por alguna razón no viene paginado pero viene como array
           setRequests(data);
           setPagination(null);
        } else {
           setRequests([]);
        }
      })
      .catch((err) => {
        console.error("Error loading help requests:", err);
        // Evitamos que se quede el estado anterior si hubo un error
        setRequests([]); 
      });
  };

  useEffect(() => {
    fetchRequests(currentPage);
  }, [currentPage]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!selectedReq) return;
    setLoading(true);
    try {
      const res = await fetch(`${API}/help-requests/${selectedReq.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
        body: JSON.stringify({ status, admin_response: response }),
      });

      if (res.ok) {
        showNotification("Solicitud actualizada", "success");
        setSelectedReq(null);
        fetchRequests(currentPage);
      } else {
        showNotification("Error al actualizar la solicitud", "danger");
      }
    } catch (error) {
      showNotification("Error de conexión", "danger");
    } finally {
      setLoading(false);
    }
  };

  const statusMap = {
    pending: { label: "Pendiente", color: "warning" },
    in_progress: { label: "En Proceso", color: "info" },
    resolved: { label: "Resuelto", color: "success" },
  };

  return (
    <div style={{ backgroundColor: "#F2F7FF", minHeight: "100vh", padding: "2rem" }}>
      <h2 className="fw-bold mb-4" style={{ color: "#10274C" }}>Atención al Usuario</h2>

      <div className="table-responsive bg-white rounded shadow-sm">
        <Table hover className="align-middle mb-0">
          <thead style={{ backgroundColor: "#eaf1ff" }}>
            <tr className="text-center">
              <th>ID</th>
              <th>Usuario</th>
              <th>Asunto</th>
              <th>Estatus</th>
              <th>Fecha</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {requests && requests.length > 0 ? (
              requests.map((req) => (
                <tr key={req.id} className="text-center">
                  <td>{req.id}</td>
                  <td className="fw-bold">{req.user?.name || "Desconocido"}</td>
                  <td>{req.subject}</td>
                  <td>
                    <Badge bg={statusMap[req.status]?.color || "secondary"}>
                      {statusMap[req.status]?.label || req.status}
                    </Badge>
                  </td>
                  <td>{req.created_at ? new Date(req.created_at).toLocaleDateString() : 'N/A'}</td>
                  <td>
                    <Button 
                      variant="outline-primary" 
                      size="sm"
                      onClick={() => {
                        setSelectedReq(req);
                        setResponse(req.admin_response || "");
                        setStatus(req.status);
                      }}
                    >
                      Responder
                    </Button>
                  </td>
                </tr>
              ))
            ) : (
                <tr>
                    <td colSpan="6" className="text-center py-4 text-muted">
                        No hay solicitudes de ayuda disponibles.
                    </td>
                </tr>
            )}
          </tbody>
        </Table>
      </div>

      {pagination && pagination.last_page > 1 && (
        <div className="mt-4">
          <PaginationComponent data={pagination} onPageChange={(p) => setCurrentPage(p)} />
        </div>
      )}

      {/* Modal de Respuesta */}
      <Modal show={!!selectedReq} onHide={() => setSelectedReq(null)} centered size="lg">
        <Modal.Header closeButton className="bg-primary text-white">
          <Modal.Title>Responder Solicitud #{selectedReq?.id}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="mb-4">
            <h6><strong>Usuario:</strong> {selectedReq?.user?.name || "Desconocido"} ({selectedReq?.user?.email || "N/A"})</h6>
            <h6><strong>Asunto:</strong> {selectedReq?.subject}</h6>
            <div className="p-3 bg-light rounded mt-2">
              <p className="mb-0 italic" style={{ fontStyle: 'italic' }}>"{selectedReq?.message}"</p>
            </div>
          </div>

          <Form onSubmit={handleUpdate}>
            <Form.Group className="mb-3">
              <Form.Label className="fw-bold">Estado de la solicitud</Form.Label>
              <Form.Select value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="pending">Pendiente</option>
                <option value="in_progress">En proceso</option>
                <option value="resolved">Resuelto</option>
              </Form.Select>
            </Form.Group>
            
            <Form.Group className="mb-4">
              <Form.Label className="fw-bold">Respuesta del Administrador</Form.Label>
              <Form.Control
                as="textarea"
                rows={4}
                value={response}
                onChange={(e) => setResponse(e.target.value)}
                placeholder="Escribe aquí tu respuesta para el usuario..."
              />
            </Form.Group>

            <div className="d-flex justify-content-end gap-2">
              <Button variant="secondary" onClick={() => setSelectedReq(null)}>Cancelar</Button>
              <Button variant="primary" type="submit" disabled={loading}>
                {loading ? "Guardando..." : "Guardar Cambios"}
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default AdminHelp;
