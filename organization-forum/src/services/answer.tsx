import API from "../api";

//add answer
export const postAnswer = async (
  questionId: string | undefined,
  data: { description: string; user_id: string }
) => {
  const res = await API.post(`/question/${questionId}/answers`, data);
  return res.data;
};
