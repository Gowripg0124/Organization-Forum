import { useEffect, useState } from "react";
import { getTopVotedQuestions } from "../services/question";
import { useNavigate } from "react-router-dom";
import { stripHtml } from "../utils/extractEditorContent";
import { useUserFromStorage } from "../hooks/useUserFromStorage";

function Main() {
  const [user, setUser] = useState<any>(null);
  const [questions, setQuestions] = useState<any[]>([]);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const navigate = useNavigate();

  useUserFromStorage(setUser);

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const res = await getTopVotedQuestions(page);
        setQuestions(res.questions);
        setTotalPages(res.pagination.totalPages);
      } catch (err) {
        setError("Failed to load top questions.");
        console.error(err);
      }
    };

    fetchQuestions();
  }, [page]);

  return (
    <main className="p-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {user ? `Welcome, ${user.name}!` : "Welcome!"}
          </h1>
          <p className="text-gray-600 text-sm">
            Find answers to your technical questions and help others answer
            theirs.
          </p>
        </div>
        {user && (
          <button
            className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition cursor-pointer"
            onClick={() => navigate("/questions/create")}
          >
            Ask Question
          </button>
        )}
      </div>

      <section>
        <h2 className="text-lg font-semibold text-gray-800 mb-4">
          Top Voted Questions
        </h2>

        {error && <p className="text-red-500">{error}</p>}
        {questions.length === 0 && !error && (
          <p className="text-gray-500">No questions available.</p>
        )}

        {questions.map((q) => (
          <div key={q._id} className="bg-white p-4 rounded shadow mb-4 border">
            <div className="flex gap-6 text-sm text-gray-600 mb-2">
              <span className="text-gray-700">{q.voteCount} votes</span>
              <span className="text-green-600 font-semibold">
                {q.answerCount} answers
              </span>
              <span> {q.views || 0} views</span>
            </div>
            <a
              href={`/questions/${q._id}/${q.title
                .toLowerCase()
                .replace(/\s+/g, "-")}`}
              className="text-blue-600 font-medium text-md hover:underline"
            >
              {q.title}
            </a>
            <p className="text-sm text-gray-700 mt-1">
              {stripHtml(q.description).split(" ").slice(0, 20).join(" ")}
              ...
            </p>
            <p className="text-xs text-gray-500 mt-2">
              asked {q.askedAgo} by <strong>{q.user.name}</strong>
            </p>
          </div>
        ))}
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

export default Main;
