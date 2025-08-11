import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getQuestionById } from "../../services/question";
import { postAnswer } from "../../services/answer";
import { voteItem } from "../../services/vote";
import {
  FaCaretUp,
  FaCaretDown,
  FaRegBookmark,
  FaBookmark,
} from "react-icons/fa";
import { Editor } from "primereact/editor";
import { Button } from "../../components/common";
import LoginModal from "../auth/Login";
import { showError } from "../../utils/toast";
import { saveItem, unsaveItem } from "../../services/save";

function QuestionDetail() {
  const { id } = useParams();
  const [question, setQuestion] = useState<any>(null);
  const [answers, setAnswers] = useState<any[]>([]);
  const [newAnswer, setNewAnswer] = useState("");
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (id) fetchQuestionDetails();
  }, [id]);

  const fetchQuestionDetails = async () => {
    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      const res = await getQuestionById(id, user?.id || "");
      setQuestion(res.question);
      setAnswers(res.answers);
    } catch (err) {
      console.error("Failed to fetch question detail", err);
    }
  };

  const handleAnswerSubmit = async () => {
    try {
      const userData = localStorage.getItem("user");
      if (!userData) {
        showError("You need to login to post an answer.");
        setShowLoginModal(true);
        return;
      }
      const user = JSON.parse(userData);
      const userId = user?.id;
      await postAnswer(id, {
        description: newAnswer,
        user_id: userId,
      });
      setNewAnswer("");
      fetchQuestionDetails();
    } catch (err) {
      console.error("Failed to post answer", err);
    }
  };

  const handleVote = async (
    target: "question" | "answer",
    targetId: string,
    type: number
  ) => {
    console.log("handle vote called...");
    const userData = localStorage.getItem("user");
    if (!userData) {
      showError("You need to login to vote.");
      setShowLoginModal(true);
      return;
    }
    const user = JSON.parse(userData);
    const userId = user.id;

    try {
      await voteItem(target, targetId, type, userId);
      fetchQuestionDetails();
    } catch (err) {
      console.error("Failed to vote", err);
    }
  };

  const handleSave = async (type: "question" | "answer", itemId: string) => {
    const user = JSON.parse(localStorage.getItem("user") || "{}");

    if (!user?.id) {
      showError("You need to login to save.");
      setShowLoginModal(true);
      return;
    }

    const isQuestion = type === "question";
    const item = isQuestion ? { question_id: itemId } : { answer_id: itemId };

    try {
      if (isQuestion) {
        if (question.isSaved) {
          await unsaveItem(item);
          setQuestion({ ...question, isSaved: false });
        } else {
          await saveItem(item);
          setQuestion({ ...question, isSaved: true });
        }
      } else {
        const updatedAnswers = answers.map((ans) => {
          if (ans._id === itemId) {
            if (ans.isSaved) {
              unsaveItem(item);
              return { ...ans, isSaved: false };
            } else {
              saveItem(item);
              return { ...ans, isSaved: true };
            }
          }
          return ans;
        });
        setAnswers(updatedAnswers);
      }
    } catch (err) {
      console.error("Save/Unsave error:", err);
    }
  };

  const handleLoginSuccess = () => {
    setShowLoginModal(false);
  };

  if (!question) return <p className="p-6">Loading question...</p>;

  return (
    <div className="p-6 max-w-6xl mx-auto">
      {/* Login modal */}
      {showLoginModal && (
        <LoginModal
          onClose={() => setShowLoginModal(false)}
          onLogin={handleLoginSuccess}
        />
      )}
      {/* Question */}
      <div className="flex items-start gap-6 border-b pb-6">
        {/* Vote block */}
        <div className="flex flex-col items-center">
          <button
            className="text-gray-500 hover:text-green-500 text-xl cursor-pointer"
            title="Upvote"
            onClick={() => handleVote("question", question._id, 1)}
          >
            <FaCaretUp size={32} />
          </button>
          <span className="font-semibold text-sm my-1">
            {question.votes || 0}
          </span>
          <button
            className="text-gray-500 hover:text-red-500 text-xl cursor-pointer"
            title="Downvote"
            onClick={() => handleVote("question", question._id, -1)}
          >
            <FaCaretDown size={32} />
          </button>
          <button
            className="mt-2 text-xs text-blue-600 cursor-pointer"
            title="Save"
            onClick={() => handleSave("question", question._id)}
          >
            {question.isSaved ? (
              <FaBookmark size={16} className="text-blue-600" />
            ) : (
              <FaRegBookmark
                size={16}
                className="text-gray-500 hover:text-blue-600"
              />
            )}
          </button>
        </div>

        {/* Question Content */}
        <div className="flex-1">
          <h1 className="text-2xl font-bold mb-2">{question.title}</h1>
          <p
            className="text-gray-700 mb-4"
            dangerouslySetInnerHTML={{ __html: question.description }}
          ></p>
          <div className="flex gap-2 flex-wrap mb-2">
            {question.tags?.map((tag: string, i: number) => (
              <span
                key={i}
                className="bg-gray-100 text-gray-800 px-2 py-1 rounded text-xs"
              >
                {tag}
              </span>
            ))}
          </div>
          <div className="text-sm text-gray-500">
            Asked {question.askedAgo} by{" "}
            <strong className="text-gray-800">
              {question.user_id?.name || "Anonymous"}
            </strong>
          </div>
        </div>
      </div>

      {/* Answers */}
      <div className="mt-8">
        <h2 className="text-lg font-semibold mb-4">{answers.length} Answers</h2>

        {answers.map((ans) => (
          <div
            key={ans._id}
            className="flex items-start gap-6 border-b pb-6 mb-6"
          >
            <div className="flex flex-col items-center">
              <button
                className="text-gray-500 hover:text-green-500 text-xl cursor-pointer"
                onClick={() => handleVote("answer", ans._id, 1)}
              >
                <FaCaretUp size={32} />
              </button>
              <span className="font-semibold text-sm my-1">
                {ans.votes || 0}
              </span>
              <button
                className="text-gray-500 hover:text-red-500 text-xl cursor-pointer"
                onClick={() => handleVote("answer", ans._id, -1)}
              >
                <FaCaretDown size={32} />
              </button>
              <button
                className="mt-2 text-xs text-blue-600 cursor-pointer"
                title="Save"
                onClick={() => handleSave("answer", ans._id)}
              >
                {ans.isSaved ? (
                  <FaBookmark size={16} className="text-blue-600" />
                ) : (
                  <FaRegBookmark
                    size={16}
                    className="text-gray-500 hover:text-blue-600"
                  />
                )}
              </button>
            </div>

            <div className="flex-1">
              <p
                className="text-gray-800"
                dangerouslySetInnerHTML={{ __html: ans.description }}
              ></p>
              <div className="text-xs text-gray-500 mt-2">
                Answered {ans.answeredAgo} by{" "}
                <strong className="text-gray-700">
                  {ans.user_id?.name || "Anonymous"}
                </strong>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Your Answer */}
      <div className="mt-10">
        <h3 className="text-lg font-semibold mb-2">Your Answer</h3>
        <div style={{ border: "1px solid" }}>
          <Editor
            value={newAnswer}
            onTextChange={(e) => setNewAnswer(e.htmlValue ?? "")}
            style={{
              height: "320px",
            }}
          />
        </div>
        <div className="mt-3">
          <Button
            text="Post Your Answer"
            type="submit"
            onClick={handleAnswerSubmit}
            variant="primary"
          />
        </div>
      </div>
    </div>
  );
}

export default QuestionDetail;
