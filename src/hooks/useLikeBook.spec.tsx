import { ReactNode } from 'react';
import { act, renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { likeBook, unlikeBook } from '../api/books.api';
import { queryKeys } from '../api/queryKeys';
import { useAuthStore } from '../store/authStore';
import useToastStore from '../store/toastStore';
import { useLikeBook } from './useLikeBook';

jest.mock('../api/books.api', () => ({
  likeBook: jest.fn(),
  unlikeBook: jest.fn(),
}));

const deferred = () => {
  let resolve!: () => void;
  let reject!: (error: Error) => void;
  const promise = new Promise<any>((res, rej) => {
    resolve = () => res({});
    reject = rej;
  });
  return { promise, resolve, reject };
};

const key = queryKeys.bookDetail('1');

const setup = () => {
  const client = new QueryClient();
  client.setQueryData(key, { id: 1, liked: false, likes: 10 });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  const { result } = renderHook(() => useLikeBook('1'), { wrapper });
  const toggle = () =>
    act(async () => {
      result.current.likeToggle();
    });
  return { client, toggle };
};

describe('useLikeBook', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    useAuthStore.setState({ isLoggedIn: true });
    useToastStore.setState({ toasts: [] });
  });

  it('서버 응답 전에 좋아요를 먼저 반영한다', async () => {
    const request = deferred();
    (likeBook as jest.Mock).mockReturnValue(request.promise);
    const { client, toggle } = setup();

    await toggle();
    expect(client.getQueryData(key)).toMatchObject({ liked: true, likes: 11 });
    expect(useToastStore.getState().toasts).toHaveLength(0);

    await act(async () => request.resolve());
    await waitFor(() =>
      expect(useToastStore.getState().toasts).toHaveLength(1)
    );
    expect(client.getQueryState(key)?.isInvalidated).toBe(true);
  });

  it('요청이 실패하면 이전 상태로 되돌린다', async () => {
    const request = deferred();
    (likeBook as jest.Mock).mockReturnValue(request.promise);
    const { client, toggle } = setup();

    await toggle();
    await act(async () => request.reject(new Error('fail')));

    await waitFor(() =>
      expect(client.getQueryData(key)).toMatchObject({
        liked: false,
        likes: 10,
      })
    );
    expect(useToastStore.getState().toasts[0].type).toBe('error');
  });

  it('연속 클릭하면 요청을 순서대로 보내고 마지막에만 갱신한다', async () => {
    const like = deferred();
    const unlike = deferred();
    (likeBook as jest.Mock).mockReturnValue(like.promise);
    (unlikeBook as jest.Mock).mockReturnValue(unlike.promise);
    const { client, toggle } = setup();

    await toggle();
    await toggle();
    expect(client.getQueryData(key)).toMatchObject({ liked: false, likes: 10 });
    expect(unlikeBook).not.toHaveBeenCalled();

    await act(async () => like.resolve());
    await waitFor(() => expect(unlikeBook).toHaveBeenCalledTimes(1));
    expect(client.getQueryState(key)?.isInvalidated).toBe(false);

    await act(async () => unlike.resolve());
    await waitFor(() =>
      expect(client.getQueryState(key)?.isInvalidated).toBe(true)
    );
  });
});
