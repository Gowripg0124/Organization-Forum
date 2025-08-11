import API from "../api";

// vote for question or answer
export const voteItem = async (
  target: "question" | "answer",
  targetId: string,
  type: number,
  user_id: string
) => {
  const res = await API.post(`/api/vote`, {
    target, // "question" or "answer"
    targetId, // _id of question or answer
    type, // 1 for upvote, -1 for downvote
    user_id,
  });
  return res.data;
};
