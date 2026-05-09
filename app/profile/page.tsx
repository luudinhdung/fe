/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useUser } from "@/app/context/Usercontext";
import Header from "@/app/components/Header";
import { useRouter } from "next/navigation";
import axios from "axios";
import { useEffect, useState } from "react";

export default function Profile() {
  const { user, loading, setUser } = useUser();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState("profile");
  const [orders, setOrders] = useState([]);

  // ================= LẤY ĐƠN HÀNG =================
  useEffect(() => {
    if (activeTab === "orders") {
      fetchOrders();
    }
  }, [activeTab]);

  const fetchOrders = async () => {
    try {
      const res = await axios.get("http://localhost:3001/orders/history", {
        withCredentials: true,
      });
      setOrders(res.data);
    } catch (err) {
      console.error("Lỗi lấy đơn hàng:", err);
    }
  };

  // ================= ĐĂNG XUẤT =================
  const handleLogout = async () => {
    try {
      await axios.post("http://localhost:3001/auth/logout", {}, { withCredentials: true });
    } catch (error) {
      console.error("Lỗi đăng xuất:", error);
    } finally {
      if (setUser) setUser(null);
      router.push("/");
    }
  };

  // ================= LOADING =================
  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F9F9F9]">
        <div className="w-8 h-8 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );

  // ================= CHƯA ĐĂNG NHẬP =================
  if (!user)
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F9F9F9] gap-4">
        <p className="text-gray-500 italic font-medium">Bạn cần đăng nhập để xem trang này.</p>
        <button
          onClick={() => router.push("/login")}
          className="bg-black text-white px-8 py-3 rounded-full text-[10px] font-black uppercase tracking-[0.2em] hover:bg-cyan-600 transition"
        >
          Đăng nhập ngay
        </button>
      </div>
    );

  return (
    <div className="bg-[#F9F9F9] min-h-screen font-sans">
      <Header />

      <div className="max-w-6xl mx-auto pt-32 pb-20 px-6 flex flex-col md:flex-row gap-10">
        
        {/* ================= SIDEBAR ================= */}
        <div className="w-full md:w-1/4">
          <div className="flex items-center gap-4 mb-10 pb-6 border-b border-gray-200">
            <div className="w-14 h-14 rounded-full bg-cyan-100 flex items-center justify-center text-cyan-600 font-bold text-xl border border-cyan-200 shadow-sm">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="font-bold text-gray-900 tracking-tight">{user.name}</p>
              <p className="text-[10px] text-cyan-500 font-black uppercase tracking-widest cursor-pointer hover:text-cyan-600 transition">
                Chỉnh sửa hồ sơ
              </p>
            </div>
          </div>

          <nav className="space-y-8">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-4">
                Tài khoản
              </p>

              <div className="space-y-4 pl-2">
                <p
                  onClick={() => setActiveTab("profile")}
                  className={`text-sm pl-3 cursor-pointer ${
                    activeTab === "profile"
                      ? "font-bold text-black border-l-2 border-cyan-500"
                      : "text-gray-500 hover:text-black"
                  }`}
                >
                  Hồ sơ
                </p>

                <p
                  onClick={() => setActiveTab("orders")}
                  className={`text-sm pl-3 cursor-pointer ${
                    activeTab === "orders"
                      ? "font-bold text-black border-l-2 border-cyan-500"
                      : "text-gray-500 hover:text-black"
                  }`}
                >
                  Lịch sử mua hàng
                </p>
              </div>
            </div>

            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-4">
                Hệ thống
              </p>

              <div className="space-y-4 pl-2">
                <button
                  onClick={handleLogout}
                  className="text-sm font-bold text-red-500 hover:text-red-700 transition pl-3 flex items-center gap-2"
                >
                  Đăng xuất 👋
                </button>
              </div>
            </div>
          </nav>
        </div>

        {/* ================= MAIN ================= */}
        <div className="flex-1 bg-white p-6 md:p-10 rounded-3xl border border-gray-100 shadow-sm">

          {/* ===== HỒ SƠ ===== */}
          {activeTab === "profile" && (
            <>
              <div className="mb-10">
                <h2 className="text-2xl font-black italic tracking-tight text-gray-900">
                  Hồ sơ của tôi
                </h2>
                <p className="text-gray-400 text-[10px] mt-1 uppercase tracking-widest font-black">
                  Quản lý và bảo mật thông tin tài khoản
                </p>
              </div>

              <div className="flex flex-col-reverse lg:flex-row gap-16">
                
                <div className="flex-1 space-y-8">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">
                      Tên đăng nhập
                    </label>
                    <input
                      value={user.name}
                      disabled
                      className="w-full bg-transparent border-none px-0 py-2 text-sm font-bold text-gray-400"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-800">
                      Họ và tên
                    </label>
                    <input
                      defaultValue={user.name}
                      className="w-full border-b border-gray-100 py-2 text-sm outline-none focus:border-cyan-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-800">
                      Email
                    </label>
                    <input
                      value={user.email}
                      disabled
                      className="w-full border-b border-gray-100 py-2 text-sm text-gray-400"
                    />
                  </div>

                  <button className="mt-6 bg-black text-white px-10 py-4 rounded-full text-[10px] font-black uppercase tracking-[0.2em] hover:bg-cyan-500 transition-all">
                    Lưu thay đổi
                  </button>
                </div>

                <div className="w-full lg:w-64 flex flex-col items-center lg:border-l lg:border-gray-50 lg:pl-16">
                  <div className="w-32 h-32 rounded-full bg-gray-50 flex items-center justify-center text-4xl mb-6 border-2 border-dashed border-gray-200">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                </div>

              </div>
            </>
          )}

          {/* ===== ĐƠN HÀNG ===== */}
          {activeTab === "orders" && (
            <>
              <h2 className="text-2xl font-black italic mb-6">
                Lịch sử mua hàng
              </h2>

              {orders.length === 0 ? (
                <p className="text-gray-400 italic">Bạn chưa có đơn hàng nào.</p>
              ) : (
                <div className="space-y-6">
                  {orders.map((order: any) => (
                    <div
                      key={order.id}
                      className="border p-4 rounded-xl shadow-sm"
                    >
                      <div className="flex justify-between">
                        <p className="font-bold">Đơn hàng #{order.id}</p>
                        <p className="text-sm text-gray-500">
                          {order.status}
                        </p>
                      </div>

                      <div className="mt-3 space-y-2">
                        {order.items?.map((item: any) => (
                          <div
                            key={item.id}
                            className="flex justify-between text-sm"
                          >
                            <span>{item.product.name}</span>
                            <span>x{item.quantity}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

        </div>
      </div>
    </div>
  );
}