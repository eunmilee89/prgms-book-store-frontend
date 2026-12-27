import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { addCart } from '@/api/carts.api';
import { queryKeys } from '@/api/queryKeys';
import { useToast } from './useToast';

export const useAddToCart = (bookId: number) => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const [cartAdded, setCartAdded] = useState(false);

  const { mutate } = useMutation({
    mutationFn: (quantity: number) => addCart({ bookId, quantity }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.carts });
      setCartAdded(true);
      setTimeout(() => {
        setCartAdded(false);
      }, 3000);
    },
    onError: () => showToast('장바구니 담기에 실패하였습니다.', 'error'),
  });

  return { addToCart: (quantity: number) => mutate(quantity), cartAdded };
};
