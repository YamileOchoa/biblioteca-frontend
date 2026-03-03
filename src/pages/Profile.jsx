import { useEffect, useState } from "react";
import { Container, Row, Col, Card, Badge, ListGroup } from "react-bootstrap";
import { useNavigate } from "react-router-dom";

const API = import.meta.env.VITE_API_URL;

const Profile = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const token = localStorage.getItem("token");

    useEffect(() => {
        if (!token) {
            navigate("/login");
            return;
        }

        fetch(`${API}/profile`, {
            headers: {
                Authorization: `Bearer ${token}`,
                Accept: "application/json",
            }
        })
        .then(res => res.json())
        .then(data => {
            setData(data);
            setLoading(false);
        })
        .catch(err => {
            console.error("Error al cargar perfil:", err);
            setLoading(false);
        });
    }, [token, navigate]);

    if (loading) return <div className="text-center p-5">Cargando perfil...</div>;
    if (!data) return <div className="text-center p-5">No se pudo cargar la información.</div>;

    const { user, stats, recent_activity } = data;

    return (
        <Container className="py-5">
            <Row>
                <Col lg={4}>
                    <Card className="text-center shadow-sm border-0 mb-4">
                        <Card.Body>
                            <div className="mb-3">
                                <div 
                                    className="rounded-circle bg-info d-inline-flex justify-content-center align-items-center text-white"
                                    style={{ width: "80px", height: "80px", fontSize: "2rem" }}
                                >
                                    {user.name.charAt(0).toUpperCase()}
                                </div>
                            </div>
                            <h4 className="fw-bold">{user.name}</h4>
                            <p className="text-muted small">{user.email}</p>
                            <Badge bg="secondary" className="text-capitalize">{user.role}</Badge>
                            <hr />
                            <div className="text-start">
                                <p className="mb-1 small text-muted">Miembro desde:</p>
                                <p className="fw-bold">{new Date(user.created_at).toLocaleDateString()}</p>
                            </div>
                        </Card.Body>
                    </Card>

                    {stats.pending_fines > 0 && (
                        <Card className="shadow-sm border-0 bg-danger text-white mb-4">
                            <Card.Body className="text-center">
                                <h6 className="mb-2">Multas Pendientes</h6>
                                <h3 className="fw-bold">${stats.pending_fines}</h3>
                                <small>Debes pagar tus multas para pedir nuevos libros.</small>
                            </Card.Body>
                        </Card>
                    )}
                </Col>

                <Col lg={8}>
                    <Row className="mb-4">
                        {[
                            { label: "Libros Leídos", value: stats.total_loans, color: "#1DB5BE" },
                            { label: "Préstamos Activos", value: stats.active_loans, color: "#F39C12" },
                            { label: "Reservas", value: stats.active_reservations, color: "#9B59B6" },
                            { label: "Reseñas", value: stats.total_reviews, color: "#2ECC71" },
                        ].map((stat, i) => (
                            <Col key={i} sm={6} md={3} className="mb-3">
                                <Card className="border-0 shadow-sm text-center h-100">
                                    <Card.Body>
                                        <h3 className="fw-bold" style={{ color: stat.color }}>{stat.value}</h3>
                                        <p className="mb-0 small text-muted">{stat.label}</p>
                                    </Card.Body>
                                </Card>
                            </Col>
                        ))}
                    </Row>

                    <Card className="shadow-sm border-0">
                        <Card.Header className="bg-white py-3">
                            <h5 className="mb-0 fw-bold">Actividad Reciente</h5>
                        </Card.Header>
                        <Card.Body>
                            {recent_activity.length === 0 ? (
                                <p className="text-center text-muted m-4">No tienes actividad reciente.</p>
                            ) : (
                                <ListGroup variant="flush">
                                    {recent_activity.map(loan => (
                                        <ListGroup.Item key={loan.id} className="px-0 py-3">
                                            <div className="d-flex justify-content-between align-items-center">
                                                <div>
                                                    <h6 className="mb-0 fw-bold">{loan.book?.title}</h6>
                                                    <small className="text-muted">Fecha: {new Date(loan.loan_date).toLocaleDateString()}</small>
                                                </div>
                                                <Badge bg={loan.status === 'devuelto' ? 'success' : 'info'}>
                                                    {loan.status}
                                                </Badge>
                                            </div>
                                        </ListGroup.Item>
                                    ))}
                                </ListGroup>
                            )}
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
};

export default Profile;
