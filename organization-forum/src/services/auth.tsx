import API from "../api";

interface AuthData {
  email: string;
  password: string;
}

interface SignupData extends AuthData {
  name: string;
}

export const login = async (data: AuthData) => {
  const response = await API.post("/login", data);
  return response.data;
};

export const signup = async (data: SignupData) => {
  const response = await API.post("/signup", data);
  return response.data;
};

export const requestPasswordReset = async (email: string) => {
  const response = await API.post("/forgot-password", { email });
  return response.data;
};

export const ResetPassword = async (newPassword: string, token: string) => {
  const response = await API.post(`/reset-password/${token}`, { newPassword });
  return response.data;
};
