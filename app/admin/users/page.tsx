"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { API_URL } from "@/lib/api";

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
}

export default function UserList() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios
      .get(`${API_URL}/users`, { withCredentials: true })
      .then((res) => {
        setUsers(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const toggleBan = async (id: number, isActive: boolean) => {
    let reason = "";
    if (isActive) { // Đang hoạt động -> Chuẩn bị khóa
      const inputReason = prompt("Nhập lý do khóa tài khoản này:");
      if (inputReason === null) return; // Bấm Cancel
      reason = inputReason.trim() || "Vi phạm quy định của hệ thống";
    } else {
      if (!confirm("Bạn có chắc muốn mở khóa cho tài khoản này?")) return;
    }

    try {
      await axios.put(
        `${API_URL}/users/${id}/ban`,
        { isActive: !isActive, reason },
        { withCredentials: true }
      );

      setUsers((prev) =>
        prev.map((u) =>
          u.id === id ? { ...u, isActive: !isActive } : u
        )
      );
    } catch (err) {
      console.error(err);
      alert("❌ Lỗi khi cập nhật trạng thái");
    }
  };
  console.log(users);



  if (loading) return <p>Đang tải...</p>;

  return (
    <div className="bg-[#121212] border border-gray-800 rounded-2xl overflow-hidden">
      <table className="w-full table-fixed text-left">
        {/* HEADER */}
        <thead className="border-b border-gray-800 text-gray-400 text-sm">
          <tr>
            <th className="p-4 w-[20%]">Tên</th>
            <th className="p-4 w-[30%]">Email</th>
            <th className="p-4 w-[15%]">Role</th>
            <th className="p-4 w-[15%]">Trạng thái</th>
            <th className="p-4 w-[20%] text-right">Hành động</th>
          </tr>
        </thead>

        {/* BODY */}
        <tbody className="divide-y divide-gray-800">
          {users.map((user) => (
            <tr key={user.id} className="hover:bg-white/[0.02]">
              <td className="p-4 font-medium text-gray-200 truncate">
                {user.name}
              </td>

              <td className="p-4 text-gray-400 truncate">
                {user.email}
              </td>

              <td className="p-4">
                <span
                  className={`px-2 py-1 rounded text-xs ${user.role === "admin"
                    ? "bg-purple-600"
                    : "bg-gray-600"
                    }`}
                >
                  {user.role}
                </span>
              </td>

              <td className="p-4">
                <span
                  className={`px-2 py-1 rounded text-xs ${user.isActive
                    ? "bg-green-600"
                    : "bg-red-600"
                    }`}
                >
                  {user.isActive ? "Hoạt đồng" : "Đã cấm"}
                </span>
              </td>

              <td className="p-4 text-right">
                <button
                  onClick={() => toggleBan(user.id, user.isActive)}
                  className="bg-red-600 hover:bg-red-500 px-3 py-1 rounded text-sm"
                >
                  {user.isActive ? "Khóa" : "Mở"}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {users.length === 0 && (
        <div className="p-6 text-center text-gray-500">
          Không có user nào
        </div>
      )}
    </div>
  );
}