import {
  login,
  logout,
  resetPassword,
  resetRequest,
  signup,
} from '@/api/auth.api';
import { LoginProps } from '@/pages/Login';
import { useAuthStore } from '@/store/authStore';
import { useNavigate } from 'react-router-dom';
import { useAlert } from './useAlert';
import { SignUpProps } from '@/pages/Signup';
import { useState } from 'react';
import { isAxiosError } from 'axios';

export const useAuth = () => {
  const { storeLogin, storeLogout } = useAuthStore();
  const navigate = useNavigate();
  const { showAlert } = useAlert();

  const userLogin = (data: LoginProps) => {
    login(data).then(
      (res) => {
        storeLogin(res.accessToken);
        showAlert('로그인이 완료되었습니다.');
        navigate('/');
      },
      (error) => {
        showAlert('로그인에 실패하였습니다.');
      }
    );
  };

  const userLogout = () => {
    // 서버 요청이 실패해도 이 브라우저에서는 로그아웃 처리한다
    logout()
      .catch((err) => console.error('로그아웃 요청 실패', err))
      .finally(() => {
        storeLogout();
        navigate('/');
      });
  };

  const userSignup = (data: SignUpProps) => {
    signup(data).then(
      () => {
        showAlert('회원가입이 완료되었습니다.');
        navigate('/login');
      },
      (error) => {
        // 중복 이메일(409)은 서버가 안내 메시지를 내려준다
        const message = isAxiosError(error) && error.response?.data?.message;
        showAlert(message || '회원가입에 실패하였습니다.');
      }
    );
  };

  const userResetPassword = (data: SignUpProps) => {
    resetPassword(data).then(
      () => {
        // 서버가 모든 기기의 refresh token을 무효화하므로 함께 로그아웃한다
        storeLogout();
        showAlert('비밀번호가 초기화되었습니다.');
        navigate('/login');
      },
      () => {
        showAlert('비밀번호 초기화에 실패하였습니다.');
      }
    );
  };

  const [resetRequested, setResetRequested] = useState(false);

  const userResetRequest = (data: SignUpProps) => {
    resetRequest(data).then(
      () => {
        setResetRequested(true);
      },
      (error) => {
        const notFound = isAxiosError(error) && error.response?.status === 401;
        showAlert(
          notFound
            ? '가입되지 않은 이메일입니다.'
            : '초기화 요청에 실패하였습니다.'
        );
      }
    );
  };

  return {
    userLogin,
    userLogout,
    userSignup,
    userResetPassword,
    userResetRequest,
    resetRequested,
  };
};
