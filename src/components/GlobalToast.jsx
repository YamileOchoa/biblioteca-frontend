import React from 'react';
import { Toast, ToastContainer } from 'react-bootstrap';
import { useNotification } from '../context/NotificationContext';
import { CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react';

const GlobalToast = () => {
    const { notification, hideNotification } = useNotification();

    const getIcon = (type) => {
        switch (type) {
            case 'success': return <CheckCircle size={20} className="text-success me-2" />;
            case 'danger': return <AlertCircle size={20} className="text-danger me-2" />;
            case 'warning': return <AlertTriangle size={20} className="text-warning me-2" />;
            default: return <Info size={20} className="text-info me-2" />;
        }
    };

    return (
        <ToastContainer position="top-end" className="p-3" style={{ zIndex: 9999 }}>
            <Toast 
                show={notification.show} 
                onClose={hideNotification} 
                delay={4000} 
                autohide
                style={{
                    borderRadius: '12px',
                    border: 'none',
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
                    background: '#ffffff',
                    borderLeft: `5px solid ${notification.type === 'success' ? '#10b981' : notification.type === 'danger' ? '#ef4444' : notification.type === 'warning' ? '#f59e0b' : '#3b82f6'}`
                }}
            >
                <Toast.Header closeButton className="border-0 bg-transparent">
                    {getIcon(notification.type)}
                    <strong className="me-auto text-dark">
                        {notification.type === 'success' ? 'Éxito' : 
                         notification.type === 'danger' ? 'Error' : 
                         notification.type === 'warning' ? 'Advertencia' : 'Notificación'}
                    </strong>
                </Toast.Header>
                <Toast.Body className="pt-0 pb-3 px-3">
                    <span className="text-muted small fw-medium">
                        {notification.message}
                    </span>
                </Toast.Body>
            </Toast>
        </ToastContainer>
    );
};

export default GlobalToast;
