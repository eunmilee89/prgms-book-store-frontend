import { useMutation, useQueryClient } from '@tanstack/react-query';
import { likeBook, unlikeBook } from '@/api/books.api';
import { queryKeys } from '@/api/queryKeys';
import { BookDetail } from '@/models/book.model';
import { useAuthStore } from '@/store/authStore';
import { useAlert } from './useAlert';
import { useToast } from './useToast';

export const useLikeBook = (bookId: string) => {
  const queryClient = useQueryClient();
  const { isLoggedIn } = useAuthStore();
  const { showAlert } = useAlert();
  const { showToast } = useToast();

  const queryKey = queryKeys.bookDetail(bookId);
  const mutationKey = queryKeys.bookLike(bookId);

  // 연속 클릭 시 뒤에 대기 중인 요청이 없는지 확인 (자기 자신은 1로 집계된다)
  const isLastMutation = () => queryClient.isMutating({ mutationKey }) === 1;

  const { mutate } = useMutation({
    mutationKey,
    // 같은 도서의 요청은 클릭한 순서대로 하나씩 보낸다
    scope: { id: mutationKey.join('/') },
    mutationFn: (liked: boolean) =>
      liked ? likeBook(Number(bookId)) : unlikeBook(Number(bookId)),
    onMutate: async (liked) => {
      // 진행 중인 조회 결과가 낙관적 업데이트를 덮어쓰지 않도록 취소한다
      await queryClient.cancelQueries({ queryKey });

      const previous = queryClient.getQueryData<BookDetail>(queryKey);
      if (previous && previous.liked !== liked) {
        queryClient.setQueryData<BookDetail>(queryKey, {
          ...previous,
          liked,
          likes: previous.likes + (liked ? 1 : -1),
        });
      }
      return { previous };
    },
    onSuccess: (_data, liked) => {
      showToast(
        liked ? '좋아요가 추가되었습니다.' : '좋아요가 취소되었습니다.'
      );
    },
    onError: (_error, _liked, context) => {
      if (context?.previous && isLastMutation()) {
        queryClient.setQueryData(queryKey, context.previous);
      }
      showToast('좋아요 처리에 실패하였습니다.', 'error');
    },
    onSettled: () => {
      // 마지막 요청이 끝났을 때만 서버 값과 맞춘다
      if (isLastMutation()) {
        queryClient.invalidateQueries({ queryKey });
      }
    },
  });

  const likeToggle = () => {
    if (!isLoggedIn) {
      showAlert('로그인이 필요합니다.');
      return;
    }

    const book = queryClient.getQueryData<BookDetail>(queryKey);
    if (!book) return;

    mutate(!book.liked);
  };

  return { likeToggle };
};
