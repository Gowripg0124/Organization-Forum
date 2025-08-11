// src/services/profile.ts
import API from "../api";

// Get user profile
export const getProfile = async () => {
  const response = await API.get("/profile");
  return response.data;
};

// Update profile (name, bio)
export const updateProfile = async (profileData: any) => {
  const response = await API.put("/profile", profileData);
  return response.data;
};

// Upload avatar
export const uploadAvatar = async (file: File) => {
  const formData = new FormData();
  formData.append("avatar", file);

  const response = await API.post("/profile/upload-avatar", formData);

  return response.data;
};

// Update Password
export const updatePassword = async (payload: {
  currentPassword: string;
  newPassword: string;
}) => {
  const response = await API.patch("/profile/change-password", payload);

  return response.data;
};
