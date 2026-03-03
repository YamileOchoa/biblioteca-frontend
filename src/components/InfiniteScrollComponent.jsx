import { useEffect, useRef } from 'react';
import { Button, Spinner } from 'react-bootstrap';

const InfiniteScrollComponent = ({ 
  children, 
  loadMore, 
  hasMore, 
  loading, 
  isButtonMode = false 
}) => {
  const loaderRef = useRef(null);

  useEffect(() => {
    if (isButtonMode || !hasMore || loading) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          loadMore();
        }
      },
      { threshold: 0.1 }
    );

    if (loaderRef.current) {
      observer.observe(loaderRef.current);
    }

    return () => {
      if (loaderRef.current) {
        observer.unobserve(loaderRef.current);
      }
    };
  }, [loadMore, hasMore, loading, isButtonMode]);

  return (
    <>
      {children}
      
      <div className="d-flex justify-content-center mt-4 mb-4" ref={loaderRef}>
        {loading && (
          <Spinner animation="border" variant="primary" role="status">
            <span className="visually-hidden">Cargando...</span>
          </Spinner>
        )}
        
        {!loading && hasMore && isButtonMode && (
          <Button variant="outline-primary" onClick={loadMore}>
            Cargar más registros
          </Button>
        )}
        
        {!hasMore && !loading && (
          <p className="text-muted small">No hay más registros para mostrar.</p>
        )}
      </div>
    </>
  );
};

export default InfiniteScrollComponent;
