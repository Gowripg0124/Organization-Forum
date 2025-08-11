import { useEffect, useState } from "react";
import { fetchTags } from "../../services/tags";

interface Tag {
  name: string;
  description: string;
  totalQuestions: number;
  askedToday: number;
  askedThisWeek: number;
}

const TagList = () => {
  const [tags, setTags] = useState<Tag[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const limit = 20;

  useEffect(() => {
    const loadTags = async () => {
      try {
        const res = await fetchTags(page, limit);
        setTags(res.tags);
        setTotalPages(Math.ceil(res.total / limit));
      } catch (err) {
        console.error("Failed to load tags:", err);
      }
    };
    loadTags();
  }, [page]);

  return (
    <div className="p-6">
      <h2 className="text-xl font-semibold mb-4">Popular Tags</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {tags.map((tag, idx) => (
          <div key={idx} className="border rounded p-4 bg-white shadow-sm">
            <span className="bg-gray-200 text-sm px-2 py-1 rounded inline-block mb-2 font-medium">
              {tag.name}
            </span>
            <p className="text-sm text-gray-700 line-clamp-3">
              {tag.description}
            </p>
            <div className="text-xs text-gray-500 mt-2 space-y-1">
              <p>{tag.totalQuestions.toLocaleString()} questions</p>
              <p>
                {tag.askedToday} asked today, {tag.askedThisWeek} this week
              </p>
            </div>
          </div>
        ))}
      </div>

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
    </div>
  );
};

export default TagList;
