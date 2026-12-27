import { QueryClient } from '@tanstack/react-query';
import { useAuthStore } from '../store/authStore';
import { queryKeys } from './queryKeys';

export const queryClient = new QueryClient({
  defaultOptions: {
    mutations: {
      // 오프라인일 때 대기시키지 않고 바로 실패시켜 에러 처리(롤백·안내)를 태운다
      networkMode: 'always',
    },
  },
});

// 다른 사용자의 장바구니·주문·좋아요 여부가 캐시에 남지 않도록 비운다
export const clearUserQueries = () => {
  queryClient.removeQueries({ queryKey: queryKeys.carts });
  queryClient.removeQueries({ queryKey: queryKeys.orders });
  queryClient.removeQueries({
    queryKey: queryKeys.bookDetails,
    type: 'inactive',
  });
  // 보고 있는 도서는 화면을 유지한 채 다시 조회한다
  queryClient.invalidateQueries({ queryKey: queryKeys.bookDetails });
};

// 토큰 만료로 인한 로그아웃은 http 인터셉터에서 일어나므로 스토어를 구독한다
useAuthStore.subscribe((state, prev) => {
  if (state.isLoggedIn !== prev.isLoggedIn) {
    clearUserQueries();
  }
});
