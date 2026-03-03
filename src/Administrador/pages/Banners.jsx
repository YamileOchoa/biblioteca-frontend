import { useEffect, useState } from "react";
import { Container, Table, Button, Form, Modal, Badge } from "react-bootstrap";
import { Image as ImageIcon, Plus, Trash2, ExternalLink, Save } from "lucide-react";
import { useNavigate } from "react-router-dom";

const API = import.meta.env.VITE_API_URL;

const Banners = () => {
    const [banners, setBanners] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [newBanner, setNewBanner] = useState({
        image: null,
        title: "",
        description: "",
        link: "",
        order: 0
    });
    
    const navigate = useNavigate();
    const token = localStorage.getItem("token");

    const fetchBanners = () => {
        setLoading(true);
        fetch(`${API}/admin/banners`, {
            headers: {
                Authorization: `Bearer ${token}`,
                Accept: "application/json",
            },
        })
        .then(res => res.json())
        .then(data => {
            setBanners(data);
            setLoading(false);
        })
        .catch(err => {
            console.error("Error fetching banners:", err);
            setLoading(false);
        });
    };

    useEffect(() => {
        if (!token) {
            navigate("/login");
            return;
        }
        fetchBanners();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!newBanner.image) return;

        setUploading(true);
        const formData = new FormData();
        formData.append("image", newBanner.image);
        formData.append("title", newBanner.title);
        formData.append("description", newBanner.description);
        formData.append("link", newBanner.link);
        formData.append("order", newBanner.order);

        try {
            const res = await fetch(`${API}/banners`, {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${token}`,
                    Accept: "application/json",
                },
                body: formData
            });

            if (res.ok) {
                setShowModal(false);
                setNewBanner({ image: null, title: "", description: "", link: "", order: 0 });
                fetchBanners();
            }
        } catch (error) {
            console.error("Error creating banner:", error);
        } finally {
            setUploading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("¿Estás seguro de eliminar este banner?")) return;

        try {
            const res = await fetch(`${API}/banners/${id}`, {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`,
                }
            });

            if (res.ok) fetchBanners();
        } catch (error) {
            console.error("Error deleting banner:", error);
        }
    };

    const toggleStatus = async (banner) => {
        try {
            const res = await fetch(`${API}/banners/${banner.id}`, {
                method: "PUT",
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                    Accept: "application/json",
                },
                body: JSON.stringify({ is_active: !banner.is_active })
            });

            if (res.ok) fetchBanners();
        } catch (error) {
            console.error("Error updating banner:", error);
        }
    };

    return (
        <Container fluid className="p-4" style={{ backgroundColor: "#F2F7FF", minHeight: "100vh" }}>
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div className="d-flex align-items-center gap-3">
                    <ImageIcon size={32} color="#10274C" />
                    <h2 style={{ color: "#10274C", fontWeight: "600", margin: 0 }}>Gestión de Banners Publicitarios</h2>
                </div>
                <Button variant="primary" onClick={() => setShowModal(true)}>
                    <Plus size={20} className="me-2" /> Nuevo Banner
                </Button>
            </div>

            <div className="bg-white rounded shadow-sm overflow-hidden">
                <Table hover responsive className="mb-0">
                    <thead style={{ backgroundColor: "#1e293b", color: "#fff" }}>
                        <tr>
                            <th>Vista Previa</th>
                            <th>Título / Info</th>
                            <th>Enlace</th>
                            <th>Orden</th>
                            <th>Estado</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan="6" className="text-center p-5">Cargando banners...</td></tr>
                        ) : banners.length === 0 ? (
                            <tr><td colSpan="6" className="text-center p-5 text-muted">No hay banners configurados.</td></tr>
                        ) : (
                            banners.map((banner) => (
                                <tr key={banner.id} className="align-middle">
                                    <td>
                                        <img src={banner.image_url} alt={banner.title} style={{ width: '120px', height: '60px', objectFit: 'cover', borderRadius: '4px' }} />
                                    </td>
                                    <td>
                                        <div className="fw-bold">{banner.title || "Sin título"}</div>
                                        <small className="text-muted">{banner.description}</small>
                                    </td>
                                    <td>
                                        {banner.link ? (
                                            <a href={banner.link} target="_blank" rel="noreferrer" className="text-decoration-none">
                                                <ExternalLink size={14} className="me-1" /> Ver Enlace
                                            </a>
                                        ) : "-"}
                                    </td>
                                    <td>{banner.order}</td>
                                    <td>
                                        <Badge 
                                            bg={banner.is_active ? "success" : "secondary"} 
                                            style={{ cursor: 'pointer' }}
                                            onClick={() => toggleStatus(banner)}
                                        >
                                            {banner.is_active ? "ACTIVO" : "INACTIVO"}
                                        </Badge>
                                    </td>
                                    <td>
                                        <Button variant="outline-danger" size="sm" onClick={() => handleDelete(banner.id)}>
                                            <Trash2 size={16} />
                                        </Button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </Table>
            </div>

            <Modal show={showModal} onHide={() => setShowModal(false)} centered>
                <Modal.Header closeButton>
                    <Modal.Title>Subir Nuevo Banner</Modal.Title>
                </Modal.Header>
                <Form onSubmit={handleSubmit}>
                    <Modal.Body>
                        <Form.Group className="mb-3">
                            <Form.Label>Imagen (Recomendado 1200x400)</Form.Label>
                            <Form.Control 
                                type="file" 
                                accept="image/*"
                                required
                                onChange={(e) => setNewBanner({...newBanner, image: e.target.files[0]})}
                            />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Título</Form.Label>
                            <Form.Control 
                                type="text" 
                                placeholder="Ej: Oferta de Verano"
                                value={newBanner.title}
                                onChange={(e) => setNewBanner({...newBanner, title: e.target.value})}
                            />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Descripción</Form.Label>
                            <Form.Control 
                                as="textarea" 
                                rows={2}
                                value={newBanner.description}
                                onChange={(e) => setNewBanner({...newBanner, description: e.target.value})}
                            />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Enlace (Opcional)</Form.Label>
                            <Form.Control 
                                type="text" 
                                placeholder="https://..."
                                value={newBanner.link}
                                onChange={(e) => setNewBanner({...newBanner, link: e.target.value})}
                            />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Orden de Visualización</Form.Label>
                            <Form.Control 
                                type="number" 
                                value={newBanner.order}
                                onChange={(e) => setNewBanner({...newBanner, order: e.target.value})}
                            />
                        </Form.Group>
                    </Modal.Body>
                    <Modal.Footer>
                        <Button variant="secondary" onClick={() => setShowModal(false)}>Cancelar</Button>
                        <Button variant="primary" type="submit" disabled={uploading}>
                            {uploading ? "Subiendo..." : "Guardar Banner"}
                        </Button>
                    </Modal.Footer>
                </Form>
            </Modal>
        </Container>
    );
};

export default Banners;
