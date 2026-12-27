import { Order, orderDetailItem, OrderSheet } from '../models/order.model';
import { requestHandler } from './http';

export const order = async (orderData: OrderSheet) => {
  return await requestHandler<OrderSheet>('post', '/orders', orderData);
};

export const fetchOrders = async (): Promise<Order[]> => {
  return await requestHandler<Order[]>('get', '/orders');
};

export const fetchOrder = async (
  orderId: number
): Promise<orderDetailItem[]> => {
  return await requestHandler<orderDetailItem[]>('get', `/orders/${orderId}`);
};
