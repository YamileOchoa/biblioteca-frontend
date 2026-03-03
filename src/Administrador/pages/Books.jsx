import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Modal, Button, Badge, ProgressBar } from "react-bootstrap";
import { QrCode, Printer, X, Eye, Edit, Trash2, Upload, FileSpreadsheet } from "lucide-react";
import Skeleton from "../../components/Skeleton";
import "../../components/Skeleton.css";
import BookForm from "../components/BookForm";
import { useNotification } from "../../context/NotificationContext";
import PaginationComponent from "../../components/PaginationComponent";

const API = import.meta.env.VITE_API_URL;

const Books = () => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [bookToEdit, setBookToEdit] = useState(null);
  const { showNotification } = useNotification();
  const [showDetail, setShowDetail] = useState(false);
  const [selectedBook, setSelectedBook] = useState(null);
  const [searchId, setSearchId] = useState("");
  const [searchResult, setSearchResult] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [bookToDelete, setBookToDelete] = useState(null);
  const [pagination, setPagination] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [showUnits, setShowUnits] = useState(false);
  const [showQR, setShowQR] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importFile, setImportFile] = useState(null);
  const [qrUrl, setQrUrl] = useState("");
  const [units, setUnits] = useState([]);
  const [newUnit, setNewUnit] = useState({ 
    sku: "", 
    condition: "nuevo", 
    status: "disponible",
    aisle: "",
    shelf: "",
    position: ""
  });
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const fetchBooks = (page = 1) => {
    if (!token) {
      navigate("/login");
      return;
    }

    setLoading(true);
    const params = new URLSearchParams();
    params.append("page", page);

    fetch(`${API}/books?${params.toString()}`, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
    })
      .then((res) => {
        if (res.status === 401) {
          navigate("/login");
          throw new Error("No autorizado");
        }
        return res.json();
      })
      .then((data) => {
        setBooks(data.data || []);
        setPagination(data);
        setCurrentPage(data.current_page);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error cargando libros:", err);
        setBooks([]);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchBooks(currentPage);
  }, [currentPage]);

  const handleDelete = (book) => {
    setBookToDelete(book);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    try {
      const res = await fetch(`${API}/books/${bookToDelete.id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });

      if (res.status === 401) {
        navigate("/login");
        return;
      }

      if (res.ok) {
        fetchBooks();
        showNotification("Libro eliminado con éxito", "success");
      }
    } catch (err) {
      console.error("Error al eliminar libro:", err);
    } finally {
      setShowDeleteModal(false);
      setBookToDelete(null);
    }
  };

  const handleSearch = async () => {
    if (!searchId.trim()) return;

    try {
      const res = await fetch(`${API}/books/${searchId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });

      if (res.ok) {
        const data = await res.json();
        setSearchResult(data);
      } else {
        setSearchResult(null);
        showNotification("Libro no encontrado", "warning");
      }
    } catch (err) {
      console.error("Error al buscar libro:", err);
    }
  };

  const handleClearSearch = () => {
    setSearchId("");
    setSearchResult(null);
  };

  const fetchUnits = (bookId) => {
    fetch(`${API}/books/${bookId}/units`, {
      headers: { Authorization: `Bearer ${token}` }
    })
    .then(res => res.json())
    .then(data => setUnits(Array.isArray(data) ? data : []))
    .catch(err => console.error("Error cargando unidades:", err));
  };

  const handleAddUnit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API}/books/${selectedBook.id}/units`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(newUnit)
      });
      if (res.ok) {
        fetchUnits(selectedBook.id);
        setNewUnit({ 
            sku: "", 
            condition: "nuevo", 
            status: "disponible",
            aisle: "",
            shelf: "",
            position: ""
        });
        fetchBooks(); // Actualizar stock del libro
        showNotification("Ejemplar añadido con éxito", "success");
      } else {
          const data = await res.json();
          showNotification(data.message || "Error al agregar unidad", "danger");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteUnit = async (unitId) => {
    if (!window.confirm("¿Seguro que deseas eliminar esta unidad?")) return;
    try {
      const res = await fetch(`${API}/units/${unitId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        fetchUnits(selectedBook.id);
        fetchBooks();
        showNotification("Ejemplar eliminado", "success");
      }
    } catch (err) {
        console.error(err);
    }
  };

  const handleShowQR = async (bookId) => {
    try {
      const res = await fetch(`${API}/books/${bookId}/qr`, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "image/svg+xml",
        },
      });

      if (!res.ok) throw new Error("Error al obtener QR");

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      setQrUrl(url);
      setShowQR(true);
    } catch (err) {
      console.error(err);
      showNotification("No se pudo generar el código QR", "danger");
    }
  };

  const printQR = () => {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>Imprimir Etiqueta QR</title>
          <style>
            body { display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; font-family: sans-serif; }
            img { width: 250px; height: 250px; }
            h2 { margin-top: 20px; color: #10274C; }
          </style>
        </head>
        <body onload="window.print();window.close()">
          <img src="${qrUrl}" />
          <h2>Libro ID: ${selectedBook?.id}</h2>
          <p>${selectedBook?.title}</p>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const handleImport = async (e) => {
    e.preventDefault();
    if (!importFile) return;

    setImporting(true);
    const formData = new FormData();
    formData.append("file", importFile);

    try {
      const res = await fetch(`${API}/admin/books/import`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`
        },
        body: formData
      });

      const data = await res.json();
      if (res.ok) {
        showNotification(data.message, "success");
        setShowImport(false);
        setImportFile(null);
        fetchBooks();
      } else {
        showNotification(data.message || "Error al importar", "danger");
      }
    } catch (err) {
      console.error(err);
      showNotification("Error de conexión al servidor", "danger");
    } finally {
      setImporting(false);
    }
  };

  const downloadTemplate = () => {
    const headers = "titulo,isbn,año,editorial,stock,autor,categoria\n";
    const example = "El Quijote,9781234567890,1605,Juan de la Cuesta,5,Miguel de Cervantes,Novela\n";
    const blob = new Blob([headers + example], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = "plantilla_importacion_libros.csv";
    a.click();
  };

  const currentBooks = searchResult
    ? [searchResult]
    : (Array.isArray(books) ? books : []);

  return (
    <div
      style={{
            backgroundColor: "var(--bg-color)",
            minHeight: "100vh",
            padding: "2rem",
            transition: 'all 0.3s ease'
          }}
        >
      <h2
        style={{
          color: "var(--text-primary)",
          fontWeight: "700",
          marginBottom: "2rem",
        }}
      >
        Gestión de Inventario 📚
      </h2>

      <div className="d-flex justify-content-between align-items-end mb-4 flex-wrap">
        <div className="d-flex gap-2 align-items-center mb-2 mb-md-0">
          <input
            type="number"
            placeholder="Buscar por ID"
            className="form-control"
            style={{ maxWidth: "220px", borderColor: "#cdd7e1" }}
            value={searchId}
            onChange={(e) => setSearchId(e.target.value)}
          />
          <button
            className="btn"
            type="button"
            style={{
              backgroundColor: "#1F3A63",
              color: "#fff",
              fontWeight: "500",
            }}
            onClick={handleSearch}
          >
            Buscar
          </button>
          <button
            className="btn btn-outline-secondary"
            type="button"
            onClick={handleClearSearch}
            title="Limpiar búsqueda"
          >
            Limpiar
          </button>
        </div>

        <div className="d-flex gap-2">
            {!showForm && (
            <>
                <button
                    className="btn btn-outline-primary d-flex align-items-center gap-2"
                    onClick={() => setShowImport(true)}
                >
                    <Upload size={18} /> Importar
                </button>
                <button
                    className="btn d-flex align-items-center gap-2"
                    style={{ 
                        backgroundColor: "#1F3A63", 
                        color: "#fff",
                        fontWeight: "500" 
                    }}
                    onClick={() => {
                        setBookToEdit(null);
                        setShowForm(true);
                    }}
                >
                    Nuevo libro
                </button>
            </>
            )}
        </div>
      </div>

      <div className="table-responsive bg-white rounded shadow-sm">
        <table
          className="table table-bordered table-hover table-striped"
          style={{
            borderRadius: "8px",
            overflow: "hidden",
          }}
        >
          <thead style={{ backgroundColor: "var(--table-header-bg)", color: "var(--table-header-text)" }}>
            <tr className="text-center">
              <th>ID</th>
              <th>Título</th>
              <th>Año</th>
              <th>Editorial</th>
              <th>Stock</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              [1, 2, 3, 4, 5].map((i) => (
                <tr key={i}>
                  <td><Skeleton height="20px" /></td>
                  <td><Skeleton height="20px" /></td>
                  <td><Skeleton height="20px" /></td>
                  <td><Skeleton height="20px" /></td>
                  <td><Skeleton height="20px" /></td>
                  <td><Skeleton height="30px" /></td>
                </tr>
              ))
            ) : (
              currentBooks.map((book) => (
                <tr key={book.id} className="text-center align-middle">
                  <td>{book.id}</td>
                  <td>{book.title}</td>
                  <td>{book.year}</td>
                  <td>{book.publisher}</td>
                  <td>{book.stock}</td>
                  <td>
                    <div className="d-flex justify-content-center gap-2 flex-wrap">
                      <button
                        className="btn btn-sm btn-outline-primary d-flex align-items-center gap-1"
                        onClick={() => {
                          setSelectedBook(book);
                          handleShowQR(book.id);
                        }}
                        title="Ver Código QR"
                      >
                        <QrCode size={16} /> QR
                      </button>
                      <button
                        className="btn btn-sm"
                        style={{
                          backgroundColor: "#1DB5BE",
                          color: "#000",
                          fontWeight: "500",
                        }}
                        onClick={() => {
                          setSelectedBook(book);
                          fetchUnits(book.id);
                          setShowUnits(true);
                        }}
                      >
                        Ejemplares
                      </button>
                      <button
                        className="btn btn-sm btn-primary d-flex align-items-center gap-1"
                        onClick={() => {
                          setBookToEdit(book);
                          setShowForm(true);
                        }}
                      >
                        <Edit size={14} /> Editar
                      </button>
                      <button
                        className="btn btn-sm btn-danger d-flex align-items-center gap-1"
                        onClick={() => handleDelete(book)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {!searchResult && (
        <PaginationComponent 
          data={pagination} 
          onPageChange={(page) => setCurrentPage(page)} 
        />
      )}

      {showDetail && selectedBook && (
        <Modal
          show
          onHide={() => {
            setShowDetail(false);
            setSelectedBook(null);
          }}
          centered
          size="lg"
          backdrop="static"
        >
          <Modal.Header
            closeButton
            closeVariant="white"
            style={{
              backgroundColor: "#1F3A63",
              color: "white",
              borderBottom: "none",
            }}
          >
            <Modal.Title style={{ fontWeight: "500" }}>
              Detalle del Libro
            </Modal.Title>
          </Modal.Header>

          <Modal.Body className="px-4 py-3">
            <div className="row">
              <div className="col-md-4 text-center mb-3">
                <img
                  src={selectedBook.cover_image_url || "/books/default.webp"}
                  alt={selectedBook.title}
                  style={{
                    width: "100%",
                    maxHeight: "300px",
                    objectFit: "cover",
                    borderRadius: "8px",
                    border: "1px solid #ccc",
                  }}
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = "/books/default.webp";
                  }}
                />
              </div>

              <div className="col-md-8">
                <h5 style={{ color: "#10274C", fontWeight: "600" }}>
                  {selectedBook.title}
                </h5>

                <div className="row mt-3">
                  <div className="col-sm-6">
                    <p>
                      <strong>ID:</strong> {selectedBook.id}
                    </p>
                    <p>
                      <strong>Año:</strong> {selectedBook.year}
                    </p>
                    <p>
                      <strong>Editorial:</strong> {selectedBook.publisher}
                    </p>
                  </div>
                  <div className="col-sm-6">
                    <p>
                      <strong>ISBN:</strong> {selectedBook.isbn}
                    </p>
                    <p>
                      <strong>Páginas:</strong> {selectedBook.pages}
                    </p>
                    <p>
                      <strong>Stock:</strong> {selectedBook.stock}
                    </p>
                  </div>
                </div>

                <div className="mt-3">
                  <p>
                    <strong>Sinopsis:</strong>
                  </p>
                  <p className="text-secondary">{selectedBook.synopsis}</p>
                </div>
              </div>
            </div>
          </Modal.Body>
        </Modal>
      )}

      {/* Modal para Formulario de Libro (Flotante) */}
      <Modal
        show={showForm}
        onHide={() => {
            setBookToEdit(null);
            setShowForm(false);
        }}
        centered
        size="lg"
        className="dark-modal"
      >
        <Modal.Header closeButton style={{ backgroundColor: 'var(--card-bg)', color: 'var(--text-primary)', borderBottom: '1px solid var(--border-color)' }}>
            <Modal.Title className="fw-bold">
                {bookToEdit ? "Editar Detalles del Libro" : "Añadir Nuevo Libro"}
            </Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ backgroundColor: 'var(--card-bg)', color: 'var(--text-primary)' }}>
            <BookForm
                bookToEdit={bookToEdit}
                onSuccess={() => {
                    fetchBooks();
                    setShowForm(false);
                    setBookToEdit(null);
                    showNotification(bookToEdit ? "Libro actualizado con éxito" : "Libro creado con éxito", "success");
                }}
                onCancel={() => {
                    setShowForm(false);
                    setBookToEdit(null);
                }}
            />
        </Modal.Body>
      </Modal>

      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Confirmar Eliminación</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          ¿Estás segura/o que deseas eliminar el libro "
          <strong>{bookToDelete?.title}</strong>"?
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
            Cancelar
          </Button>
          <Button variant="danger" onClick={confirmDelete}>
            Eliminar
          </Button>
        </Modal.Footer>
      </Modal>

      {showUnits && selectedBook && (
        <Modal
          show
          onHide={() => {
            setShowUnits(false);
            setUnits([]);
          }}
          centered
          size="lg"
        >
          <Modal.Header closeButton className="bg-light">
            <Modal.Title>Ejemplares de: {selectedBook.title}</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <form onSubmit={handleAddUnit} className="row g-2 mb-4 p-3 border rounded bg-light">
              <div className="col-md-4">
                <input 
                    type="text" 
                    placeholder="SKU / Código" 
                    className="form-control" 
                    required 
                    value={newUnit.sku}
                    onChange={e => setNewUnit({...newUnit, sku: e.target.value})}
                />
              </div>
              <div className="col-md-3">
                <select 
                    className="form-select"
                    value={newUnit.condition}
                    onChange={e => setNewUnit({...newUnit, condition: e.target.value})}
                >
                    <option value="nuevo">Nuevo</option>
                    <option value="bueno">Bueno</option>
                    <option value="regular">Regular</option>
                    <option value="malo">Malo</option>
                </select>
              </div>
              <div className="col-md-3">
                <select 
                    className="form-select"
                    value={newUnit.status}
                    onChange={e => setNewUnit({...newUnit, status: e.target.value})}
                >
                    <option value="disponible">Disponible</option>
                    <option value="mantenimiento">Mantenimiento</option>
                    <option value="perdido">Perdido</option>
                </select>
              </div>
              
              <div className="col-md-4">
                <input 
                    type="text" 
                    placeholder="Pasillo" 
                    className="form-control" 
                    value={newUnit.aisle}
                    onChange={e => setNewUnit({...newUnit, aisle: e.target.value})}
                />
              </div>
              <div className="col-md-3">
                <input 
                    type="text" 
                    placeholder="Estante" 
                    className="form-control" 
                    value={newUnit.shelf}
                    onChange={e => setNewUnit({...newUnit, shelf: e.target.value})}
                />
              </div>
              <div className="col-md-3">
                <input 
                    type="text" 
                    placeholder="Posición" 
                    className="form-control" 
                    value={newUnit.position}
                    onChange={e => setNewUnit({...newUnit, position: e.target.value})}
                />
              </div>

              <div className="col-md-2">
                <Button type="submit" variant="primary" className="w-100">Añadir</Button>
              </div>
            </form>

            <div className="table-responsive">
              <table className="table table-sm align-middle">
                <thead>
                  <tr>
                    <th>SKU</th>
                    <th>Estado</th>
                    <th>Condición</th>
                    <th>Ubicación</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {units.map(unit => (
                    <tr key={unit.id}>
                      <td>{unit.sku}</td>
                      <td>
                        <Badge bg={
                            unit.status === 'disponible' ? 'success' : 
                            unit.status === 'prestado' ? 'info' : 'warning'
                        }>
                            {unit.status}
                        </Badge>
                      </td>
                      <td>{unit.condition}</td>
                      <td>
                        <small>
                            {unit.aisle ? `Pasillo: ${unit.aisle}` : ''}
                            {unit.shelf ? `, Estante: ${unit.shelf}` : ''}
                            {unit.position ? `, Pos: ${unit.position}` : ''}
                            {!unit.aisle && !unit.shelf && !unit.position ? 'No definida' : ''}
                        </small>
                      </td>
                      <td>
                        <Button 
                            variant="link" 
                            className="text-danger p-0" 
                            onClick={() => handleDeleteUnit(unit.id)}
                            disabled={unit.status === 'prestado'}
                        >
                            Eliminar
                        </Button>
                      </td>
                    </tr>
                  ))}
                  {units.length === 0 && <tr><td colSpan="4" className="text-center text-muted">No hay ejemplares registrados.</td></tr>}
                </tbody>
              </table>
            </div>
          </Modal.Body>
        </Modal>
      )}

      {/* Modal para Código QR */}
      <Modal 
        show={showQR} 
        onHide={() => {
            if (qrUrl) URL.revokeObjectURL(qrUrl);
            setShowQR(false);
        }} 
        centered
      >
        <Modal.Header closeButton style={{ backgroundColor: 'var(--card-bg)', color: 'var(--text-primary)', borderBottom: '1px solid var(--border-color)' }}>
            <Modal.Title className="fw-bold d-flex align-items-center gap-2">
                <QrCode size={24} /> Identificador del Libro
            </Modal.Title>
        </Modal.Header>
        <Modal.Body className="text-center p-5" style={{ backgroundColor: 'var(--card-bg)', color: 'var(--text-primary)' }}>
            <div className="bg-white p-3 d-inline-block rounded shadow-sm mb-4">
                {qrUrl && <img src={qrUrl} alt="QR Code" style={{ width: '250px', height: '250px' }} />}
            </div>
            <h4 className="fw-bold mb-1">{selectedBook?.title}</h4>
            <p className="text-muted mb-4">Escanea para ver detalles o gestionar inventario</p>
            <div className="d-flex gap-2 justify-content-center">
                <Button variant="primary" className="d-flex align-items-center gap-2 px-4 py-2" onClick={printQR}>
                    <Printer size={18} /> Imprimir Etiqueta
                </Button>
                <Button variant="outline-secondary" onClick={() => setShowQR(false)}>
                    Cerrar
                </Button>
            </div>
        </Modal.Body>
      </Modal>

      {/* Modal para Importación Masiva */}
      <Modal show={showImport} onHide={() => !importing && setShowImport(false)} centered>
        <Modal.Header closeButton style={{ backgroundColor: 'var(--card-bg)', color: 'var(--text-primary)', borderBottom: '1px solid var(--border-color)' }}>
            <Modal.Title className="fw-bold d-flex align-items-center gap-2">
                <FileSpreadsheet size={24} /> Importación Masiva
            </Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ backgroundColor: 'var(--card-bg)', color: 'var(--text-primary)' }}>
            <p className="text-muted small mb-4">
                Sube un archivo CSV con las columnas: <br />
                <code>titulo, isbn, año, editorial, stock, autor, categoria</code>
            </p>
            
            <div 
                className={`p-5 mb-4 border border-dashed rounded text-center ${importFile ? 'bg-primary bg-opacity-10 border-primary' : 'bg-light bg-opacity-10 border-secondary'}`}
                style={{ cursor: 'pointer', borderStyle: 'dashed', borderWidth: '2px' }}
                onClick={() => document.getElementById('fileInput').click()}
            >
                <Upload size={48} className={`mb-2 ${importFile ? 'text-primary' : 'text-muted'}`} />
                {importFile ? (
                    <div>
                        <div className="fw-bold">{importFile.name}</div>
                        <small className="text-muted">{(importFile.size / 1024).toFixed(2)} KB</small>
                    </div>
                ) : (
                    <div>Haz clic o arrastra un archivo CSV aquí</div>
                )}
                <input 
                    id="fileInput"
                    type="file" 
                    accept=".csv" 
                    className="d-none"
                    onChange={(e) => setImportFile(e.target.files[0])}
                />
            </div>

            {importing && <ProgressBar animated now={100} label="Procesando..." className="mb-4" />}

            <div className="d-flex justify-content-between align-items-center">
                <Button variant="link" className="text-primary p-0" onClick={downloadTemplate}>
                    Descargar Plantilla CSV
                </Button>
                <div className="d-flex gap-2">
                    <Button variant="secondary" onClick={() => setShowImport(false)} disabled={importing}>
                        Cancelar
                    </Button>
                    <Button variant="primary" onClick={handleImport} disabled={!importFile || importing}>
                        Comenzar Importación
                    </Button>
                </div>
            </div>
        </Modal.Body>
      </Modal>

      <style>
        {`
          .table-hover tbody tr:hover {
            background-color: #f0f5ff;
          }
          .table-bordered th, .table-bordered td {
            border-color: #cdd7e1 !important;
          }
        `}
      </style>
    </div>
  );
};

export default Books;
