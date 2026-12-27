import { useState } from 'react';
import { useQueries, useQuery } from '@tanstack/react-query';
import { OrderListItem } from '../models/order.model';
import { fetchOrders, fetchOrder } from '../api/order.api';
import { queryKeys } from '@/api/queryKeys';

export const useOrders = () => {
  // 한 번이라도 연 주문의 열림 여부. 닫아도 상세는 남겨 닫힘 애니메이션을 유지한다
  const [opened, setOpened] = useState<Record<number, boolean>>({});

  const { data: orderList = [], isLoading } = useQuery({
    queryKey: queryKeys.orderList,
    queryFn: fetchOrders,
  });

  const requestedIds = Object.keys(opened).map(Number);
  const details = useQueries({
    queries: requestedIds.map((orderId) => ({
      queryKey: queryKeys.orderDetail(orderId),
      queryFn: () => fetchOrder(orderId),
      staleTime: Infinity, // 완료된 주문의 상세는 바뀌지 않는다
    })),
  });

  const findDetail = (orderId: number) =>
    details[requestedIds.indexOf(orderId)];

  const orders: OrderListItem[] = orderList.map((item) => ({
    ...item,
    detail: findDetail(item.id)?.data,
  }));

  const isOpen = (orderId: number) =>
    !!opened[orderId] && !!findDetail(orderId)?.data;

  const isDetailLoading = (orderId: number) =>
    !!findDetail(orderId)?.isFetching && !findDetail(orderId)?.data;

  // 주문 상세 열기/닫기 (여러 개를 동시에 열 수 있음)
  const toggleOrderItem = (orderId: number) => {
    const detail = findDetail(orderId);
    if (detail?.isLoadingError) {
      detail.refetch();
      return;
    }
    setOpened((prev) => ({ ...prev, [orderId]: !prev[orderId] }));
  };

  return { orders, isLoading, isOpen, isDetailLoading, toggleOrderItem };
};
