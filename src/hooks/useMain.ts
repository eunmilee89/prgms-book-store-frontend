import { useQuery } from '@tanstack/react-query';
import { fetchBanners } from '@/api/banner.api';
import { fetchBestBooks, fetchBooks } from '@/api/books.api';
import { queryKeys } from '@/api/queryKeys';
import { fetchReviewAll } from '@/api/review.api';

const NEW_BOOKS_PARAMS = { news: true, currentPage: 1, limit: 4 };

export const useMain = () => {
  const { data: reviews = [] } = useQuery({
    queryKey: queryKeys.allReviews,
    queryFn: fetchReviewAll,
  });

  const { data: newBooksData } = useQuery({
    queryKey: queryKeys.bookList(NEW_BOOKS_PARAMS),
    queryFn: () => fetchBooks(NEW_BOOKS_PARAMS),
  });

  const { data: bestBooks = [] } = useQuery({
    queryKey: queryKeys.bestBooks,
    queryFn: fetchBestBooks,
  });

  const { data: banners = [] } = useQuery({
    queryKey: queryKeys.banners,
    queryFn: fetchBanners,
  });

  return { reviews, newBooks: newBooksData?.books ?? [], bestBooks, banners };
};
