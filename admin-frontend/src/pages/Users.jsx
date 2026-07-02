import React, { useState, useEffect } from "react";
import API from "../api/api";
import { toast } from "react-toastify";

export default function Users() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedUser, setSelectedUser] = useState(null);
  const [modalType, setModalType] = useState("");
  const [loading, setLoading] = useState(false);

  const usersPerPage = 5;

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await API.get("/api/admin/users");
      setUsers(res.data);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to fetch users");
    } finally {
      setLoading(false);
    }
  };

  // 🔍 Filter
  const filteredUsers = users.filter(
    (user) =>
      user.name.toLowerCase().includes(search.toLowerCase()) ||
      user.email.toLowerCase().includes(search.toLowerCase())
  );

  // 📄 Pagination
  const indexOfLastUser = currentPage * usersPerPage;
  const indexOfFirstUser = indexOfLastUser - usersPerPage;
  const currentUsers = filteredUsers.slice(indexOfFirstUser, indexOfLastUser);
  const totalPages = Math.ceil(filteredUsers.length / usersPerPage);

  // 🗑 DELETE
  const handleDelete = async () => {
    setLoading(true);
    try {
      await API.delete(`/api/admin/users/${selectedUser._id}`);
      toast.success("User deleted successfully ✅");
      fetchUsers();
      closeModal();
    } catch (error) {
      toast.error(error.response?.data?.message || "Delete failed");
    } finally {
      setLoading(false);
    }
  };

  // 🔁 TOGGLE
  const handleToggleStatus = async () => {
    setLoading(true);
    try {
      if (selectedUser.isActive) {
        await API.patch(`/api/admin/users/deactivate/${selectedUser._id}`);
        toast.info("User deactivated");
      } else {
        await API.patch(`/api/admin/users/activate/${selectedUser._id}`);
        toast.success("User activated");
      }

      fetchUsers();
      closeModal();
    } catch (error) {
      toast.error(error.response?.data?.message || "Action failed");
    } finally {
      setLoading(false);
    }
  };

  const openModal = (user, type) => {
    setSelectedUser(user);
    setModalType(type);
  };

  const closeModal = () => {
    setSelectedUser(null);
    setModalType("");
  };

  return (
    <div className="p-6 relative">
      <h2 className="text-2xl font-bold mb-6 text-green-700">
        User Management
      </h2>

      {/* 🔍 Search */}
      <input
        type="text"
        placeholder="Search by name or email..."
        className="mb-4 px-4 py-2 border rounded-lg w-full md:w-1/3"
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setCurrentPage(1);
        }}
      />

      {/* 📊 Table */}
      <div className="bg-white shadow-lg rounded-lg overflow-x-auto">
        <table className="w-full text-sm text-center">
          <thead className="bg-green-600 text-white">
            <tr>
              <th className="px-4 py-3">ID</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>

          <tbody>
            {currentUsers.map((user) => (
              <tr key={user._id} className="border-b hover:bg-gray-50">
                <td className="px-4 py-3 text-xs">
                  {user._id.slice(0, 8)}...
                </td>
                <td className="px-4 py-3">{user.name}</td>
                <td className="px-4 py-3">{user.email}</td>
                <td className="px-4 py-3 capitalize">{user.role}</td>

                <td className="px-4 py-3">
                  <span
                    className={`px-2 py-1 text-xs rounded text-white ${
                      user.isActive ? "bg-green-500" : "bg-gray-400"
                    }`}
                  >
                    {user.isActive ? "Active" : "Inactive"}
                  </span>
                </td>

                <td className="px-4 py-3 space-x-2">
                  <button
                    onClick={() => openModal(user, "toggle")}
                    className={`px-3 py-1 text-sm text-white rounded ${
                      user.isActive
                        ? "bg-yellow-500"
                        : "bg-green-500"
                    }`}
                  >
                    {user.isActive ? "Deactivate" : "Activate"}
                  </button>

                  <button
                    onClick={() => openModal(user, "delete")}
                    className="px-3 py-1 text-sm bg-red-500 text-white rounded"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}

            {filteredUsers.length === 0 && (
              <tr>
                <td colSpan="6" className="py-6 text-gray-500">
                  No users found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* 📄 Pagination */}
      <div className="flex justify-center mt-4 gap-2">
        {[...Array(totalPages)].map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrentPage(i + 1)}
            className={`px-3 py-1 rounded ${
              currentPage === i + 1
                ? "bg-green-600 text-white"
                : "bg-gray-200"
            }`}
          >
            {i + 1}
          </button>
        ))}
      </div>

      {/* 🎨 Modal */}
      {selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center">
          <div className="bg-white p-6 rounded-lg shadow-lg w-80 text-center">
            <h3 className="text-lg font-semibold mb-4">
              {modalType === "delete"
                ? "Delete User?"
                : "Change Status?"}
            </h3>

            <div className="flex justify-center gap-4">
              <button
                onClick={closeModal}
                className="px-4 py-2 bg-gray-300 rounded"
              >
                Cancel
              </button>

              <button
                onClick={
                  modalType === "delete"
                    ? handleDelete
                    : handleToggleStatus
                }
                className="px-4 py-2 bg-red-500 text-white rounded"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ⏳ LOADER */}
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