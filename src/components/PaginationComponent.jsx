import { Pagination } from 'react-bootstrap';

const PaginationComponent = ({ data, onPageChange }) => {
  if (!data || data.last_page <= 1) return null;

  const { current_page, last_page, links } = data;

  // Lógica para mostrar un rango limitado de páginas si hay muchas
  let items = [];
  for (let number = 1; number <= last_page; number++) {
    items.push(
      <Pagination.Item
        key={number}
        active={number === current_page}
        onClick={() => onPageChange(number)}
      >
        {number}
      </Pagination.Item>
    );
  }

  return (
    <div className="d-flex justify-content-center mt-4">
      <Pagination>
        <Pagination.First disabled={current_page === 1} onClick={() => onPageChange(1)} />
        <Pagination.Prev disabled={current_page === 1} onClick={() => onPageChange(current_page - 1)} />
        {items}
        <Pagination.Next disabled={current_page === last_page} onClick={() => onPageChange(current_page + 1)} />
        <Pagination.Last disabled={current_page === last_page} onClick={() => onPageChange(last_page)} />
      </Pagination>
    </div>
  );
};

export default PaginationComponent;
