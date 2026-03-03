import { useEffect, useState } from "react";
import { Container, Row, Col, Card, Button, Modal, Form, ListGroup } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { Trash2, FolderPlus, BookOpen, Trash } from "lucide-react";

const Collections = () => {
    const [collections, setCollections] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [newCollection, setNewCollection] = useState({ name: "", description: "" });
    const [selectedCollection, setSelectedCollection] = useState(null);
    const API_URL = import.meta.env.VITE_API_URL;
    const navigate = useNavigate();

    useEffect(() => {
        fetchCollections();
    }, []);

    const fetchCollections = async () => {
        setLoading(true);
        try {
            const res = await fetch(`${API_URL}/collections`, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("token")}`,
                },
            });
            const data = await res.json();
            setCollections(data);
        } catch (error) {
            console.error("Error fetching collections:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch(`${API_URL}/collections`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("token")}`,
                },
                body: JSON.stringify(newCollection),
            });
            if (res.ok) {
                setShowCreateModal(false);
                setNewCollection({ name: "", description: "" });
                fetchCollections();
            }
        } catch (error) {
            console.error("Error creating collection:", error);
        }
    };

    const handleDelete = async (id) => {
        if (!confirm("¿Estás seguro de eliminar esta colección?")) return;
        try {
            const res = await fetch(`${API_URL}/collections/${id}`, {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("token")}`,
                },
            });
            if (res.ok) fetchCollections();
        } catch (error) {
            console.error("Error deleting collection:", error);
        }
    };

    const removeBook = async (collectionId, bookId) => {
        try {
            const res = await fetch(`${API_URL}/collections/${collectionId}/books/${bookId}`, {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("token")}`,
                },
            });
            if (res.ok) {
                fetchCollections();
                // Refresh local selected collection if open
                if (selectedCollection && selectedCollection.id === collectionId) {
                    const updatedBooks = selectedCollection.books.filter(b => b.id !== bookId);
                    setSelectedCollection({ ...selectedCollection, books: updatedBooks });
                }
            }
        } catch (error) {
            console.error("Error removing book:", error);
        }
    };

    if (loading) return <Container className="my-5 text-center">Cargando tus colecciones...</Container>;

    return (
        <Container className="my-5">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2 className="fw-bold">Mis Colecciones 📚</h2>
                <Button variant="info" onClick={() => setShowCreateModal(true)} className="d-flex align-items-center">
                    <FolderPlus className="me-2" size={20} /> Nueva Colección
                </Button>
            </div>

            <Row>
                {collections.length === 0 ? (
                    <Col className="text-center py-5">
                        <p className="text-muted">Aún no tienes colecciones creadas.</p>
                        <Button variant="outline-info" onClick={() => setShowCreateModal(true)}>
                            Crea tu primera lista de lectura
                        </Button>
                    </Col>
                ) : (
                    collections.map(col => (
                        <Col md={4} key={col.id} className="mb-4">
                            <Card className="h-100 shadow-sm border-0" style={{ borderRadius: '15px', overflow: 'hidden' }}>
                                <Card.Body>
                                    <div className="d-flex justify-content-between align-items-start mb-2">
                                        <Card.Title className="fw-bold m-0">{col.name}</Card.Title>
                                        <div className="d-flex gap-2">
                                            <Button 
                                                variant="link" 
                                                className="p-0 text-danger" 
                                                onClick={() => handleDelete(col.id)}
                                            >
                                                <Trash2 size={18} />
                                            </Button>
                                        </div>
                                    </div>
                                    <Card.Text className="text-muted small mb-3">
                                        {col.description || "Sin descripción"}
                                    </Card.Text>
                                    <div className="d-flex justify-content-between align-items-center mt-auto">
                                        <span className="badge bg-light text-dark border">
                                            {col.books?.length || 0} libros
                                        </span>
                                        <Button 
                                            variant="outline-info" 
                                            size="sm"
                                            onClick={() => setSelectedCollection(col)}
                                        >
                                            Ver libros
                                        </Button>
                                    </div>
                                </Card.Body>
                            </Card>
                        </Col>
                    ))
                )}
            </Row>

            {/* Modal Crear */}
            <Modal show={showCreateModal} onHide={() => setShowCreateModal(false)} centered>
                <Modal.Header closeButton>
                    <Modal.Title>Nueva Colección</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form onSubmit={handleCreate}>
                        <Form.Group className="mb-3">
                            <Form.Label>Nombre</Form.Label>
                            <Form.Control 
                                type="text" 
                                required 
                                value={newCollection.name}
                                onChange={e => setNewCollection({...newCollection, name: e.target.value})}
                                placeholder="Ej: Lecturas para verano"
                            />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Descripción (opcional)</Form.Label>
                            <Form.Control 
                                as="textarea" 
                                rows={3}
                                value={newCollection.description}
                                onChange={e => setNewCollection({...newCollection, description: e.target.value})}
                                placeholder="De qué trata esta lista..."
                            />
                        </Form.Group>
                        <div className="d-grid">
                            <Button variant="info" type="submit">Crear Colección</Button>
                        </div>
                    </Form>
                </Modal.Body>
            </Modal>

            {/* Modal Ver Libros */}
            <Modal show={!!selectedCollection} onHide={() => setSelectedCollection(null)} size="lg" centered>
                <Modal.Header closeButton>
                    <Modal.Title>{selectedCollection?.name}</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    {selectedCollection?.books?.length === 0 ? (
                        <p className="text-center text-muted py-4">Esta colección está vacía.</p>
                    ) : (
                        <ListGroup variant="flush">
                            {selectedCollection?.books?.map(book => (
                                <ListGroup.Item key={book.id} className="d-flex justify-content-between align-items-center py-3 border-bottom">
                                    <div className="d-flex align-items-center" style={{ cursor: 'pointer' }} onClick={() => navigate(`/books/${book.id}`)}>
                                        <img 
                                            src={book.cover_image_url || "/books/default.webp"} 
                                            alt={book.title}
                                            style={{ width: '50px', height: '70px', objectFit: 'cover', borderRadius: '5px' }}
                                            className="me-3 shadow-sm"
                                        />
                                        <div>
                                            <h6 className="mb-0 fw-bold">{book.title}</h6>
                                            <small className="text-muted">{book.author?.name}</small>
                                        </div>
                                    </div>
                                    <Button 
                                        variant="outline-danger" 
                                        size="sm" 
                                        onClick={() => removeBook(selectedCollection.id, book.id)}
                                        title="Quitar de la colección"
                                    >
                                        <Trash size={16} />
                                    </Button>
                                </ListGroup.Item>
                            ))}
                        </ListGroup>
                    )}
                </Modal.Body>
            </Modal>
        </Container>
    );
};

export default Collections;
