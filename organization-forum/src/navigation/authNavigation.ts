import type { NavigateFunction } from 'react-router-dom';

export const goToLogin = (navigate: NavigateFunction) => {
  navigate('/login');
};

export const goToSignup = (navigate: NavigateFunction) => {
  navigate('/signup');
};
