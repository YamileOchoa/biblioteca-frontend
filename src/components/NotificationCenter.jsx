import { useEffect, useState } from "react";
import { Dropdown, Badge, ListGroup } from "react-bootstrap";

const API = import.meta.env.VITE_API_URL;

const NotificationCenter = () => {
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const token = localStorage.getItem("token");

    const fetchNotifications = () => {
        if (!token) return;
        fetch(`${API}/notifications`, {
            headers: { Authorization: `Bearer ${token}` }
        })
        .then(res => res.json())
        .then(data => {
            const list = (data && data.data) ? data.data : (Array.isArray(data) ? data : []);
            setNotifications(list);
            setUnreadCount(list.filter(n => !n.is_read).length);
        })
        .catch(err => console.error("Error fetching notifications:", err));
    };

    useEffect(() => {
        fetchNotifications();
        // Polling cada 30 segundos
        const interval = setInterval(fetchNotifications, 30000);
        return () => clearInterval(interval);
    }, []);

    const markAsRead = (id) => {
        fetch(`${API}/notifications/${id}/read`, {
            method: "POST",
            headers: { Authorization: `Bearer ${token}` }
        })
        .then(() => {
            setNotifications(notifications.map(n => n.id === id ? { ...n, is_read: true } : n));
            setUnreadCount(prev => Math.max(0, prev - 1));
        })
        .catch(err => console.error("Error marking notification as read:", err));
    };

    return (
        <Dropdown align="end">
            <Dropdown.Toggle as="div" className="position-relative cursor-pointer px-2" style={{ cursor: "pointer" }}>
                <i className="bi bi-bell fs-4" style={{ color: "#10274C" }}></i>
                {unreadCount > 0 && (
                    <Badge 
                        pill 
                        bg="danger" 
                        className="position-absolute top-0 start-100 translate-middle"
                        style={{ fontSize: "0.6rem" }}
                    >
                        {unreadCount}
                    </Badge>
                )}
            </Dropdown.Toggle>

            <Dropdown.Menu className="shadow border-0 p-0" style={{ width: "300px", maxHeight: "400px", overflowY: "auto" }}>
                <div className="p-2 border-bottom fw-bold d-flex justify-content-between align-items-center">
                    <span>Notificaciones</span>
                    {unreadCount > 0 && <small className="text-primary" style={{ fontSize: "0.7rem" }}>{unreadCount} nuevas</small>}
                </div>
                
                {notifications.length === 0 ? (
                    <div className="p-3 text-center text-muted small">No tienes notificaciones.</div>
                ) : (
                    <ListGroup variant="flush">
                        {notifications.map(n => (
                            <ListGroup.Item 
                                key={n.id} 
                                className={`small border-bottom ${!n.is_read ? 'bg-light' : ''}`}
                                onClick={() => !n.is_read && markAsRead(n.id)}
                                style={{ cursor: "pointer" }}
                            >
                                <div className="d-flex justify-content-between">
                                    <strong className={n.type === 'multa' ? 'text-danger' : 'text-info'}>
                                        {n.title}
                                    </strong>
                                    {!n.is_read && <Badge bg="primary" pill style={{ width: "8px", height: "8px", padding: 0 }}> </Badge>}
                                </div>
                                <p className="mb-1 text-dark">{n.message}</p>
                                <small className="text-muted">
                                    {n.created_at ? new Date(n.created_at).toLocaleDateString() : 'Recién'}
                                </small>
                            </ListGroup.Item>
                        ))}
                    </ListGroup>
                )}
            </Dropdown.Menu>
        </Dropdown>
    );
};

export default NotificationCenter;
