import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BarChart,
  Bar,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from "recharts";
import { Download, Users, BookOpen, Activity, Star, Clock } from "lucide-react";
import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import { Card, Table, Badge } from "react-bootstrap";
import Skeleton from "../../components/Skeleton";
import InfiniteScrollComponent from "../../components/InfiniteScrollComponent";
import "../../components/Skeleton.css";

const API = import.meta.env.VITE_API_URL;

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activityLogs, setActivityLogs] = useState([]);
  const [activityLoading, setActivityLoading] = useState(false);
  const [activityPage, setActivityPage] = useState(1);
  const [activityHasMore, setActivityHasMore] = useState(true);
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    fetch(`${API}/admin/stats`, {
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
        setStats(data);
        setActivityLogs(data.recentActivity || []);
        // Si ya vienen los primeros, asumimos que puede haber más si hay 10
        if (data.recentActivity?.length < 10) setActivityHasMore(false);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error cargando estadísticas:", err);
        setLoading(false);
      });
  }, [token, navigate]);

  const loadMoreActivity = () => {
    if (activityLoading || !activityHasMore) return;

    setActivityLoading(true);
    const nextPage = activityPage + 1;

    fetch(`${API}/activity-logs?page=${nextPage}`, {
        headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
        },
    })
    .then(res => res.json())
    .then(data => {
        setActivityLogs(prev => [...prev, ...data.data]);
        setActivityPage(data.current_page);
        setActivityHasMore(data.current_page < data.last_page);
        setActivityLoading(false);
    })
    .catch(err => {
        console.error("Error al cargar más actividad:", err);
        setActivityLoading(false);
    });
  };

  if (loading || !stats) return (
    <div style={{ backgroundColor: "var(--bg-color)", minHeight: "100vh", padding: "2rem" }}>
      <Skeleton width="300px" height="40px" className="mb-4" />
      <div className="container-fluid py-4">
        <div className="row g-4 mb-4">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="col-6 col-md-3">
              <Skeleton height="120px" borderRadius="12px" />
            </div>
          ))}
        </div>
        <div className="row g-4 mb-4">
          <div className="col-lg-8">
            <Skeleton height="350px" borderRadius="12px" />
          </div>
          <div className="col-lg-4">
            <Skeleton height="350px" borderRadius="12px" />
          </div>
        </div>
        <div className="row g-4">
          <div className="col-lg-8">
            <Skeleton height="400px" borderRadius="12px" />
          </div>
          <div className="col-lg-4">
            <Skeleton height="400px" borderRadius="12px" />
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div style={{ backgroundColor: "var(--bg-color)", minHeight: "100vh", padding: "2rem", transition: 'all 0.3s ease' }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 style={{ color: "var(--text-primary)", fontWeight: "700", margin: 0 }}>
          Dashboard Administrativo 🚀
        </h2>
        <Badge bg="primary" className="p-2">
          <Clock size={14} className="me-1" /> Última actualización: {new Date().toLocaleTimeString()}
        </Badge>
      </div>

      <div className="container-fluid py-4">
        <div className="row g-4 mb-4">
          {stats.cards.map(({ label, value }, i) => (
            <div key={i} className="col-6 col-md-3">
              <div style={cardStyle(i)}>
                <h6 className="mb-1">{label}</h6>
                <p className="fs-3 fw-bold m-0">{value}</p>
              </div>
            </div>
          ))}
          <div className="col-6 col-md-3">
            <div style={cardStyle(4)}>
              <h6 className="mb-1">Multas Pendientes</h6>
              <p className="fs-3 fw-bold m-0">${stats.finesStats.total_pending}</p>
            </div>
          </div>
          <div className="col-6 col-md-3">
            <div style={cardStyle(5)}>
              <h6 className="mb-1">Multas Cobradas</h6>
              <p className="fs-3 fw-bold m-0">${stats.finesStats.total_collected}</p>
            </div>
          </div>
        </div>

        <div className="row g-4 mb-4">
          <div className="col-lg-8">
            <Card className="shadow-sm border-0 h-100 dark-card" style={{ borderRadius: '15px' }}>
              <Card.Body>
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <h5 className="fw-bold m-0" style={{ color: "var(--text-primary)" }}>Tendencia de Préstamos</h5>
                    <Badge bg="light" text="dark">Últimos 6 meses</Badge>
                </div>
                <div style={{ width: '100%', height: 300 }}>
                  <ResponsiveContainer>
                    <AreaChart data={stats.monthlyTrends}>
                      <defs>
                        <linearGradient id="colorLoans" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="name" stroke="var(--text-secondary)" />
                      <YAxis stroke="var(--text-secondary)" />
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                      <Tooltip contentStyle={{ backgroundColor: 'var(--card-bg)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }} />
                      <Legend />
                      <Area type="monotone" dataKey="loans" stroke="#3b82f6" fillOpacity={1} fill="url(#colorLoans)" name="Préstamos Emitidos" />
                      <Area type="monotone" dataKey="returns" stroke="#10b981" fillOpacity={0.3} fill="#10b981" name="Devoluciones" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </Card.Body>
            </Card>
          </div>
          <div className="col-lg-4">
            <Card className="shadow-sm border-0 h-100 dark-card" style={{ borderRadius: '15px' }}>
              <Card.Body>
                <h5 className="mb-4 fw-bold" style={{ color: "var(--text-primary)" }}>Libros por Categoría</h5>
                <div style={{ width: '100%', height: 300 }}>
                  <ResponsiveContainer>
                    <PieChart>
                      <Pie
                        data={stats.categoryDistribution}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {stats.categoryDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899"][index % 6]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ backgroundColor: 'var(--card-bg)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }} />
                      <Legend verticalAlign="bottom" height={36}/>
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </Card.Body>
            </Card>
          </div>
        </div>

        <div className="row g-4 mb-4">
            <div className="col-lg-6">
                <Card className="shadow-sm border-0 dark-card" style={{ borderRadius: '15px' }}>
                    <Card.Body>
                        <h5 className="fw-bold mb-4" style={{ color: "var(--text-primary)" }}>
                            <Star className="me-2 text-warning" size={20} /> Libros más Solicitados
                        </h5>
                        <div className="d-flex flex-column gap-3">
                            {stats.popularBooks.map(book => (
                                <div key={book.id} className="d-flex align-items-center p-3 rounded bg-light bg-opacity-10 border border-secondary border-opacity-10">
                                    <img 
                                        src={book.cover_image_url || 'https://via.placeholder.com/50x70?text=No+Cover'} 
                                        alt={book.title}
                                        style={{ width: '50px', height: '70px', objectFit: 'cover', borderRadius: '4px', marginRight: '15px' }}
                                    />
                                    <div className="flex-grow-1">
                                        <div className="fw-bold" style={{ color: "var(--text-primary)" }}>{book.title}</div>
                                        <div className="text-muted small">ISBN: {book.isbn}</div>
                                    </div>
                                    <div className="text-center">
                                        <div className="fs-4 fw-bold text-primary">{book.loans_count}</div>
                                        <small className="text-muted">Préstamos</small>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </Card.Body>
                </Card>
            </div>
            <div className="col-lg-6">
                <Card className="shadow-sm border-0 dark-card" style={{ borderRadius: '15px' }}>
                    <Card.Body>
                        <h5 className="fw-bold mb-4" style={{ color: "var(--text-primary)" }}>
                            <Users className="me-2 text-info" size={20} /> Usuarios Destacados
                        </h5>
                        <div style={{ width: '100%', height: 350 }}>
                            <ResponsiveContainer>
                                <BarChart data={stats.topUsers} layout="vertical">
                                    <XAxis type="number" hide />
                                    <YAxis type="category" dataKey="name" width={100} stroke="var(--text-secondary)" />
                                    <Tooltip contentStyle={{ backgroundColor: 'var(--card-bg)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }} />
                                    <Bar dataKey="loans_count" fill="#3b82f6" radius={[0, 5, 5, 0]} name="Préstamos realizados" />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </Card.Body>
                </Card>
            </div>
        </div>

        <div className="row g-4">
            <div className="col-lg-8">
                <Card className="shadow-sm border-0 dark-card" style={{ borderRadius: '15px' }}>
                    <Card.Body>
                        <h5 className="fw-bold mb-4" style={{ color: "var(--text-primary)" }}>
                            <Activity className="me-2 text-danger" size={20} /> Actividad Reciente del Sistema
                        </h5>
                        <div className="timeline" style={{ maxHeight: '600px', overflowY: 'auto', paddingRight: '10px' }}>
                            <InfiniteScrollComponent
                                loadMore={loadMoreActivity}
                                hasMore={activityHasMore}
                                loading={activityLoading}
                                isButtonMode={true}
                            >
                                {activityLogs.map((log, idx) => (
                                    <div key={log.id} className="d-flex mb-4 position-relative timeline-item">
                                        <div className="me-3 text-center" style={{ width: '50px' }}>
                                            <div className="bg-primary bg-opacity-10 text-primary rounded-circle p-2 mx-auto" style={{ width: '40px', height: '40px' }}>
                                                <Activity size={20} />
                                            </div>
                                            {idx !== activityLogs.length - 1 && (
                                                <div className="bg-secondary bg-opacity-20 mx-auto mt-2" style={{ width: '2px', height: 'calc(100% - 20px)' }}></div>
                                            )}
                                        </div>
                                        <div className="flex-grow-1 pb-3">
                                            <div className="d-flex justify-content-between align-items-center mb-1">
                                                <span className="fw-bold" style={{ color: "var(--text-primary)" }}>{log.user?.name}</span>
                                                <small className="text-muted">{new Date(log.created_at).toLocaleString()}</small>
                                            </div>
                                            <div>
                                                <Badge bg={
                                                    log.action === 'Creado' ? 'success' :
                                                    log.action === 'Actualizado' ? 'info' :
                                                    log.action === 'Eliminado' ? 'danger' : 'secondary'
                                                } className="me-2">
                                                    {log.action}
                                                </Badge>
                                                <span className="text-muted small">{log.details}</span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </InfiniteScrollComponent>
                        </div>
                    </Card.Body>
                </Card>
            </div>
            
            <div className="col-lg-4">
                <Card className="shadow-sm border-0 mb-4 dark-card" style={{ borderRadius: '15px' }}>
                    <Card.Body>
                         <h5 className="fw-bold mb-4" style={{ color: "var(--text-primary)" }}>
                            <Star className="me-2 text-warning" size={20} /> Últimas reseñas
                        </h5>
                        {stats.recentReviews.map(review => (
                            <div key={review.id} className="mb-3 p-3 rounded bg-light bg-opacity-10">
                                <div className="d-flex justify-content-between mb-1">
                                    <span className="small fw-bold" style={{ color: "var(--text-primary)" }}>{review.user?.name}</span>
                                    <span className="text-warning small text-nowrap">{"⭐".repeat(review.rating)}</span>
                                </div>
                                <p className="mb-1 text-muted small italic">"{review.comment}"</p>
                                <div className="text-primary small fw-bold mt-1">
                                    <BookOpen size={12} className="me-1" /> {review.book?.title}
                                </div>
                            </div>
                        ))}
                    </Card.Body>
                </Card>

                <Card className="shadow-sm border-0 mb-4 bg-danger bg-gradient text-white" style={{ borderRadius: '15px' }}>
                    <Card.Body>
                        <h5 className="fw-bold mb-3">Alertas del Sistema</h5>
                        <div className="d-flex flex-column gap-2">
                            <div className="d-flex justify-content-between align-items-center">
                                <span>Libros sin stock:</span>
                                <Badge bg="light" text="danger" className="fs-6">{stats.cards.find(c => c.label === 'Sin Stock')?.value || 0}</Badge>
                            </div>
                            <div className="d-flex justify-content-between align-items-center">
                                <span>Multas por cobrar:</span>
                                <Badge bg="light" text="danger" className="fs-6">${stats.finesStats.total_pending}</Badge>
                            </div>
                        </div>
                    </Card.Body>
                </Card>
            </div>
        </div>
      </div>
    </div>
  );
};

const cardStyle = (index) => {
  const colors = [
    ["#10274C", "#1F3A63"],
    ["#1F3A63", "#36598C"],
    ["#36598C", "#5482B4"],
    ["#36598C", "#5482B4"],
    ["#6A7BA2", "#9CB2D9"],
    ["#10274C", "#36598C"],
    ["#1F3A63", "#5482B4"],
  ];
  const [from, to] = colors[index % colors.length];
  return {
    background: `linear-gradient(135deg, ${from}, ${to})`,
    color: "#fff",
    borderRadius: "15px",
    padding: "1.5rem",
    boxShadow: "0 10px 20px rgba(0,0,0,0.1)",
    border: 'none',
    height: "100%",
  };
};

export default Dashboard;
