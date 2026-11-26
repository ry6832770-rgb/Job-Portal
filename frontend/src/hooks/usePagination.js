import { useState, useCallback } from 'react';

export const usePagination = (initialPage = 1) => {
  const [page, setPage] = useState(initialPage);
  const [pagination, setPagination] = useState({
    total: 0,
    page: initialPage,
    limit: 9,
    pages: 1,
  });

  const resetPage = useCallback(() => setPage(1), []);

  return {
    page,
    setPage,
    pagination,
    setPagination,
    resetPage,
  };
};
