import {
  login,
  logout,
  resetPassword,
  resetRequest,
  signup,
} from '@/api/auth.api';
import { clearUserQueries } from '@/api/queryClient';
import { LoginProps } from '@/pages/Login';
import { useAuthStore } from '@/store/authStore';
import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useAlert } from './useAlert';
import { SignUpProps } from '@/pages/Signup';
import { isAxiosError } from 'axios';

export const useAuth = () => {
  const { storeLogin, storeLogout } = useAuthStore();
  const navigate = useNavigate();
  const { showAlert } = useAlert();

  const loginMutation = useMutation({
    mutationFn: (data: LoginProps) => login(data),
    onSuccess: (res) => {
      storeLogin(res.accessToken);
      // 로그아웃 없이 다른 계정으로 로그인한 경우에도 이전 캐시를 비운다
      clearUserQueries();
      showAlert('로그인이 완료되었습니다.');
      navigate('/');
    },
    onError: () => showAlert('로그인에 실패하였습니다.'),
  });

  const logoutMutation = useMutation({
    mutationFn: () => logout(),
    onError: (err) => console.error('로그아웃 요청 실패', err),
    // 서버 요청이 실패해도 이 브라우저에서는 로그아웃 처리한다
    onSettled: () => {
      storeLogout();
      navigate('/');
    },
  });

  const signupMutation = useMutation({
    mutationFn: (data: SignUpProps) => signup(data),
    onSuccess: () => {
      showAlert('회원가입이 완료되었습니다.');
      navigate('/login');
    },
    onError: (error) => {
      // 중복 이메일(409)은 서버가 안내 메시지를 내려준다
      const message = isAxiosError(error) && error.response?.data?.message;
      showAlert(message || '회원가입에 실패하였습니다.');
    },
  });

  const resetPasswordMutation = useMutation({
    mutationFn: (data: SignUpProps) => resetPassword(data),
    onSuccess: () => {
      // 서버가 모든 기기의 refresh token을 무효화하므로 함께 로그아웃한다
      storeLogout();
      showAlert('비밀번호가 초기화되었습니다.');
      navigate('/login');
    },
    onError: () => showAlert('비밀번호 초기화에 실패하였습니다.'),
  });

  const resetRequestMutation = useMutation({
    mutationFn: (data: SignUpProps) => resetRequest(data),
    onError: (error) => {
      const notFound = isAxiosError(error) && error.response?.status === 401;
      showAlert(
        notFound
          ? '가입되지 않은 이메일입니다.'
          : '초기화 요청에 실패하였습니다.'
      );
    },
  });

  return {
    userLogin: (data: LoginProps) => loginMutation.mutate(data),
    userLogout: () => logoutMutation.mutate(),
    userSignup: (data: SignUpProps) => signupMutation.mutate(data),
    userResetPassword: (data: SignUpProps) =>
      resetPasswordMutation.mutate(data),
    userResetRequest: (data: SignUpProps) => resetRequestMutation.mutate(data),
    resetRequested: resetRequestMutation.isSuccess,
  };
};
