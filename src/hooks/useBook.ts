import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { BookReviewItemWrite } from '../models/book.model';
import { fetchBook } from '../api/books.api';
import { useAlert } from './useAlert';
import { addBookReview, fetchBookReview } from '@/api/review.api';
import { queryKeys } from '@/api/queryKeys';
import { useLikeBook } from './useLikeBook';

export const useBook = (bookId: string | undefined) => {
  const id = bookId ?? '';
  const queryClient = useQueryClient();
  const { showAlert } = useAlert();

  const { data: book } = useQuery({
    queryKey: queryKeys.bookDetail(id),
    queryFn: () => fetchBook(id),
    enabled: !!bookId,
  });

  const { data: reviews = [] } = useQuery({
    queryKey: queryKeys.bookReviews(id),
    queryFn: () => fetchBookReview(id),
    enabled: !!bookId,
  });

  const { likeToggle } = useLikeBook(id);

  const { mutate: addReview } = useMutation({
    mutationFn: (data: BookReviewItemWrite) => addBookReview(id, data),
    onSuccess: (res) => {
      // 메인 화면의 전체 리뷰 목록도 함께 갱신한다
      queryClient.invalidateQueries({ queryKey: queryKeys.reviews });
      showAlert(res?.message);
    },
    onError: () => showAlert('리뷰 등록에 실패하였습니다.'),
  });

  return {
    book,
    likeToggle,
    reviews,
    addReview: (data: BookReviewItemWrite) => addReview(data),
  };
};
