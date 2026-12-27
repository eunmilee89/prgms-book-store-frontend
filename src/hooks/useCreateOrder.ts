import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { order } from '@/api/order.api';
import { queryKeys } from '@/api/queryKeys';
import { OrderSheet } from '@/models/order.model';
import { useAlert } from './useAlert';

export const useCreateOrder = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { showAlert } = useAlert();

  const { mutate, isPending } = useMutation({
    mutationFn: (orderData: OrderSheet) => order(orderData),
    onSuccess: () => {
      // 주문한 상품은 장바구니에서 빠지므로 함께 갱신한다
      queryClient.invalidateQueries({ queryKey: queryKeys.orderList });
      queryClient.invalidateQueries({ queryKey: queryKeys.carts });
      showAlert('주문이 처리되었습니다.');
      navigate('/orderlist');
    },
    onError: () => showAlert('주문에 실패하였습니다.'),
  });

  return {
    createOrder: (orderData: OrderSheet) => mutate(orderData),
    isOrdering: isPending,
  };
};
