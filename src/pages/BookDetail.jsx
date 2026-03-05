import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, Button, Modal } from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";
import "../styles/BookDetail.css";

const BookDetail = () => {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [relatedBooks, setRelatedBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [modalMessage, setModalMessage] = useState("");
  const API_URL = import.meta.env.VITE_API_URL;
  const navigate = useNavigate();

  const [reviews, setReviews] = useState([]);
  const [newReview, setNewReview] = useState({ rating: 5, comment: "" });
  const [submittingReview, setSubmittingReview] = useState(false);

  const [collections, setCollections] = useState([]);
  const [showCollectionModal, setShowCollectionModal] = useState(false);
  const [newCollectionName, setNewCollectionName] = useState("");
  const [isCreatingCollection, setIsCreatingCollection] = useState(false);

  useEffect(() => {
    setLoading(true);
    // Fetch full book details including stock even if not "available"
    fetch(`${API_URL}/books/${id}`, {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    })
      .then((res) => {
        if (!res.ok) throw new Error("Error al obtener el libro");
        return res.json();
      })
      .then((data) => {
        setBook(data);
        fetchReviews();
      })
      .catch((err) => {
        console.error("Error al obtener el libro:", err.message);
        setBook(false);
      })
      .finally(() => setLoading(false));
      
      fetchCollections();
  }, [id]);

  const fetchCollections = () => {
    const token = localStorage.getItem("token");
    if (!token) return;

    fetch(`${API_URL}/collections`, {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => res.json())
      .then((data) => setCollections(data))
      .catch((err) => console.error("Error al obtener colecciones:", err));
  };

  const fetchReviews = () => {
    fetch(`${API_URL}/books/${id}/reviews`, {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    })
      .then((res) => res.json())
      .then((data) => setReviews(data))
      .catch((err) => console.error("Error al obtener reseñas:", err));
  };

  useEffect(() => {
    if (!book) return;
    fetch(`${API_URL}/books/available`)
      .then((res) => res.json())
      .then((data) => {
        const filtered = data.filter(
          (b) => b.category_id === book.category_id && b.id !== book.id,
        );
        setRelatedBooks(filtered.slice(0, 6));
      })
      .catch((err) =>
        console.error("Error al obtener libros relacionados:", err),
      );
  }, [book]);

  const solicitarPrestamo = async () => {
    const user = JSON.parse(localStorage.getItem("user"));
    const token = localStorage.getItem("token");

    if (!user || !token) {
      setModalMessage("Debes iniciar sesión para solicitar un préstamo.");
      setShowModal(true);
      setTimeout(() => {
        setShowModal(false);
        navigate("/login");
      }, 2500);
      return;
    }

    try {
      const postRes = await fetch(`${API_URL}/loans`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ book_id: book.id }),
      });

      const data = await postRes.json();

      if (!postRes.ok) {
        throw new Error(data.message || "Error al registrar el préstamo");
      }

      setModalMessage(
        "Has sido aprobado exitosamente para el préstamo del libro.\n\nPuedes recogerlo en la biblioteca física. Serás redirigido al inicio en unos segundos.",
      );

      setShowModal(true);
      setTimeout(() => {
        setShowModal(false);
        navigate("/");
      }, 5000);
    } catch (error) {
      console.error("Error al procesar préstamo:", error);
      setModalMessage(
        error.message ||
          "Ocurrió un error inesperado al procesar tu solicitud.",
      );
      setShowModal(true);
      setTimeout(() => setShowModal(false), 3500);
    }
  };

  const realizarReserva = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      setModalMessage("Debes iniciar sesión para reservar.");
      setShowModal(true);
      return;
    }

    try {
      const res = await fetch(`${API_URL}/reservations`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ book_id: book.id }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Error al reservar");

      setModalMessage(
        "¡Reserva realizada con éxito! Te notificaremos cuando haya stock.",
      );
      setShowModal(true);
      setTimeout(() => setShowModal(false), 3000);
    } catch (error) {
      setModalMessage(error.message);
      setShowModal(true);
      setTimeout(() => setShowModal(false), 3000);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("token");
    if (!token) return;

    setSubmittingReview(true);
    try {
      const res = await fetch(`${API_URL}/books/${id}/reviews`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(newReview),
      });

      if (!res.ok) throw new Error("Error al publicar reseña");

      setNewReview({ rating: 5, comment: "" });
      fetchReviews();
    } catch (error) {
      console.error(error);
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleAgregarAFavoritos = async (bookId) => {
    const user = JSON.parse(localStorage.getItem("user"));
    const token = localStorage.getItem("token");

    if (!user || !token) {
      setModalMessage(
        "Debes acceder a tu cuenta para agregar libros a tu lista de favoritos.",
      );
      setShowModal(true);
      setTimeout(() => {
        setShowModal(false);
        navigate("/login");
      }, 3000);
      return;
    }

    try {
      const response = await fetch(`${API_URL}/favorites`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ book_id: bookId }),
      });

      if (!response.ok) throw new Error("No se pudo agregar a favoritos");

      setModalMessage("¡Libro agregado a tus favoritos!");
      setShowModal(true);
      setTimeout(() => setShowModal(false), 2500);
    } catch (error) {
      console.error("Error al agregar a favoritos:", error);
      setModalMessage("Ocurrió un error al agregar el libro a favoritos.");
      setShowModal(true);
      setTimeout(() => setShowModal(false), 2500);
    }
  };

  const handleAddToCollection = async (collectionId) => {
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`${API_URL}/collections/${collectionId}/books`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ book_id: id }),
      });

      if (!res.ok) throw new Error("Error al añadir libro a la colección");

      setModalMessage("¡Libro añadido a tu colección!");
      setShowModal(true);
      setShowCollectionModal(false);
      setTimeout(() => setShowModal(false), 2500);
    } catch (error) {
      console.error(error);
    }
  };

  const handleCreateAndAdd = async () => {
    if (!newCollectionName.trim()) return;
    const token = localStorage.getItem("token");
    setIsCreatingCollection(true);
    try {
      const res = await fetch(`${API_URL}/collections`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name: newCollectionName }),
      });

      if (!res.ok) throw new Error("Error al crear colección");
      const newCol = await res.json();
      
      await handleAddToCollection(newCol.id);
      fetchCollections();
      setNewCollectionName("");
    } catch (error) {
      console.error(error);
    } finally {
      setIsCreatingCollection(false);
    }
  };

  if (loading || book === null) {
    return <div className="text-center my-5">Cargando libro...</div>;
  }

  if (book === false) {
    return <div className="text-center my-5">Libro no encontrado 😢</div>;
  }

  return (
    <>
      <div className="book-detail-page">
        <div className="book-detail-bg">
          <div className="container book-detail-card">
            <div className="row justify-content-center">
              <div className="col-md-4 text-center">
                <img
                  src={book.cover_image_url || "/books/default.webp"}
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = "/books/default.webp";
                  }}
                  alt={book.title}
                  className="img-fluid rounded mb-4 book-image"
                />

                <div className="text-start px-3">
                  <div className="book-info-line">
                    <span>
                      <strong>ISBN:</strong>
                    </span>
                    <span>{book.isbn || "N/A"}</span>
                  </div>
                  <hr />
                  <div className="book-info-line">
                    <span>
                      <strong>Autor:</strong>
                    </span>
                    <span>{book.author?.name || "Desconocido"}</span>
                  </div>
                  <hr />
                  <div className="book-info-line">
                    <span>
                      <strong>Editorial:</strong>
                    </span>
                    <span>{book.publisher || "Desconocida"}</span>
                  </div>
                  <hr />
                  <div className="book-info-line">
                    <span>
                      <strong>Año de edición:</strong>
                    </span>
                    <span>{book.year || "N/A"}</span>
                  </div>
                  <hr />
                  <div className="book-info-line">
                    <span>
                      <strong>Páginas:</strong>
                    </span>
                    <span>{book.pages || "N/A"}</span>
                  </div>
                  <hr />
                </div>
              </div>

              <div className="col-md-8">
                <h2 className="fw-bold">{book.title}</h2>
                <p className="mb-4">
                  <span className="fw-semibold" style={{ color: "#1DB5BE" }}>
                    Por:
                  </span>{" "}
                  <strong>{book.author?.name || "Desconocido"}</strong>
                </p>

                <div className="d-flex flex-column flex-md-row align-items-start align-items-md-center gap-3 mb-4">
                        : "Sin stock"}
                    </span>
                    {book.is_digital && (
                      <span className="badge bg-success ms-2">Copia Digital Disponible</span>
                    )}
                  </p>

                  <div className="d-flex gap-2">
                    <button
                      className="btn btn-prestamo mt-2 mt-md-0"
                      onClick={solicitarPrestamo}
                      disabled={book.stock <= 0}
                    >
                      SOLICITAR PRÉSTAMO
                    </button>

                    {book.is_digital && (
                      <button
                        className="btn btn-outline-info mt-2 mt-md-0"
                        onClick={() => window.open(book.digital_file_url, '_blank')}
                        style={{ fontWeight: "bold" }}
                      >
                        <i className="bi bi-book-half me-1"></i> LEER ONLINE
                      </button>
                    )}
                  </div>

                  {book.stock <= 0 && (
                    <button
                      className="btn btn-outline-warning mt-2 mt-md-0"
                      onClick={realizarReserva}
                      style={{ fontWeight: "bold" }}
                    >
                      RESERVAR LIBRO
                    </button>
                  )}
                </div>

                <div
                  className="d-flex align-items-center mb-4"
                  style={{ marginTop: "1rem", cursor: "pointer" }}
                  onClick={() => handleAgregarAFavoritos(book.id)}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="25"
                    height="25"
                    viewBox="0 0 24 24"
                    fill="red"
                    className="me-2"
                  >
                    <path d="M1 8.475q0-2.35 1.575-3.912T6.5 3q1.3 0 2.475.55T11 5.1q.85-1 2.025-1.55T15.5 3q1.775 0 3.05.888t1.925 2.287q.175.375.025.763t-.525.562t-.763.025T18.65 7q-.45-1-1.325-1.5T15.5 5q-1.15 0-2.1.65t-1.65 1.6q-.125.2-.325.288T11 7.624t-.425-.1t-.325-.275q-.7-.95-1.65-1.6T6.5 5q-1.425 0-2.462.988T3 8.474q0 .825.35 1.675t1.25 1.963t2.45 2.6T11 18.3l2.225-1.95q.3-.275.7-.25t.675.3q.3.3.288.738t-.338.712l-2.225 1.975q-.275.25-.625.375t-.7.125t-.7-.125t-.625-.4q-1.125-1-2.612-2.275t-2.838-2.737t-2.287-3.063T1 8.475Z" />
                    <path d="M18 14h-2q-.425 0-.712-.288T15 13t.288-.712T16 12h2v-2q0-.425.288-.712T19 9t.713.288T20 10v2h2q.425 0 .713.288T23 13t-.288.713T22 14h-2v2q0 .425-.288.713T19 17t-.712-.288T18 16z" />
                  </svg>
                  <span className="fw-semibold">Agregar a mis favoritos</span>
                </div>

                <div
                  className="d-flex align-items-center mb-4"
                  style={{ marginTop: "1rem", cursor: "pointer" }}
                  onClick={() => {
                    if (!localStorage.getItem("token")) {
                        setModalMessage("Debes iniciar sesión para usar colecciones.");
                        setShowModal(true);
                        return;
                    }
                    setShowCollectionModal(true);
                  }}
                >
                  <i className="bi bi-folder-plus fs-4 me-2" style={{ color: "#1DB5BE" }}></i>
                  <span className="fw-semibold">Añadir a una colección</span>
                </div>

                <div style={{ marginTop: "2rem" }}>
                  <h5 className="sinopsis-title">Sinopsis:</h5>
                  <div className="sinopsis-text">
                    <p>{book.synopsis || "Sin sinopsis disponible."}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Sección de Reseñas */}
            <div className="row mt-5">
              <div className="col-12">
                <hr />
                <h4 className="fw-bold mb-4">Reseñas de la Comunidad ⭐</h4>

                {localStorage.getItem("token") && (
                  <Card className="mb-4 p-3 shadow-sm" style={{ backgroundColor: "#f8f9fa" }}>
                    <h6>Deja tu opinión</h6>
                    <form onSubmit={handleReviewSubmit}>
                      <div className="mb-3">
                        <label className="me-2">Calificación:</label>
                        <select
                          className="form-select d-inline-block w-auto"
                          value={newReview.rating}
                          onChange={(e) => setNewReview({ ...newReview, rating: e.target.value })}
                        >
                          {[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} estrellas</option>)}
                        </select>
                      </div>
                      <div className="mb-3">
                        <textarea
                          className="form-control"
                          placeholder="Escribe tu comentario aquí..."
                          value={newReview.comment}
                          onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                          rows="3"
                        ></textarea>
                      </div>
                      <Button type="submit" variant="info" disabled={submittingReview}>
                        {submittingReview ? "Publicando..." : "Publicar Reseña"}
                      </Button>
                    </form>
                  </Card>
                )}

                <div className="reviews-list">
                  {reviews.length === 0 ? (
                    <p className="text-muted">Aún no hay reseñas para este libro. ¡Sé el primero en opinar!</p>
                  ) : (
                    reviews.map((rev) => (
                      <Card key={rev.id} className="mb-3 p-3 border-0 shadow-sm" style={{ borderLeft: "5px solid #1DB5BE" }}>
                        <div className="d-flex justify-content-between">
                          <strong style={{ color: "#1DB5BE" }}>{rev.user?.name}</strong>
                          <span className="text-warning">{"⭐".repeat(rev.rating)}</span>
                        </div>
                        <p className="mb-0 mt-2 italic">"{rev.comment}"</p>
                        <small className="text-muted mt-2">{new Date(rev.created_at).toLocaleDateString()}</small>
                      </Card>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {relatedBooks.length > 0 && (
        <>
          <div className="container mt-5">
            <h4 className="mb-4 fw-semibold">Artículos Relacionados</h4>
            <div className="row">
              {relatedBooks.map((related) => (
                <div className="col-6 col-md-4 col-lg-2 mb-4" key={related.id}>
                  <Card className="book-card h-100 position-relative">
                    <div
                      className="favorite-icon"
                      onClick={() => handleAgregarAFavoritos(related.id)}
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width={25}
                        height={25}
                        viewBox="0 0 24 24"
                        fill="black"
                      >
                        <path
                          fill="currentColor"
                          d="M1 8.475q0-2.35 1.575-3.912T6.5 3q1.3 0 2.475.55T11 5.1q.85-1 2.025-1.55T15.5 3q1.775 0 3.05.888t1.925 2.287q.175.375.025.763t-.525.562t-.763.025T18.65 7q-.45-1-1.325-1.5T15.5 5q-1.15 0-2.1.65t-1.65 1.6q-.125.2-.325.288T11 7.624t-.425-.1t-.325-.275q-.7-.95-1.65-1.6T6.5 5q-1.425 0-2.462.988T3 8.474q0 .825.35 1.675t1.25 1.963t2.45 2.6T11 18.3l2.225-1.95q.3-.275.7-.25t.675.3q.3.3.288.738t-.338.712l-2.225 1.975q-.275.25-.625.375t-.7.125t-.7-.125t-.625-.4q-1.125-1-2.612-2.275t-2.838-2.737t-2.287-3.063T1 8.475M18 14h-2q-.425 0-.712-.288T15 13t.288-.712T16 12h2v-2q0-.425.288-.712T19 9t.713.288T20 10v2h2q.425 0 .713.288T23 13t-.288.713T22 14h-2v2q0 .425-.288.713T19 17t-.712-.288T18 16z"
                        />
                      </svg>
                    </div>

                    <div className="cover-wrapper">
                      <img
                        src={related.cover_image_url || "/books/default.webp"}
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = "/books/default.webp";
                        }}
                        className="book-cover"
                        alt={related.title}
                      />
                    </div>

                    <Card.Body className="d-flex flex-column justify-content-between">
                      <div>
                        <Card.Title className="book-title">
                          {related.title}
                        </Card.Title>
                        <Card.Text className="book-info d-flex flex-column">
                          <span className="book-author">
                            {related.author?.name || "Desconocido"}
                          </span>
                          <span className="book-stock">
                            Stock:{" "}
                            <span
                              style={{ color: "#A08FE2", fontWeight: "bold" }}
                            >
                              {related.stock > 0 ? related.stock : "Sin stock"}
                            </span>
                          </span>
                        </Card.Text>
                      </div>

                      <Button
                        className="ver-button mt-auto"
                        onClick={() => navigate(`/books/${related.id}`)}
                        style={{
                          backgroundColor: "#1DB5BE",
                          borderRadius: "10px",
                          border: "none",
                          color: "#000",
                          fontWeight: "bold",
                          fontSize: "15px",
                        }}
                      >
                        Ver
                      </Button>
                    </Card.Body>
                  </Card>
                </div>
              ))}
            </div>
          </div>

          <div className="container mt-4 mb-5">
            <div className="row">
              {[
                "/src/assets/Img/anuncio4.webp",
                "/src/assets/Img/anuncio5.webp",
                "/src/assets/Img/anuncio6.webp",
              ].map((src, index) => (
                <div key={index} className="col-12 col-md-4 mb-3">
                  <img
                    src={src}
                    alt={`Anuncio ${index + 1}`}
                    className="img-fluid rounded shadow-sm w-100"
                  />
                </div>
              ))}
            </div>
          </div>
        </>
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

      {/* Modal de Colecciones */}
      <Modal show={showCollectionModal} onHide={() => setShowCollectionModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Añadir a una colección</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="mb-4">
            <h6>Tus colecciones:</h6>
            <div className="list-group">
                {collections.length === 0 ? (
                    <p className="text-muted small">No tienes colecciones aún.</p>
                ) : (
                    collections.map(col => (
                        <button 
                            key={col.id} 
                            className="list-group-item list-group-item-action d-flex justify-content-between align-items-center"
                            onClick={() => handleAddToCollection(col.id)}
                        >
                            {col.name}
                            <i className="bi bi-plus-circle text-primary"></i>
                        </button>
                    ))
                )}
            </div>
          </div>
          
          <hr />
          
          <div className="mt-3">
            <h6>Crear nueva colección:</h6>
            <div className="input-group">
                <input 
                    type="text" 
                    className="form-control" 
                    placeholder="Nombre de la colección..." 
                    value={newCollectionName}
                    onChange={(e) => setNewCollectionName(e.target.value)}
                />
                <Button 
                    variant="info" 
                    onClick={handleCreateAndAdd}
                    disabled={isCreatingCollection || !newCollectionName.trim()}
                >
                    {isCreatingCollection ? '...' : 'Crear y añadir'}
                </Button>
            </div>
          </div>
        </Modal.Body>
      </Modal>
    </>
  );
};

export default BookDetail;
