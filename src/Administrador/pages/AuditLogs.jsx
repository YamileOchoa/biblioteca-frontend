import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Container, Table, Badge } from "react-bootstrap";
import { Activity, User, Clock, Tag } from "lucide-react";
import Skeleton from "../../components/Skeleton";
import InfiniteScrollComponent from "../../components/InfiniteScrollComponent";
import "../../components/Skeleton.css";

const API = import.meta.env.VITE_API_URL;

const AuditLogs = () => {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const navigate = useNavigate();
    const token = localStorage.getItem("token");

    const fetchLogs = (page = 1) => {
        if (!token) {
            navigate("/login");
            return;
        }

        setLoading(true);
        fetch(`${API}/activity-logs?page=${page}`, {
            headers: {
                Authorization: `Bearer ${token}`,
                Accept: "application/json",
            },
        })
            .then((res) => {
                if (res.status === 401) {
                    navigate("/login");
                    return;
                }
                return res.json();
            })
            .then((data) => {
                if (page === 1) {
                    setLogs(data.data || []);
                } else {
                    setLogs(prev => [...prev, ...(data.data || [])]);
                }
                setTotalPages(data.last_page || 1);
                setCurrentPage(data.current_page || 1);
                setLoading(false);
            })
            .catch((err) => {
                console.error("Error al cargar logs:", err);
                setLoading(false);
            });
    };

    const loadMore = () => {
        if (currentPage < totalPages && !loading) {
            fetchLogs(currentPage + 1);
        }
    };

    useEffect(() => {
        fetchLogs();
    }, []);

    const getActionBadge = (action) => {
        switch (action) {
            case 'Creado': return <Badge bg="success">CREADO</Badge>;
            case 'Actualizado': return <Badge bg="primary">ACTUALIZADO</Badge>;
            case 'Eliminado': return <Badge bg="danger">ELIMINADO</Badge>;
            case 'Devuelto': return <Badge bg="info">DEVUELTO</Badge>;
            default: return <Badge bg="secondary">{(action || 'LOG').toUpperCase()}</Badge>;
        }
    };

    return (
        <Container fluid className="p-4" style={{ backgroundColor: "#F2F7FF", minHeight: "100vh" }}>
            <div className="d-flex align-items-center mb-4 gap-3">
                <Activity size={32} color="#10274C" />
                <h2 style={{ color: "#10274C", fontWeight: "600", margin: 0 }}>
                    Registro de Auditoría y Trazabilidad
                </h2>
            </div>

            <InfiniteScrollComponent
                loadMore={loadMore}
                hasMore={currentPage < totalPages}
                loading={loading}
            >
                <div className="bg-white rounded shadow-sm overflow-hidden">
                    <Table hover responsive className="mb-0">
                        <thead style={{ backgroundColor: "#1e293b", color: "#fff" }}>
                            <tr>
                                <th><Clock size={16} className="me-2" />Fecha y Hora</th>
                                <th><User size={16} className="me-2" />Usuario</th>
                                <th>Acción</th>
                                <th><Tag size={16} className="me-2" />Módulo</th>
                                <th>ID Recurso</th>
                                <th>Detalles</th>
                            </tr>
                        </thead>
                        <tbody>
                            {logs.length === 0 && loading ? (
                                [1, 2, 3, 4, 5, 6, 7, 8].map(i => (
                                    <tr key={i}>
                                        <td><Skeleton height="20px" /></td>
                                        <td><Skeleton height="20px" /></td>
                                        <td><Skeleton height="20px" /></td>
                                        <td><Skeleton height="20px" /></td>
                                        <td><Skeleton height="20px" /></td>
                                        <td><Skeleton height="20px" /></td>
                                    </tr>
                                ))
                            ) : logs.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="text-center py-4 text-muted">
                                        No hay registros de actividad.
                                    </td>
                                </tr>
                            ) : (
                                logs.map((log) => (
                                    <tr key={log.id} style={{ fontSize: "0.9rem" }}>
                                        <td className="text-muted">
                                            {new Date(log.created_at).toLocaleString('es-ES', {
                                                day: '2-digit', month: '2-digit', year: 'numeric',
                                                hour: '2-digit', minute: '2-digit', second: '2-digit'
                                            })}
                                        </td>
                                        <td className="fw-bold">{log.user?.name || 'Sistema'}</td>
                                        <td>{getActionBadge(log.action)}</td>
                                        <td>
                                            <Badge bg="dark" style={{ opacity: 0.8 }}>{log.model}</Badge>
                                        </td>
                                        <td className="text-secondary">#{log.model_id}</td>
                                        <td className="text-muted fst-italic">{log.details || '-'}</td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </Table>
                </div>
            </InfiniteScrollComponent>
        </Container>
    );
};

export default AuditLogs;
