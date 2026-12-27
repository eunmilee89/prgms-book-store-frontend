import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Cart } from '../models/cart.model';
import { deleteCart, fetchCart } from '../api/carts.api';
import { queryKeys } from '@/api/queryKeys';
import { useToast } from './useToast';

const EMPTY_CARTS: Cart[] = [];

export const useCart = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { data: carts = EMPTY_CARTS, isLoading } = useQuery({
    queryKey: queryKeys.carts,
    queryFn: fetchCart,
  });

  const { mutate } = useMutation({
    mutationFn: (id: number) => deleteCart(id),
    onSuccess: (_data, id) => {
      queryClient.setQueryData<Cart[]>(queryKeys.carts, (prev) =>
        prev?.filter((cart) => cart.id !== id)
      );
      queryClient.invalidateQueries({ queryKey: queryKeys.carts });
    },
    onError: () => showToast('장바구니 삭제에 실패하였습니다.', 'error'),
  });

  const isEmpty = !isLoading && carts.length === 0;

  return { carts, isEmpty, deleteCartItem: (id: number) => mutate(id) };
};
