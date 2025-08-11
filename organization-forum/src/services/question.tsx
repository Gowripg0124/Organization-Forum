import API from "../api";

// Get paginated questions
export const getQuestions = async (page: number, limit: number = 10) => {
  const response = await API.get(`/questions?page=${page}&limit=${limit}`);
  return response.data;
};

// Add Questions
export const addQuestion = async (questionData: any) => {
  const response = await API.post("/question/create", questionData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
};

//get question by id
export const getQuestionById = async (
  id: string | undefined,
  userId?: string
) => {
  const url = userId ? `/question/${id}?user_id=${userId}` : `/question/${id}`;
  const res = await API.get(url);
  return res.data;
};

// GET: Top voted questions
export const getTopVotedQuestions = async (page = 1, limit = 10) => {
  const res = await API.get(`/question/top?page=${page}&limit=${limit}`);
  return res.data;
};
