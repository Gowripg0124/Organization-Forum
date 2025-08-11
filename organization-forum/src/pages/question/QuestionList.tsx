import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getQuestions } from "../../services/question";
import { stripHtml } from "../../utils/extractEditorContent";
import { useUserFromStorage } from "../../hooks/useUserFromStorage";

function Questions() {
  const navigate = useNavigate();
  const [questions, setQuestions] = useState([]);
  const [page, setPage] = useState(1);
  const postsPerPage = 10;
  const [user, setUser] = useState<any>(null); // track logged in user
  const [totalPages, setTotalPages] = useState(1);

  useUserFromStorage(setUser);

  useEffect(() => {
    fetchQuestions();
  }, [page]);

  const fetchQuestions = async () => {
    try {
      const res = await getQuestions(page, postsPerPage);
      setQuestions(res.questions);
      setTotalPages(res.totalPages);
    } catch (error) {
      console.error("Failed to fetch questions:", error);
    }
  };

  // const handlePageChange = (newPage: number) => {
  //   if (newPage >= 1) setPage(newPage);
  // };

  return (
    <main className="p-6">
      {/* Header row with Ask Question and Title */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-lg font-semibold text-gray-800">
          Newest Questions
        </h2>

        {user && ( // Replace "true" with a real auth check
          <button
            className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition cursor-pointer"
            onClick={() => navigate("/questions/create")}
          >
            Ask Question
          </button>
        )}
      </div>

      {/* Question list */}
      <section>
        {questions.length > 0 ? (
          questions.map((question: any) => (
            <div
              key={question.id}
              className="bg-white p-4 rounded shadow mb-4 border"
            >
              <div className="flex gap-6 text-sm text-gray-600 mb-2">
                <span className="text-gray-700">
                  {question.votes || 0} votes
                </span>
                <span className="text-green-600 font-semibold">
                  {question.answers || 0} answers
                </span>
                <span>{question.views || 0} views</span>
              </div>
              <a
                href={`/questions/${question._id}/${question.title
                  .toLowerCase()
                  .replace(/\s+/g, "-")}`}
                className="text-blue-600 font-medium text-md hover:underline"
              >
                {question.title}
              </a>
              <p className="text-sm text-gray-700 mt-1">
                {stripHtml(question.description)
                  .split(" ")
                  .slice(0, 20)
                  .join(" ")}
                ...
                {/* {question.description} */}
              </p>
              <div className="flex flex-wrap gap-2 mt-3">
                {question.tags?.map((tag: string) => (
                  <span
                    key={tag}
                    className="bg-gray-200 text-xs text-gray-800 px-2 py-1 rounded"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <p className="text-xs text-gray-500 mt-2">
                asked {question.askedAgo} by{" "}
                <strong>{question.user_id.name}</strong>
              </p>
            </div>
          ))
        ) : (
          <p className="text-gray-500">Loading questions...</p>
        )}
      </section>

      {/* Pagination */}
      <div className="flex justify-center items-center gap-4 mt-6">
        <button
          disabled={page === 1}
          onClick={() => setPage((p) => p - 1)}
          className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300 disabled:opacity-50"
        >
          Prev
        </button>
        <span className="text-sm">
          Page {page} of {totalPages}
        </span>
        <button
          disabled={page === totalPages}
          onClick={() => setPage((p) => p + 1)}
          className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300 disabled:opacity-50"
        >
          Next
        </button>
      </div>
    </main>
  );
}

export default Questions;
