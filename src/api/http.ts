import axios, { AxiosRequestConfig, InternalAxiosRequestConfig } from 'axios';
import { API_BASE_URL } from '../constants/api';
import { getToken, useAuthStore } from '../store/authStore';

const DEFAULT_TIMEOUT = 30000;

interface RetryConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

let refreshing: Promise<void> | null = null;

const requestRefresh = async (expiredToken: string) => {
  // 락을 기다리는 동안 다른 탭이 이미 재발급(또는 로그아웃)했다면 그 결과를 쓴다
  if (getToken() !== expiredToken) return;

  const { storeLogin, storeLogout } = useAuthStore.getState();
  try {
    // refresh token은 httpOnly 쿠키라 브라우저가 자동으로 전송한다
    const response = await axios.post<{ accessToken: string }>(
      `${API_BASE_URL}/users/refresh`,
      null,
      { withCredentials: true, timeout: DEFAULT_TIMEOUT }
    );
    storeLogin(response.data.accessToken);
  } catch (error) {
    // 401만 세션 만료로 본다. 네트워크·서버 오류로는 로그아웃시키지 않는다
    if (!axios.isAxiosError(error) || error.response?.status !== 401) {
      throw error;
    }
    storeLogout();
  }
};

// refresh token은 한 번 쓰면 교체되므로 동시에 여러 번 요청하지 않도록 한다
// (같은 탭은 Promise 공유, 다른 탭은 Web Locks로 순서 보장)
const refreshAccessToken = (expiredToken: string) => {
  if (!refreshing) {
    const run = () => requestRefresh(expiredToken);
    refreshing = (
      navigator.locks ? navigator.locks.request('token-refresh', run) : run()
    ).finally(() => {
      refreshing = null;
    });
  }
  return refreshing;
};

export const createClient = (config?: AxiosRequestConfig) => {
  const axiosInstance = axios.create({
    baseURL: API_BASE_URL,
    timeout: DEFAULT_TIMEOUT,
    headers: {
      'Content-Type': 'application/json',
    },
    withCredentials: true,
    ...config,
  });

  axiosInstance.interceptors.request.use((config) => {
    const token = getToken();
    if (token) {
      config.headers.Authorization = token;
    } else {
      config.headers.delete('Authorization');
    }
    return config;
  });

  axiosInstance.interceptors.response.use(
    (response) => response,
    async (error) => {
      const config: RetryConfig | undefined = error.config;

      // /users의 401은 토큰 만료가 아니라 로그인 실패 등이므로 호출한 쪽에서 처리한다
      if (
        error.response?.status !== 401 ||
        !config ||
        config.url?.startsWith('/users/')
      ) {
        return Promise.reject(error);
      }

      const sentToken = config.headers.get('Authorization');

      if (typeof sentToken === 'string' && sentToken && !config._retry) {
        if (getToken() === sentToken) {
          await refreshAccessToken(sentToken);
        }
        // 세션이 끝났다면 비회원으로 재시도되어 공개 API는 그대로 조회된다
        config._retry = true;
        return axiosInstance(config);
      }

      useAuthStore.getState().storeLogout();
      window.location.href = '/login';
      // 페이지가 이동하므로 이후 처리가 실행되지 않도록 대기 상태로 둔다
      return new Promise(() => {});
    }
  );

  return axiosInstance;
};

export const httpClient = createClient();

type RequestMethod = 'get' | 'post' | 'put' | 'delete';

export const requestHandler = async <T>(
  method: RequestMethod,
  url: string,
  payload?: T
) => {
  let response;

  switch (method) {
    case 'post':
      response = await httpClient.post(url, payload);
      break;
    case 'get':
      response = await httpClient.get(url);
      break;
    case 'put':
      response = await httpClient.put(url, payload);
      break;
    case 'delete':
      response = await httpClient.delete(url);
      break;
  }

  return response.data;
};
