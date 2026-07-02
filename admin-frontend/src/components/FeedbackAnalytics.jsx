import React from "react";
import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
} from "chart.js";

import { Bar } from "react-chartjs-2";

ChartJS.register(
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend
);

export default function FeedbackAnalytics({ feedbacks }) {
  // ⭐ Count ratings
  const ratingCount = [0, 0, 0, 0, 0]; // index 0 = 1⭐

  feedbacks.forEach((fb) => {
    ratingCount[fb.rating - 1]++;
  });

  // ⭐ Average rating
  const avgRating =
    feedbacks.length > 0
      ? (
          feedbacks.reduce((acc, fb) => acc + fb.rating, 0) /
          feedbacks.length
        ).toFixed(1)
      : 0;

  const data = {
  labels: ["1⭐", "2⭐", "3⭐", "4⭐", "5⭐"],
  datasets: [
    {
      label: "Number of Feedbacks",
      data: ratingCount,

      // 🎨 Bar colors (gradient feel)
      backgroundColor: [
        "#ef4444", // 1⭐ - red
        "#f97316", // 2⭐ - orange
        "#eab308", // 3⭐ - yellow
        "#22c55e", // 4⭐ - green
        "#16a34a", // 5⭐ - dark green
      ],

      borderColor: "#065f46", // dark green border
      borderWidth: 1,
      borderRadius: 6, // rounded bars 🔥
    },
  ],
};

  return (
    <div className="grid md:grid-cols-3 gap-6 mb-6">
      
      {/* 📊 Total Feedback */}
      <div className="bg-white shadow rounded-lg p-4 text-center">
        <h3 className="text-gray-500">Total Feedbacks</h3>
        <p className="text-2xl font-bold text-green-600">
          {feedbacks.length}
        </p>
      </div>

      {/* ⭐ Average Rating */}
      <div className="bg-white shadow rounded-lg p-4 text-center">
        <h3 className="text-gray-500">Average Rating</h3>
        <p className="text-2xl font-bold text-yellow-500">
          ⭐ {avgRating}
        </p>
      </div>

      {/* 📈 Chart */}
      <div className="bg-white shadow rounded-lg p-4">
        <h3 className="text-gray-500 text-center mb-2">
          Rating Distribution
        </h3>
        <Bar data={data} />
      </div>
    </div>
  );
}