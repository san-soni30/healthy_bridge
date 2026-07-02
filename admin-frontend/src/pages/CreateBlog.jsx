import React, { useState, useEffect } from "react";
import API from "../api/api";
import { toast } from "react-toastify";
import { useNavigate, useParams } from "react-router-dom";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";

export default function CreateBlog() {
   const navigate = useNavigate();
   const { id } = useParams(); // 🆕 detect edit mode

   const [form, setForm] = useState({
      title: "",
      description: "",
      tags: "",
   });

   const [image, setImage] = useState(null);
   const [preview, setPreview] = useState(null);
   const [loading, setLoading] = useState(false);
const [dragActive, setDragActive] = useState(false);
   // 🆕 FETCH BLOG (EDIT MODE)
   useEffect(() => {
      if (id) fetchBlog();
   }, [id]);

   const fetchBlog = async () => {
      setLoading(true);
      try {
         const res = await API.get("/api/blogs");
         const blog = res.data.blogs.find((b) => b._id === id);

         if (!blog) return toast.error("Blog not found");

         setForm({
            title: blog.title,
            description: blog.description,
            tags: blog.tags.join(", "),
         });

         setPreview(blog.image?.url);
      } catch (error) {
         toast.error("Failed to load blog");
      } finally {
         setLoading(false);
      }
   };

   // 📝 Handle Input
   const handleChange = (e) => {
      setForm({ ...form, [e.target.name]: e.target.value });
   };

   // 🖼 Image
   const handleImageChange = (e) => {
      const file = e.target.files[0];
      setImage(file);
      setPreview(URL.createObjectURL(file));
   };

   // 🚀 SUBMIT (CREATE + UPDATE)
   const handleSubmit = async (e) => {
      e.preventDefault();

      const formData = new FormData();
      formData.append("title", form.title);
      formData.append("description", form.description);
      formData.append(
         "tags",
         form.tags.split(",").map((t) => t.trim())
      );

      if (image) {
         formData.append("image", image);
      }

      setLoading(true);
      try {
         if (id) {
            // ✏️ UPDATE
            await API.put(`/api/blogs/admin/update-blog/${id}`, formData, {
               headers: {
                  "Content-Type": "multipart/form-data",
               },
            });
            toast.success("Blog updated ✅");

            setTimeout(() => {
               navigate("/blogs");
            }, 1000);
         } else {
            // ➕ CREATE
            await API.post("/api/blogs/admin/create-blog", formData);
            toast.success("Blog created ✅");
         }

         navigate("/blogs");
      } catch (error) {
         toast.error(error.response?.data?.message || "Action failed");
      } finally {
         setLoading(false);
      }
   };

   return (
      <div className="p-6 max-w-2xl mx-auto">
         <h2 className="text-2xl font-bold mb-6 text-green-700">
            {id ? "Edit Blog" : "Create Blog"}
         </h2>

         <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow space-y-4">

            <input
               type="text"
               name="title"
               placeholder="Blog Title"
               className="w-full px-4 py-2 border rounded-lg"
               value={form.title}
               onChange={handleChange}
               required
            />

            <ReactQuill
  value={form.description}
  onChange={(value) =>
    setForm({ ...form, description: value })
  }
/>

            <input
               type="text"
               name="tags"
               placeholder="Tags (comma separated)"
               className="w-full px-4 py-2 border rounded-lg"
               value={form.tags}
               onChange={handleChange}
            />

            <div
  className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition ${
    dragActive ? "border-green-500 bg-green-50" : "border-gray-300"
  }`}
  onDragOver={(e) => {
    e.preventDefault();
    setDragActive(true);
  }}
  onDragLeave={() => setDragActive(false)}
  onDrop={(e) => {
    e.preventDefault();
    setDragActive(false);

    const file = e.dataTransfer.files[0];
    setImage(file);
    setPreview(URL.createObjectURL(file));
  }}
>
  <p className="text-gray-500">
    Drag & Drop Image here or click to upload
  </p>

  <input
    type="file"
    accept="image/*"
    className="hidden"
    onChange={handleImageChange}
    id="fileUpload"
  />

  <label htmlFor="fileUpload" className="cursor-pointer text-green-600">
    Browse File
  </label>
</div>

            {preview && (
               <img src={preview} alt="" className="w-full h-48 object-cover rounded" />
            )}

            <button className="w-full bg-green-600 text-white py-2 rounded-lg">
               {id ? "Update Blog" : "Create Blog"}
            </button>
         </form>
      </div>
   );
}     