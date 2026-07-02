import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";

const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

const parseTags = (tags) => {
  if (!tags || tags.length === 0) return [];
  return tags
    .flatMap((t) => t.split(","))
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean);
};

// ─── Blog Detail Modal ────────────────────────────────────────────────────────
function BlogModal({ post, onClose, token }) {
  const [likesCount, setLikesCount] = useState(post.likesCount || 0);
  const [liked, setLiked] = useState(false);
  const [copied, setCopied] = useState(false);
  const tags = parseTags(post.tags);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  const handleBackdrop = (e) => { if (e.target === e.currentTarget) onClose(); };

  const handleLike = async () => {
    if (!token) { alert("Please login to like blogs."); return; }
    try {
      const res = await fetch(`${API_BASE_URL}/api/blogs/like/${post._id}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setLikesCount(data.likesCount);
      setLiked((prev) => !prev);
    } catch { alert("Failed to toggle like."); }
  };

  const handleShare = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) { await navigator.share({ title: post.title, url }); }
      else { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2500); }
    } catch { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2500); }
  };

  return (
    <>
      <style>{`
        @keyframes backdropIn { from{opacity:0} to{opacity:1} }
        @keyframes modalUp {
          from { opacity:0; transform: translateY(30px) scale(0.96); }
          to   { opacity:1; transform: translateY(0) scale(1); }
        }
        .blog-modal-bd  { animation: backdropIn 0.2s ease both; }
        .blog-modal-box { animation: modalUp 0.3s cubic-bezier(0.22,1,0.36,1) both; }

        /* ── HTML content rendered from description ── */
        .blog-prose {
          color: #374151; font-size: 15px; line-height: 1.85;
  overflow-wrap: break-word; max-width: 100%;
  text-align: justify;
        }
        .blog-prose p  { margin: 0 0 14px; }
        .blog-prose ul { list-style: disc;   padding-left: 22px; margin: 0 0 14px; }
        .blog-prose ol { list-style: decimal; padding-left: 22px; margin: 0 0 14px; }
        .blog-prose li { margin-bottom: 6px; }
        .blog-prose strong, .blog-prose b { font-weight: 700; color: #111827; }
        .blog-prose em, .blog-prose i { font-style: italic; }
        .blog-prose h1,.blog-prose h2,.blog-prose h3,.blog-prose h4 {
          font-weight: 700; color: #111827; margin: 18px 0 8px; line-height: 1.3;
        }
        .blog-prose h2 { font-size: 18px; }
        .blog-prose h3 { font-size: 16px; }
        .blog-prose a  { color: #16a34a; text-decoration: underline; word-break: break-all; }
        .blog-prose blockquote {
          border-left: 3px solid #16a34a; padding-left: 14px;
          color: #6b7280; font-style: italic; margin: 12px 0;
        }
        .blog-prose img { max-width: 100%; height: auto; border-radius: 8px; margin: 10px 0; }
        .blog-prose table { max-width: 100%; display: block; overflow-x: auto; }

        /* ── Like button states ── */
        .like-btn {
          display: flex; align-items: center; gap: 8px;
          padding: 11px 24px; border-radius: 50px;
          font-size: 14px; font-weight: 700; cursor: pointer;
          transition: all 0.2s ease; border: 2px solid transparent;
          font-family: 'DM Sans', sans-serif;
        }
        .like-btn.idle {
          background: #fff; color: #6b7280;
          border-color: #e5e7eb;
          box-shadow: 0 1px 4px rgba(0,0,0,0.07);
        }
        .like-btn.idle:hover {
          background: #fff1f2; color: #ef4444; border-color: #fca5a5;
          box-shadow: 0 4px 12px rgba(239,68,68,0.15);
          transform: translateY(-1px);
        }
        .like-btn.active {
          background: linear-gradient(135deg,#ef4444,#f97316);
          color: white; border-color: transparent;
          box-shadow: 0 6px 20px rgba(239,68,68,0.35);
          transform: translateY(-1px);
        }

        /* ── Share button ── */
        .share-btn {
          display: flex; align-items: center; gap: 8px;
          padding: 11px 24px; border-radius: 50px;
          font-size: 14px; font-weight: 700; cursor: pointer;
          transition: all 0.2s ease;
          font-family: 'DM Sans', sans-serif;
          background: #fff; color: #374151;
          border: 2px solid #e5e7eb;
          box-shadow: 0 1px 4px rgba(0,0,0,0.07);
        }
        .share-btn:hover {
          background: #f0fdf4; color: #15803d; border-color: #86efac;
          box-shadow: 0 4px 12px rgba(22,163,74,0.15);
          transform: translateY(-1px);
        }
        .share-btn.copied {
          background: #f0fdf4; color: #15803d; border-color: #4ade80;
          box-shadow: 0 4px 12px rgba(22,163,74,0.2);
        }

        /* ── Close button (works on any image) ── */
        .modal-close-btn {
          position: absolute; top: 14px; right: 14px;
          width: 36px; height: 36px; border-radius: 50%;
          background: rgba(17,24,39,0.55);
          border: 2px solid rgba(255,255,255,0.55);
          backdrop-filter: blur(8px);
          box-shadow: 0 2px 10px rgba(0,0,0,0.25);
          color: white; font-size: 14px; font-weight: 800;
          cursor: pointer; display: flex; align-items: center; justify-content: center;
          transition: background 0.2s, transform 0.2s;
        }
        .modal-close-btn:hover {
          background: rgba(17,24,39,0.8);
          transform: scale(1.06);
        }
      `}</style>

      <div
        className="blog-modal-bd fixed inset-0 z-50 flex items-start justify-center overflow-y-auto"
        style={{ background: "rgba(0,0,0,0.75)", backdropFilter: "blur(12px)", padding: "24px 16px" }}
        onClick={handleBackdrop}
      >
        <div
          className="blog-modal-box bg-white flex flex-col w-full"
          style={{
             maxWidth: "760px",        // was 680 → a bit wider
    borderRadius: "28px",
    boxShadow: "0 40px 100px rgba(0,0,0,0.4)",
    margin: "auto",
    overflow: "hidden",
    boxSizing: "border-box",
          }}
        >
          {/* ── Image hero — clean, no text overlay ── */}
          <div style={{ position: "relative", paddingBottom: "36%", background: "#f3f4f6", flexShrink: 0 }}>
            <img
              src={post.image?.url}
              alt={post.title}
              onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800&q=80"; }}
              style={{
                position: "absolute", inset: 0,
                width: "100%", height: "100%",
                objectFit: "cover", objectPosition: "center center",
              }}
            />

            {/* Close button */}
            <button onClick={onClose} className="modal-close-btn">✕</button>
          </div>

          {/* ── Body ── */}
          <div style={{ padding: "20px 28px 24px", boxSizing: "border-box", overflowX: "hidden" }}>
            {/* Tags */}
            <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "12px" }}>
              {tags.map((tag, i) => (
                <span key={i} style={{
                  padding: "4px 12px", fontSize: "11px", fontWeight: "700",
                  background: "#dcfce7", color: "#15803d",
                  borderRadius: "20px",
                  textTransform: "uppercase", letterSpacing: "0.05em",
                  fontFamily: "'DM Sans', sans-serif",
                }}>{tag}</span>
              ))}
            </div>

            {/* Title */}
            <h2 style={{
              margin: 0, fontSize: "clamp(20px, 3.2vw, 26px)", fontWeight: "800",
              color: "#111827", lineHeight: "1.3",
              fontFamily: "'Lora', Georgia, serif",
              overflowWrap: "break-word", wordBreak: "break-word",
            }}>{post.title}</h2>

            {/* Date */}
            <p style={{ margin: "8px 0 0", fontSize: "12px", color: "#9ca3af", fontFamily: "sans-serif" }}>
              {new Date(post.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
            </p>

            {/* Divider */}
            <div style={{ height: "1px", background: "linear-gradient(to right, #f0fdf4, #dcfce7, #f0fdf4)", margin: "18px 0 20px" }} />

            {/* Description — rendered as HTML, not plain text */}
            <div
              className="blog-prose"
              dangerouslySetInnerHTML={{ __html: post.description || "<p>No description available.</p>" }}
            />

            {/* Divider */}
            <div style={{ height: "1px", background: "linear-gradient(to right, #f0fdf4, #dcfce7, #f0fdf4)", margin: "20px 0" }} />

            {/* Like + Share */}
            <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", alignItems: "center" }}>
              <button
                onClick={handleLike}
                className={`like-btn ${liked ? "active" : "idle"}`}
              >
                <span style={{ fontSize: "17px", lineHeight: 1 }}>{liked ? "❤️" : "🤍"}</span>
                <span>{likesCount} {likesCount === 1 ? "Like" : "Likes"}</span>
              </button>

              <button
                onClick={handleShare}
                className={`share-btn ${copied ? "copied" : ""}`}
              >
                <span style={{ fontSize: "17px", lineHeight: 1 }}>{copied ? "✅" : "🔗"}</span>
                <span>{copied ? "Link Copied!" : "Share"}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}


// ─── Card Skeleton ────────────────────────────────────────────────────────────
function CardSkeleton() {
  return (
    <div className="bg-white rounded-3xl overflow-hidden animate-pulse" style={{ border: "1px solid #f0fdf4", boxShadow: "0 4px 16px rgba(0,0,0,0.05)" }}>
      <div style={{ paddingBottom: "58%", background: "#e5e7eb" }} />
      <div className="p-5 space-y-3">
        <div className="flex gap-2">
          <div className="h-5 w-16 bg-green-100 rounded-full" />
          <div className="h-5 w-12 bg-green-100 rounded-full" />
        </div>
        <div className="h-4 bg-gray-200 rounded-full w-11/12" />
        <div className="h-4 bg-gray-200 rounded-full w-3/4" />
        <div className="h-3 bg-gray-100 rounded-full w-full" />
        <div className="h-3 bg-gray-100 rounded-full w-5/6" />
      </div>
    </div>
  );
}

// ─── Main Blog Component ──────────────────────────────────────────────────────
export default function Blog() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedTag, setSelectedTag] = useState("All");
  const [search, setSearch] = useState("");
  const [selectedPost, setSelectedPost] = useState(null);

  const token = user ? sessionStorage.getItem("token") : null;

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/blogs`);
        if (!res.ok) throw new Error("Failed to fetch blogs");
        const data = await res.json();
        setPosts(data.blogs || []);
      } catch (err) { setError(err.message); }
      finally { setLoading(false); }
    };
    fetchBlogs();
  }, []);

  const allTags = ["All", ...new Set(posts.flatMap((p) => parseTags(p.tags)))];

  const filteredPosts = posts.filter((post) => {
    const tags = parseTags(post.tags);
    const matchTag = selectedTag === "All" || tags.includes(selectedTag);
    const q = search.trim().toLowerCase();
    const matchSearch = !q || post.title.toLowerCase().includes(q) || tags.some((t) => t.includes(q));
    return matchTag && matchSearch;
  });

  return (
    <>
      <link href="https://fonts.googleapis.com/css2?family=Lora:wght@400;600;700;800&family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />

      <div style={{ fontFamily: "'DM Sans', sans-serif", background: "linear-gradient(180deg,#f0fdf4 0%,#fff 28%)" }}>
        <section id="blog" style={{ maxWidth: "1152px", margin: "0 auto", padding: "72px 24px 80px" }}>

          {/* ── Header ── */}
          <div style={{ textAlign: "center", marginBottom: "52px" }}>
            <span style={{
              display: "inline-flex", alignItems: "center", gap: "6px",
              padding: "6px 18px", borderRadius: "50px",
              background: "#dcfce7", color: "#15803d",
              fontSize: "12px", fontWeight: "700",
              letterSpacing: "0.07em", textTransform: "uppercase",
              marginBottom: "16px",
            }}>
              🌿 NutriFit Wellness Journal
            </span>
            <h3 style={{
              fontFamily: "'Lora', Georgia, serif",
              fontSize: "clamp(30px, 5vw, 46px)", fontWeight: "800",
              color: "#111827", lineHeight: "1.2", margin: "0 0 14px",
              letterSpacing: "-0.02em",
            }}>
              Healthy Living{" "}
              <span style={{ color: "#16a34a" }}>Insights & Tips</span>
            </h3>
            <p style={{ maxWidth: "480px", margin: "0 auto", color: "#6b7280", fontSize: "16px", lineHeight: "1.7" }}>
              Evidence-based nutrition advice, wellness strategies, and expert tips from our dietitians.
            </p>
            <div style={{ width: "48px", height: "4px", background: "linear-gradient(to right,#16a34a,#4ade80)", borderRadius: "4px", margin: "18px auto 0" }} />
          </div>

          {/* ── Search ── */}
          <div style={{ display: "flex", justifyContent: "center", marginBottom: "24px" }}>
            <div style={{ position: "relative", width: "100%", maxWidth: "500px" }}>
              <svg style={{ position: "absolute", left: "16px", top: "50%", transform: "translateY(-50%)", width: "16px", height: "16px", color: "#9ca3af", pointerEvents: "none" }}
                fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text" value={search} onChange={(e) => setSearch(e.target.value)}
                placeholder="Search articles by title or topic..."
                style={{
                  width: "100%", paddingLeft: "46px", paddingRight: search ? "40px" : "20px",
                  paddingTop: "13px", paddingBottom: "13px",
                  border: "2px solid #e5e7eb", borderRadius: "50px",
                  fontSize: "14px", color: "#374151", outline: "none",
                  background: "white", fontFamily: "'DM Sans', sans-serif",
                  boxSizing: "border-box", boxShadow: "0 2px 10px rgba(0,0,0,0.06)",
                  transition: "border-color 0.2s, box-shadow 0.2s",
                }}
                onFocus={(e) => { e.target.style.borderColor = "#4ade80"; e.target.style.boxShadow = "0 0 0 4px rgba(74,222,128,0.12)"; }}
                onBlur={(e) => { e.target.style.borderColor = "#e5e7eb"; e.target.style.boxShadow = "0 2px 10px rgba(0,0,0,0.06)"; }}
              />
              {search && (
                <button onClick={() => setSearch("")} style={{
                  position: "absolute", right: "14px", top: "50%", transform: "translateY(-50%)",
                  background: "none", border: "none", fontSize: "22px", color: "#9ca3af", cursor: "pointer",
                }}>×</button>
              )}
            </div>
          </div>

          {/* ── Tag Filters ── */}
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "10px", marginBottom: "48px" }}>
            {allTags.map((tag, i) => (
              <button key={i} onClick={() => setSelectedTag(tag)} style={{
                padding: "8px 20px", borderRadius: "50px", fontSize: "13px",
                fontWeight: "600", cursor: "pointer", transition: "all 0.2s ease",
                fontFamily: "'DM Sans', sans-serif", border: "2px solid",
                borderColor: selectedTag === tag ? "#16a34a" : "#e5e7eb",
                background: selectedTag === tag ? "#16a34a" : "white",
                color: selectedTag === tag ? "white" : "#6b7280",
                boxShadow: selectedTag === tag ? "0 4px 14px rgba(22,163,74,0.28)" : "0 1px 4px rgba(0,0,0,0.05)",
                transform: selectedTag === tag ? "translateY(-1px)" : "none",
              }}>
                {tag === "All" ? "✦ All" : `#${tag}`}
              </button>
            ))}
          </div>

          {/* ── Grid ── */}
          {loading ? (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(290px,1fr))", gap: "28px" }}>
              {[...Array(6)].map((_, i) => <CardSkeleton key={i} />)}
            </div>
          ) : error ? (
            <div style={{ textAlign: "center", padding: "64px 0", color: "#ef4444" }}>{error}</div>
          ) : filteredPosts.length === 0 ? (
            <div style={{ textAlign: "center", padding: "64px 0" }}>
              <p style={{ fontSize: "40px", marginBottom: "12px" }}>🌿</p>
              <p style={{ color: "#9ca3af" }}>No articles found{search ? ` for "${search}"` : ""}.</p>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(290px,1fr))", gap: "28px" }}>
              {filteredPosts.map((post, idx) => {
                const tags = parseTags(post.tags);
                return (
                  <article
                    key={post._id}
                    onClick={() => setSelectedPost(post)}
                    style={{
                      background: "white", borderRadius: "24px", overflow: "hidden",
                      border: "1px solid #f0fdf4", cursor: "pointer",
                      display: "flex", flexDirection: "column",
                      boxShadow: "0 4px 18px rgba(0,0,0,0.06)",
                      transition: "transform 0.28s ease, box-shadow 0.28s ease",
                      animation: `fadeUp 0.4s ease both`,
                      animationDelay: `${idx * 55}ms`,
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = "translateY(-6px)";
                      e.currentTarget.style.boxShadow = "0 20px 50px rgba(22,163,74,0.13), 0 8px 24px rgba(0,0,0,0.08)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = "translateY(0)";
                      e.currentTarget.style.boxShadow = "0 4px 18px rgba(0,0,0,0.06)";
                    }}
                  >
                    {/* Image — padding-bottom aspect ratio, always displays correctly */}
                    <div style={{ position: "relative", paddingBottom: "58%", background: "#f3f4f6", overflow: "hidden" }}>
                      <img
                        src={post.image?.url}
                        alt={post.title}
                        loading="lazy"
                        onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800&q=80"; }}
                        style={{
                          position: "absolute", inset: 0, width: "100%", height: "100%",
                          objectFit: "cover", objectPosition: "center center",
                          transition: "transform 0.5s ease",
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.transform = "scale(1.06)"}
                        onMouseLeave={(e) => e.currentTarget.style.transform = "scale(1)"}
                      />
                      <div style={{
                        position: "absolute", bottom: 0, left: 0, right: 0, height: "38%",
                        background: "linear-gradient(to top, rgba(0,0,0,0.3), transparent)",
                        pointerEvents: "none",
                      }} />
                      {/* Like badge */}
                      <div style={{
                        position: "absolute", top: "12px", right: "12px",
                        background: "rgba(255,255,255,0.93)", backdropFilter: "blur(6px)",
                        borderRadius: "50px", padding: "4px 11px",
                        fontSize: "12px", fontWeight: "700", color: "#374151",
                        boxShadow: "0 2px 10px rgba(0,0,0,0.12)",
                      }}>
                        ❤️ {post.likesCount || 0}
                      </div>
                    </div>

                    {/* Card body */}
                    <div style={{ padding: "18px 20px 20px", display: "flex", flexDirection: "column", flex: 1 }}>
                      {/* Tags */}
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "11px" }}>
                        {tags.slice(0, 3).map((tag, i) => (
                          <span key={i}
                            onClick={(e) => { e.stopPropagation(); setSelectedTag(tag); }}
                            style={{
                              padding: "3px 10px", fontSize: "11px", fontWeight: "700",
                              background: "#f0fdf4", color: "#15803d", borderRadius: "20px",
                              cursor: "pointer", letterSpacing: "0.04em", textTransform: "uppercase",
                              transition: "background 0.15s",
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.background = "#dcfce7"}
                            onMouseLeave={(e) => e.currentTarget.style.background = "#f0fdf4"}
                          >{tag}</span>
                        ))}
                      </div>

                      {/* Title */}
                      <h4 style={{
                        fontFamily: "'Lora', Georgia, serif", fontWeight: "700",
                        fontSize: "16px", lineHeight: "1.45", color: "#111827",
                        margin: "0 0 9px",
                        display: "-webkit-box", WebkitLineClamp: 2,
                        WebkitBoxOrient: "vertical", overflow: "hidden",
                        transition: "color 0.2s",
                      }}>
                        {post.title}
                      </h4>

                      {/* Description preview — strip HTML tags for card */}
                      <p style={{
                        fontSize: "13px", color: "#6b7280", lineHeight: "1.65",
                        margin: "0 0 16px", flex: 1,
                        display: "-webkit-box", WebkitLineClamp: 2,
                        WebkitBoxOrient: "vertical", overflow: "hidden",
                      }}>
                        {post.description
                          ? post.description.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim().slice(0, 110) + "…"
                          : "Read the full article to learn more."}
                      </p>

                      {/* Footer */}
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: "13px", borderTop: "1px solid #f3f4f6" }}>
                        <span style={{ fontSize: "11px", color: "#9ca3af" }}>
                          {new Date(post.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                        </span>
                        <span style={{
                          fontSize: "15px", fontWeight: "700", color: "#16a34a",
                          display: "flex", alignItems: "center", gap: "3px",
                          transition: "gap 0.2s",
                        }}>
                          Read more →
                        </span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {selectedPost && (
        <BlogModal post={selectedPost} onClose={() => setSelectedPost(null)} token={token} />
      )}

      <style>{`
        @keyframes fadeUp {
          from { opacity:0; transform:translateY(18px); }
          to   { opacity:1; transform:translateY(0); }
        }
      `}</style>
    </>
  );
}