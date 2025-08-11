import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getSavedItems } from "../services/save";
import { FaBookmark } from "react-icons/fa";

function SavedItems() {
  const [savedItems, setSavedItems] = useState<any[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchSavedItems();
  }, []);

  const fetchSavedItems = async () => {
    try {
      const res = await getSavedItems();
      setSavedItems(res.data.saved || []);
    } catch (err) {
      console.error("Failed to fetch saved items", err);
    }
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">
        {savedItems.length} saved item{savedItems.length !== 1 && "s"}
      </h1>

      <div className="space-y-6">
        {savedItems.map((item, idx) => {
          const q = item.question_id;
          const a = item.answer_id;

          return (
            <div key={idx} className="border p-4 rounded">
              {/* Header */}
              <div className="flex justify-between items-start mb-2">
                <div className="text-sm text-gray-500 flex items-center gap-4">
                  <span>
                    {q?.votes || a?.votes || 0} vote
                    {Math.abs(q?.votes || a?.votes || 0) !== 1 && "s"}
                  </span>
                  <span>
                    {q?.answers?.length || 1} answer
                    {(q?.answers?.length || 1) !== 1 && "s"}
                  </span>
                  <span>{q?.views || 0} views</span>
                </div>
                <div className="flex items-center gap-1 text-sm text-blue-600">
                  <FaBookmark className="text-blue-600" />
                  Saved
                </div>
              </div>

              {/* Content */}
              <div
                className="cursor-pointer"
                onClick={() =>
                  navigate(
                    q
                      ? `/questions/${q._id}/${q.title
                          .toLowerCase()
                          .replace(/\s+/g, "-")}`
                      : `/questions/${
                          a?.question_id?._id || a?.question_id
                        }/${a?.question_id?.title.toLowerCase().replace(/\s+/g, "-")}`
                  )
                }
              >
                {q && (
                  <>
                    <h2 className="text-lg font-semibold text-blue-700 hover:underline">
                      {q.title}
                    </h2>
                    <div className="flex flex-wrap gap-2 mt-1 mb-2">
                      {q.tags?.map((tag: string, i: number) => (
                        <span
                          key={i}
                          className="bg-gray-200 text-gray-700 text-xs px-2 py-1 rounded"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    <p className="text-sm text-gray-500">
                      Asked {q.askedAgo} by <strong>{q.user_id.name}</strong>
                    </p>
                  </>
                )}

                {a && (
                  <>
                    <h2 className="text-lg font-semibold text-blue-700 hover:underline">
                      {a.question_id?.title || "View full question"}
                    </h2>
                    <div
                      className="text-sm text-gray-700 mt-2 line-clamp-3"
                      dangerouslySetInnerHTML={{ __html: a.description }}
                    />
                    <p className="text-sm text-gray-500">
                      Answered {a.answeredAgo} by{" "}
                      <strong>{a.user_id.name}</strong>
                    </p>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default SavedItems;
