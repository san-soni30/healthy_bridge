import React, { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/api";
import { toast } from "react-toastify";
import {
  Eye, Pencil, Trash2, Heart, FileText, TrendingUp,
  CalendarDays, Award, Tag, Plus, Search, X,
} from "lucide-react";

// ─── Helper ───────────────────────────────────────────────────────────────────
const parseTags = (tags) => {
  if (!tags || tags.length === 0) return [];
  return tags.flatMap((t) => t.split(",")).map((t) => t.trim().toLowerCase()).filter(Boolean);
};

// ─── Analytics Card ───────────────────────────────────────────────────────────
function AnalyticsCard({ label, value, icon: Icon, sub, iconBg, iconColor }) {
  return (
    <div className="bg-white rounded-2xl p-5 flex items-start gap-4 shadow-sm border border-gray-100 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
      <div
        className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
        style={{ background: iconBg }}
      >
        <Icon className="w-5 h-5" style={{ color: iconColor }} />
      </div>
      <div className="min-w-0">
        <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-0.5">{label}</p>
        <p className="text-2xl font-bold text-gray-800 leading-tight truncate">{value}</p>
        {sub && <p className="text-xs text-gray-500 mt-1 truncate">{sub}</p>}
      </div>
    </div>
  );
}

// ─── Mini Bar Chart (Posts per Month) ──────────────────────────────────────────
function MiniBarChart({ data, label }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
      <div className="flex items-center gap-2 mb-4">
        <TrendingUp className="w-4 h-4 text-gray-400" />
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{label}</p>
      </div>
      <div className="flex items-end gap-2 h-20">
        {data.map((d, i) => (
          <div key={i} className="flex-1 flex flex-col items-center gap-1">
            <span className="text-xs text-gray-500 font-medium">{d.value}</span>
            <div
              className="w-full rounded-t-md transition-all duration-700"
              style={{
                height: `${Math.max((d.value / max) * 64, d.value > 0 ? 8 : 0)}px`,
                background: "linear-gradient(180deg, #4ade80, #16a34a)",
                opacity: 0.7 + (i / data.length) * 0.3,
              }}
            />
            <span className="text-[10px] text-gray-400 truncate w-full text-center">{d.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Tag Distribution (leaderboard style) ─────────────────────────────────────
function TagDistribution({ data }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  const colors = ["#16a34a", "#22c55e", "#4ade80", "#86efac", "#a7f3d0", "#d1fae5"];
  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
      <div className="flex items-center gap-2 mb-4">
        <Tag className="w-4 h-4 text-gray-400" />
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Top Tags by Usage</p>
      </div>
      <div className="space-y-3">
        {data.map((d, i) => (
          <div key={i}>
            <div className="flex justify-between items-center mb-1">
              <span className="text-xs font-semibold text-gray-700">
                {d.label === "—" ? "No tags yet" : `#${d.label}`}
              </span>
              <span className="text-xs text-gray-400 font-medium">{d.value}</span>
            </div>
            <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{ width: `${(d.value / max) * 100}%`, background: colors[i % colors.length] }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Tag pill ─────────────────────────────────────────────────────────────────
function TagPill({ tag }) {
  return (
    <span className="px-2 py-0.5 text-xs font-medium bg-green-50 text-green-700 rounded-full border border-green-100">
      #{tag}
    </span>
  );
}

// ─── View Modal (rebuilt to match user-side blog modal) ───────────────────────
function ViewModal({ blog, onClose }) {
  const tags = parseTags(blog.tags);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  const handleBackdrop = (e) => { if (e.target === e.currentTarget) onClose(); };

  return (
    <>
      <style>{`
        @keyframes popIn {
          from { opacity:0; transform: scale(0.94) translateY(16px); }
          to   { opacity:1; transform: scale(1) translateY(0); }
        }
        .admin-blog-prose {
          color: #374151; font-size: 15px; line-height: 1.85;
          overflow-wrap: break-word; max-width: 100%;
          text-align: justify;
        }
        .admin-blog-prose p { margin: 0 0 14px; text-align: justify; }
        .admin-blog-prose ul { list-style: disc; padding-left: 22px; margin: 0 0 14px; }
        .admin-blog-prose ol { list-style: decimal; padding-left: 22px; margin: 0 0 14px; }
        .admin-blog-prose li { margin-bottom: 6px; }
        .admin-blog-prose strong, .admin-blog-prose b { font-weight: 700; color: #111827; }
        .admin-blog-prose em, .admin-blog-prose i { font-style: italic; }
        .admin-blog-prose h1, .admin-blog-prose h2, .admin-blog-prose h3, .admin-blog-prose h4 {
          font-weight: 700; color: #111827; margin: 18px 0 8px; line-height: 1.3;
        }
        .admin-blog-prose h2 { font-size: 18px; }
        .admin-blog-prose h3 { font-size: 16px; }
        .admin-blog-prose a { color: #16a34a; text-decoration: underline; word-break: break-all; }
        .admin-blog-prose blockquote {
          border-left: 3px solid #16a34a; padding-left: 14px;
          color: #6b7280; font-style: italic; margin: 12px 0;
        }
        .admin-blog-prose img { max-width: 100%; height: auto; border-radius: 8px; margin: 10px 0; }
        .admin-blog-prose table { max-width: 100%; display: block; overflow-x: auto; }

        .modal-close-btn {
          position: absolute; top: 14px; right: 14px;
          width: 36px; height: 36px; border-radius: 50%;
          background: rgba(17,24,39,0.55);
          border: 2px solid rgba(255,255,255,0.55);
          backdrop-filter: blur(8px);
          box-shadow: 0 2px 10px rgba(0,0,0,0.25);
          color: white; cursor: pointer;
          display: flex; align-items: center; justify-content: center;
          transition: background 0.2s, transform 0.2s;
        }
        .modal-close-btn:hover { background: rgba(17,24,39,0.8); transform: scale(1.06); }
      `}</style>

      <div
        className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto"
        style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(10px)", padding: "24px 16px" }}
        onClick={handleBackdrop}
      >
        <div
          className="bg-white flex flex-col w-full"
          style={{
            maxWidth: "760px",
            borderRadius: "28px",
            boxShadow: "0 40px 100px rgba(0,0,0,0.4)",
            margin: "auto",
            overflow: "hidden",
            boxSizing: "border-box",
            animation: "popIn 0.25s cubic-bezier(0.34,1.56,0.64,1) both",
          }}
        >
          {/* Image hero — clean, no text overlay */}
          <div style={{ position: "relative", paddingBottom: "36%", background: "#f3f4f6", flexShrink: 0 }}>
            <img
              src={blog.image?.url}
              alt={blog.title}
              onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&q=80"; }}
              style={{
                position: "absolute", inset: 0,
                width: "100%", height: "100%",
                objectFit: "cover", objectPosition: "center center",
              }}
            />
            <button onClick={onClose} className="modal-close-btn">
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Body */}
          <div style={{ padding: "20px 28px 24px", boxSizing: "border-box", overflowX: "hidden" }}>
            {/* Tags */}
            <div className="flex flex-wrap gap-1.5 mb-3">
              {tags.map((t, i) => <TagPill key={i} tag={t} />)}
            </div>

            {/* Title */}
            <h2 style={{
              margin: 0, fontSize: "clamp(20px, 3.2vw, 26px)", fontWeight: "800",
              color: "#111827", lineHeight: "1.3",
              fontFamily: "'Lora', Georgia, serif",
              overflowWrap: "break-word",
            }}>{blog.title}</h2>

            {/* Date */}
            <p style={{ margin: "8px 0 0", fontSize: "12px", color: "#9ca3af" }}>
              {new Date(blog.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
            </p>

            <div style={{ height: "1px", background: "linear-gradient(to right, #f0fdf4, #dcfce7, #f0fdf4)", margin: "16px 0" }} />

            {/* Full description */}
            <div
              className="admin-blog-prose"
              dangerouslySetInnerHTML={{ __html: blog.description || "<p>No description available.</p>" }}
            />

            <div style={{ height: "1px", background: "linear-gradient(to right, #f0fdf4, #dcfce7, #f0fdf4)", margin: "20px 0" }} />

            {/* Stats row */}
            <div className="flex items-center gap-3 flex-wrap">
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-red-50 text-red-500 font-semibold text-sm">
                <Heart className="w-4 h-4 fill-red-500" /> {blog.likesCount || 0} Likes
              </span>
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gray-50 text-gray-600 font-semibold text-sm">
                <CalendarDays className="w-4 h-4" />
                {new Date(blog.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
              </span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

// ─── Delete Confirm Modal ─────────────────────────────────────────────────────
function DeleteModal({ blog, onConfirm, onCancel, loading }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" style={{ backdropFilter: "blur(4px)" }}>
      <div className="bg-white rounded-2xl shadow-xl p-6 w-80 text-center" style={{ animation: "popIn 0.2s ease both" }}>
        <div className="w-14 h-14 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-3">
          <Trash2 className="w-6 h-6 text-red-500" />
        </div>
        <h3 className="text-lg font-bold text-gray-800 mb-2">Delete Blog?</h3>
        <p className="text-sm text-gray-500 mb-5 line-clamp-2">"{blog.title}"</p>
        <div className="flex gap-3">
          <button onClick={onCancel} className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-xl font-semibold hover:bg-gray-200 transition text-sm">Cancel</button>
          <button onClick={onConfirm} disabled={loading} className="flex-1 px-4 py-2 bg-red-500 text-white rounded-xl font-semibold hover:bg-red-600 transition text-sm disabled:opacity-50">
            {loading ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main Admin Blogs Page ────────────────────────────────────────────────────
export default function Blogs() {
  const navigate = useNavigate();
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const blogsPerPage = 6;
  const [selectedBlog, setSelectedBlog] = useState(null); // delete
  const [viewBlog, setViewBlog] = useState(null);

  useEffect(() => { fetchBlogs(); }, []);

  const fetchBlogs = async () => {
    setLoading(true);
    try {
      const res = await API.get("/api/blogs");
      setBlogs(res.data.blogs || []);
    } catch { toast.error("Failed to fetch blogs"); }
    finally { setLoading(false); }
  };

  const handleDelete = async () => {
    setLoading(true);
    try {
      await API.delete(`/api/blogs/admin/delete-blog/${selectedBlog._id}`);
      toast.success("Blog deleted");
      fetchBlogs();
      setSelectedBlog(null);
    } catch (e) { toast.error(e.response?.data?.message || "Delete failed"); }
    finally { setLoading(false); }
  };

  // ── Analytics derived from blogs ──────────────────────────────────────────
  const analytics = useMemo(() => {
    const totalLikes = blogs.reduce((s, b) => s + (b.likesCount || 0), 0);
    const avgLikes = blogs.length ? (totalLikes / blogs.length).toFixed(1) : 0;

    const topBlog = blogs.length ? [...blogs].sort((a, b) => (b.likesCount || 0) - (a.likesCount || 0))[0] : null;

    const tagFreq = {};
    blogs.forEach((b) => parseTags(b.tags).forEach((t) => { tagFreq[t] = (tagFreq[t] || 0) + 1; }));
    const topTags = Object.entries(tagFreq).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([label, value]) => ({ label, value }));

    const monthMap = {};
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = d.toLocaleString("en", { month: "short" });
      monthMap[key] = 0;
    }
    blogs.forEach((b) => {
      const d = new Date(b.createdAt);
      const key = d.toLocaleString("en", { month: "short" });
      if (key in monthMap) monthMap[key]++;
    });
    const monthlyData = Object.entries(monthMap).map(([label, value]) => ({ label, value }));

    const thisMonth = blogs.filter((b) => {
      const d = new Date(b.createdAt);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    }).length;

    return { totalLikes, avgLikes, topBlog, topTags, monthlyData, thisMonth };
  }, [blogs]);

  // ── Filter + Paginate ────────────────────────────────────────────────────
  const filtered = blogs.filter((b) => {
    const q = search.toLowerCase();
    return b.title.toLowerCase().includes(q) || parseTags(b.tags).some((t) => t.includes(q));
  });
  const totalPages = Math.ceil(filtered.length / blogsPerPage);
  const paginated = filtered.slice((currentPage - 1) * blogsPerPage, currentPage * blogsPerPage);

  return (
    <div className="p-6 max-w-full" style={{ fontFamily: "'DM Sans', 'Segoe UI', sans-serif" }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Lora:wght@700;800&display=swap" rel="stylesheet" />

      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Blog Management</h2>
          <p className="text-sm text-gray-500 mt-0.5">{blogs.length} articles published</p>
        </div>
        <button
          onClick={() => navigate("/create-blog")}
          className="inline-flex items-center gap-2 bg-green-600 text-white px-5 py-2.5 rounded-xl font-semibold text-sm hover:bg-green-700 transition shadow-md shadow-green-200"
        >
          <Plus className="w-4 h-4" /> Create Blog
        </button>
      </div>

      {/* ── Analytics Section ── */}
      <div className="mb-8">
        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Analytics Overview</h3>

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-4">
          <AnalyticsCard
            label="Total Blogs" value={blogs.length} icon={FileText}
            sub="All published articles" iconBg="#f0fdf4" iconColor="#16a34a"
          />
          <AnalyticsCard
            label="Total Likes" value={analytics.totalLikes} icon={Heart}
            sub="Across all blogs" iconBg="#fef2f2" iconColor="#ef4444"
          />
          <AnalyticsCard
            label="Avg. Likes" value={analytics.avgLikes} icon={TrendingUp}
            sub="Per article" iconBg="#fffbeb" iconColor="#f59e0b"
          />
          <AnalyticsCard
            label="This Month" value={analytics.thisMonth} icon={CalendarDays}
            sub="Articles published" iconBg="#eff6ff" iconColor="#3b82f6"
          />
          <AnalyticsCard
            label="Top Blog"
            value={`❤ ${analytics.topBlog?.likesCount || 0}`}
            icon={Award}
            sub={analytics.topBlog ? analytics.topBlog.title.slice(0, 26) + "…" : "No blogs yet"}
            iconBg="#f5f3ff" iconColor="#8b5cf6"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <MiniBarChart data={analytics.monthlyData} label="Posts per Month (last 6 months)" />
          <TagDistribution data={analytics.topTags.length ? analytics.topTags : [{ label: "—", value: 0 }]} />
        </div>
      </div>

      {/* ── Search ── */}
      <div className="relative mb-5 w-full sm:w-80">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
        <input
          type="text"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
          placeholder="Search by title or tag..."
          className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-green-400 bg-white"
        />
      </div>

      {/* ── Table ── */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">Blog</th>
                <th className="text-left px-4 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden md:table-cell">Tags</th>
                <th className="text-center px-4 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">Likes</th>
                <th className="text-center px-4 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden sm:table-cell">Date</th>
                <th className="text-center px-4 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {paginated.map((blog) => {
                const tags = parseTags(blog.tags);
                return (
                  <tr key={blog._id} className="hover:bg-green-50/30 transition-colors">
                    {/* Blog title + image */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="relative w-14 h-10 rounded-lg overflow-hidden flex-shrink-0 bg-gray-100">
                          <img
                            src={blog.image?.url}
                            alt={blog.title}
                            className="absolute inset-0 w-full h-full object-cover"
                            loading="lazy"
                            onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=200&q=60"; }}
                          />
                        </div>
                        <span className="font-semibold text-gray-800 text-[13px] line-clamp-2 max-w-[180px]">{blog.title}</span>
                      </div>
                    </td>

                    {/* Tags */}
                    <td className="px-4 py-4 hidden md:table-cell">
                      <div className="flex flex-wrap gap-1">
                        {tags.slice(0, 3).map((t, i) => <TagPill key={i} tag={t} />)}
                        {tags.length > 3 && <span className="text-xs text-gray-400">+{tags.length - 3}</span>}
                      </div>
                    </td>

                    {/* Likes */}
                    <td className="px-4 py-4 text-center">
                      <span className="inline-flex items-center gap-1 text-sm font-semibold text-red-500">
                        <Heart className="w-3.5 h-3.5 fill-red-500" /> {blog.likesCount || 0}
                      </span>
                    </td>

                    {/* Date */}
                    <td className="px-4 py-4 text-center text-xs text-gray-500 hidden sm:table-cell">
                      {new Date(blog.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    </td>

                    {/* Actions — icon buttons */}
                    <td className="px-4 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => setViewBlog(blog)}
                          title="View"
                          className="w-8 h-8 flex items-center justify-center rounded-lg bg-violet-50 text-violet-600 hover:bg-violet-500 hover:text-white transition"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => navigate(`/edit-blog/${blog._id}`)}
                          title="Edit"
                          className="w-8 h-8 flex items-center justify-center rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-500 hover:text-white transition"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setSelectedBlog(blog)}
                          title="Delete"
                          className="w-8 h-8 flex items-center justify-center rounded-lg bg-red-50 text-red-500 hover:bg-red-500 hover:text-white transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {paginated.length === 0 && (
                <tr>
                  <td colSpan="5" className="py-16 text-center text-gray-400 text-sm">
                    {loading ? "Loading..." : "No blogs found"}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-2 px-5 py-4 border-t border-gray-100">
            <button
              onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
              disabled={currentPage === 1}
              className="px-3 py-1.5 rounded-lg text-sm font-medium bg-gray-100 text-gray-600 hover:bg-gray-200 disabled:opacity-40 transition"
            >← Prev</button>
            {[...Array(totalPages)].map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentPage(i + 1)}
                className={`w-8 h-8 rounded-lg text-sm font-semibold transition ${currentPage === i + 1 ? "bg-green-600 text-white shadow-md shadow-green-200" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}
              >{i + 1}</button>
            ))}
            <button
              onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="px-3 py-1.5 rounded-lg text-sm font-medium bg-gray-100 text-gray-600 hover:bg-gray-200 disabled:opacity-40 transition"
            >Next →</button>
          </div>
        )}
      </div>

      {/* Modals */}
      {viewBlog && <ViewModal blog={viewBlog} onClose={() => setViewBlog(null)} />}
      {selectedBlog && (
        <DeleteModal
          blog={selectedBlog}
          onConfirm={handleDelete}
          onCancel={() => setSelectedBlog(null)}
          loading={loading}
        />
      )}

      {/* Full-page loader */}
      {loading && !blogs.length && (
        <div className="fixed inset-0 bg-white/70 flex items-center justify-center z-40">
          <div className="flex gap-2">
            {[0, 1, 2].map((i) => (
              <div key={i} className="w-2.5 h-2.5 rounded-full bg-green-500 animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}