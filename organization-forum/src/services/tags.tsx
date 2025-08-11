import API from "../api";

export const fetchTags = async (page: number, limit: number = 20) => {
  const response = await API.get(`/tags?page=${page}&limit=${limit}`);
  return response.data;
};
