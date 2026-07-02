import React, { useEffect, useState } from "react";
import API from "../api/api";
import { toast } from "react-toastify";
import FeedbackAnalytics from "../components/FeedbackAnalytics";

export default function Feedbacks() {
  const [feedbacks, setFeedbacks] = useState([]);
  const [search, setSearch] = useState("");
  const [ratingFilter, setRatingFilter] = useState("");
  const [loading, setLoading] = useState(false);

  // 🆕 Modal state
  const [selectedFeedback, setSelectedFeedback] = useState(null);

  useEffect(() => {
    fetchFeedbacks();
  }, []);

  const fetchFeedbacks = async () => {
    setLoading(true);
    try {
      const res = await API.get("/api/feedback");
      setFeedbacks(res.data.feedbacks);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to fetch feedbacks");
    } finally {
      setLoading(false);
    }
  };

  // 🗑 DELETE (CONFIRMED)
  const handleDelete = async () => {
    setLoading(true);
    try {
      await API.delete(`/api/feedback/${selectedFeedback._id}`);
      toast.success("Feedback deleted ✅");
      fetchFeedbacks();
      closeModal();
    } catch (error) {
      toast.error(error.response?.data?.message || "Delete failed");
    } finally {
      setLoading(false);
    }
  };

  // 🔍 SEARCH + ⭐ FILTER
  const filteredFeedbacks = feedbacks.filter((fb) => {
    const matchesSearch =
      fb.userId?.name.toLowerCase().includes(search.toLowerCase()) ||
      fb.message.toLowerCase().includes(search.toLowerCase());

    const matchesRating =
      ratingFilter === "" || fb.rating === Number(ratingFilter);

    return matchesSearch && matchesRating;
  });

  // 🆕 Modal handlers
  const openModal = (fb) => {
    setSelectedFeedback(fb);
  };

  const closeModal = () => {
    setSelectedFeedback(null);
  };

  return (
    <div className="p-6">
      {/* 🎯 Header */}
      <h2 className="text-2xl font-bold mb-6 text-green-700">
        Client Feedbacks
      </h2>

      {/* 📊 Analytics */}
      <FeedbackAnalytics feedbacks={feedbacks} />

      {/* 🔍 Filters */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <select
          className="px-4 py-2 border rounded-lg w-full md:w-1/4"
          value={ratingFilter}
          onChange={(e) => setRatingFilter(e.target.value)}
        >
          <option value="">All Ratings</option>
          <option value="5">⭐ 5</option>
          <option value="4">⭐ 4</option>
          <option value="3">⭐ 3</option>
          <option value="2">⭐ 2</option>
          <option value="1">⭐ 1</option>
        </select>
      </div>
      <div className="bg-white shadow-xl rounded-xl overflow-hidden">
        <table className="w-full text-sm text-center">
          <thead className="bg-gradient-to-r from-green-500 to-green-700 text-white">
            <tr>
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">Message</th>
              <th className="px-4 py-3">Rating</th>
              <th className="px-4 py-3">Action</th>
            </tr>
          </thead>

          <tbody>
            {filteredFeedbacks.map((fb) => (
              <tr key={fb._id} className="border-b hover:bg-gray-50 transition">
                <td className="px-4 py-3 font-medium">
                  {fb.userId?.name || "Unknown"}
                </td>

                <td className="px-4 py-3 text-gray-600">
                  {fb.message}
                </td>

                <td className="px-4 py-3">
                  {"⭐".repeat(fb.rating)}
                </td>

                <td className="px-4 py-3">
                  <button
                    onClick={() => openModal(fb)}
                    className="px-3 py-1 text-sm bg-red-500 text-white rounded-md hover:bg-red-600"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}

            {filteredFeedbacks.length === 0 && (
              <tr>
                <td colSpan="4" className="py-6 text-gray-500">
                  No feedbacks found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* 🎨 MODAL */}
      {selectedFeedback && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg w-80 text-center">
            <h3 className="text-lg font-semibold mb-4">
              Delete Feedback?
            </h3>

            <p className="text-sm text-gray-600 mb-6">
              This action cannot be undone.
            </p>

            <div className="flex justify-center gap-4">
              <button
                onClick={closeModal}
                className="px-4 py-2 bg-gray-300 rounded-md"
              >
                Cancel
              </button>

              <button
                onClick={handleDelete}
                className="px-4 py-2 bg-red-500 text-white rounded-md"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ⏳ Loader */}
      {loading && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex justify-center items-center z-50">
          <div className="bg-white px-6 py-3 rounded shadow text-green-600 font-semibold">
            Loading...
          </div>
        </div>
      )}
    </div>
  );
}