import { useLocation } from 'react-router-dom';
import { fetchBooks } from '../api/books.api';
import { QUERYSTRING } from '../constants/querystring';
import { LIMIT } from '../constants/pagination';
import { useInfiniteQuery } from '@tanstack/react-query';
import { queryKeys } from '@/api/queryKeys';

export const useBooksInfinite = () => {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  // 보기 방식(view)처럼 조회와 무관한 쿼리스트링은 키에 넣지 않는다
  const filters = {
    category_id: params.get(QUERYSTRING.CATEGORY_ID)
      ? Number(params.get(QUERYSTRING.CATEGORY_ID))
      : undefined,
    news: params.get(QUERYSTRING.NEWS) ? true : undefined,
    limit: LIMIT,
  };

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetching,
    isFetchNextPageError,
  } = useInfiniteQuery({
    queryKey: queryKeys.bookInfinite(filters),
    queryFn: ({ pageParam }) =>
      fetchBooks({ ...filters, currentPage: pageParam }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const isLastPage =
        Math.ceil(lastPage.pagination.totalCount / LIMIT) <=
        lastPage.pagination.currentPage;

      return isLastPage ? undefined : lastPage.pagination.currentPage + 1;
    },
  });

  const books = data ? data.pages.flatMap((page) => page.books) : [];
  const pagination = data ? data.pages[data.pages.length - 1].pagination : {};
  const isEmpty = books.length === 0;

  return {
    books,
    pagination,
    isEmpty,
    isBooksLoading: isFetching,
    fetchNextPage,
    hasNextPage,
    isFetchNextPageError,
  };
};
