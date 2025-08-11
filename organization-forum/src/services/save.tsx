import API from "../api";

// Save a question or answer
export const saveItem = async (data: {
  question_id?: string;
  answer_id?: string;
}) => {
  return await API.post("/save", data);
};

// Unsave a question or answer
export const unsaveItem = async (data: {
  question_id?: string;
  answer_id?: string;
}) => {
  return await API.delete("/unsave", { data });
};

// Get all saved items for the logged-in user
export const getSavedItems = async () => {
  return await API.get("/saved");
};
