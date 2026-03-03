import { Container, Row, Col, Card, Button } from "react-bootstrap";
import { Download, FileText, Package, CreditCard } from "lucide-react";
import { useNotification } from "../../context/NotificationContext";

const Reports = () => {
    const { showNotification } = useNotification();
    const API_URL = import.meta.env.VITE_API_URL;
    const token = localStorage.getItem("token");

    const downloadReport = async (endpoint, format, filenameBase) => {
        const fullEndpoint = format === 'pdf' ? `${endpoint}?format=pdf` : endpoint;
        const extension = format === 'pdf' ? '.pdf' : '.xls';
        const filename = filenameBase + extension;

        showNotification(`Generando reporte ${format.toUpperCase()}...`, "info");
        try {
            const response = await fetch(`${API_URL}/admin/reports/${fullEndpoint}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
            
            if (!response.ok) throw new Error("Error al generar el reporte");

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
            showNotification(`Reporte ${format.toUpperCase()} descargado con éxito`, "success");
        } catch (error) {
            console.error("Error downloading report:", error);
            showNotification("Error al descargar el reporte", "danger");
        }
    };

    const reportCards = [
        {
            title: "Historial de Préstamos",
            description: "Detalle completo de todos los préstamos, incluyendo estados, fechas y multas aplicadas.",
            icon: <FileText size={40} className="text-primary mb-3" />,
            endpoint: "loans",
            filename: "reporte_prestamos"
        },
        {
            title: "Estado de Inventario",
            description: "Listado de todas las unidades físicas, su ubicación (pasillo/estante) y estado actual.",
            icon: <Package size={40} className="text-success mb-3" />,
            endpoint: "inventory",
            filename: "reporte_inventario"
        },
        {
            title: "Reporte de Multas",
            description: "Resumen de usuarios con multas pendientes y cerradas, con montos detallados.",
            icon: <CreditCard size={40} className="text-warning mb-3" />,
            endpoint: "fines",
            filename: "reporte_multas"
        }
    ];

    return (
        <Container fluid className="p-4">
            <h2 className="fw-bold mb-4">Centro de Reportes 📊</h2>
            <p className="text-muted mb-5">
                Genera y descarga reportes detallados en formato Excel profesional para análisis externo.
            </p>

            <Row>
                {reportCards.map((report, index) => (
                    <Col md={4} key={index} className="mb-4">
                        <Card className="h-100 shadow-sm border-0 text-center p-3" style={{ borderRadius: '15px' }}>
                            <Card.Body className="d-flex flex-column align-items-center">
                                {report.icon}
                                <Card.Title className="fw-bold">{report.title}</Card.Title>
                                <Card.Text className="text-muted small px-3">
                                    {report.description}
                                </Card.Text>
                                <div className="mt-auto d-flex flex-column gap-2 w-100">
                                    <Button 
                                        variant="outline-info" 
                                        className="d-flex align-items-center justify-content-center gap-2"
                                        onClick={() => downloadReport(report.endpoint, 'xls', report.filename)}
                                    >
                                        <Download size={18} /> Excel Profesional
                                    </Button>
                                    <Button 
                                        variant="outline-danger" 
                                        className="d-flex align-items-center justify-content-center gap-2"
                                        onClick={() => downloadReport(report.endpoint, 'pdf', report.filename)}
                                    >
                                        <FileText size={18} /> Exportar a PDF
                                    </Button>
                                </div>
                            </Card.Body>
                        </Card>
                    </Col>
                ))}
            </Row>

            <div className="mt-5 p-4 bg-light rounded shadow-sm border">
                <h5><i className="bi bi-info-circle me-2"></i> Información sobre los reportes</h5>
                <ul className="text-muted small mb-0">
                    <li>Los reportes se generan en tiempo real con los datos actuales del sistema.</li>
                    <li>El formato Excel (.xls) incluye formato visual para una mejor lectura.</li>
                    <li>Asegúrate de tener permisos de administrador para realizar estas descargas.</li>
                </ul>
            </div>
        </Container>
    );
};

export default Reports;
