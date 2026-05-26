/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useUser } from "@/app/context/Usercontext";
import Header from "@/app/components/Header";
import { useRouter } from "next/navigation";
import axios from "axios";
import { useEffect, useState } from "react";
import { API_URL, uploadUrl } from "@/lib/api";
import { showSuccess, showError } from "@/lib/swal";

export default function Profile() {
  const { user, loading, setUser } = useUser();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState("profile");
  const [orders, setOrders] = useState([]);
  const [vouchers, setVouchers] = useState([]);

  // ================= LẤY DỮ LIỆU =================
  useEffect(() => {
    if (activeTab === "orders") {
      fetchOrders();
    } else if (activeTab === "vouchers") {
      fetchVouchers();
    }
  }, [activeTab]);

  const fetchOrders = async () => {
    try {
      const res = await axios.get(`${API_URL}/orders`, {
        withCredentials: true,
      });
      setOrders(res.data);
    } catch (err) {
      console.error("Lỗi lấy đơn hàng:", err);
    }
  };

  const statusText: any = {
    PENDING: "Chờ xử lý",
    PAID: "Đã thanh toán",
    SHIPPED: "Đang giao",
    DELIVERED: "Đã giao",
    CANCELLED: "Đã huỷ",
  };

  const fetchVouchers = async () => {
    try {
      const res = await axios.get(`${API_URL}/vouchers/me`, {
        withCredentials: true,
      });
      setVouchers(res.data);
    } catch (err) {
      console.error("Lỗi lấy voucher:", err);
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

  // ================= CẬP NHẬT HỒ SƠ =================
  const [formData, setFormData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    address: user?.address || "",
    telephone: user?.telephone || "",
  });
  const [avatar, setAvatar] = useState<File | null>(null);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name,
        email: user.email,
        address: user.address || "",
        telephone: user.telephone || "",
      });
    }
  }, [user]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdating(true);
    try {
      const data = new FormData();
      data.append("name", formData.name);
      data.append("email", formData.email);
      data.append("address", formData.address);
      data.append("telephone", formData.telephone);
      if (avatar) {
        data.append("avatar", avatar);
      }

      const res = await axios.put(`${API_URL}/users/me`, data, {
        withCredentials: true,
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (setUser) setUser(res.data);
      showSuccess("Thành công", "Hồ sơ của bạn đã được cập nhật 🎉");
    } catch (err: any) {
      showError("Lỗi", err.response?.data?.message || "Không thể cập nhật hồ sơ lúc này.");
    } finally {
      setUpdating(false);
    }
  };

  // ================= LOADING =================
  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="w-10 h-10 border-4 border-black border-t-transparent rounded-full animate-spin"></div>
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
            <div className="w-14 h-14 rounded-full bg-cyan-100 flex items-center justify-center text-cyan-600 font-bold text-xl border border-cyan-200 shadow-sm overflow-hidden">
              {user.avatarUrl ? (
                <img src={uploadUrl(user.avatarUrl)} className="w-full h-full object-cover" />
              ) : (
                user.name.charAt(0).toUpperCase()
              )}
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

                <p
                  onClick={() => setActiveTab("vouchers")}
                  className={`text-sm pl-3 cursor-pointer ${
                    activeTab === "vouchers"
                      ? "font-bold text-black border-l-2 border-cyan-500"
                      : "text-gray-500 hover:text-black"
                  }`}
                >
                  Kho Voucher 🎁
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
            <form onSubmit={handleUpdateProfile}>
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
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase tracking-widest text-gray-800">
                        Họ và tên
                      </label>
                      <input
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full border-b border-gray-100 py-2 text-sm outline-none focus:border-cyan-500 transition-all"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase tracking-widest text-gray-800">
                        Email
                      </label>
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full border-b border-gray-100 py-2 text-sm outline-none focus:border-cyan-500 transition-all"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase tracking-widest text-gray-800">
                        Số điện thoại
                      </label>
                      <input
                        value={formData.telephone}
                        onChange={(e) => setFormData({ ...formData, telephone: e.target.value })}
                        className="w-full border-b border-gray-100 py-2 text-sm outline-none focus:border-cyan-500 transition-all"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase tracking-widest text-gray-800">
                        Địa chỉ
                      </label>
                      <input
                        value={formData.address}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                        className="w-full border-b border-gray-100 py-2 text-sm outline-none focus:border-cyan-500 transition-all"
                      />
                    </div>
                  </div>

                  <button 
                    type="submit"
                    disabled={updating}
                    className="mt-6 bg-black text-white px-10 py-4 rounded-full text-[10px] font-black uppercase tracking-[0.2em] hover:bg-cyan-500 transition-all disabled:opacity-50"
                  >
                    {updating ? "Đang xử lý..." : "Lưu thay đổi"}
                  </button>
                </div>

                <div className="w-full lg:w-64 flex flex-col items-center lg:border-l lg:border-gray-50 lg:pl-16">
                  <div className="relative group">
                    <div className="w-32 h-32 rounded-full bg-gray-50 flex items-center justify-center text-4xl mb-6 border-2 border-dashed border-gray-200 overflow-hidden shadow-inner">
                      {avatar ? (
                        <img src={URL.createObjectURL(avatar)} className="w-full h-full object-cover" />
                      ) : user.avatarUrl ? (
                        <img src={uploadUrl(user.avatarUrl)} className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-gray-200">{user.name.charAt(0).toUpperCase()}</span>
                      )}
                    </div>
                    <label className="absolute inset-0 flex items-center justify-center bg-black/40 text-white text-[9px] font-black uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity rounded-full cursor-pointer">
                      Thay đổi
                      <input 
                        type="file" 
                        hidden 
                        accept="image/*"
                        onChange={(e) => e.target.files && setAvatar(e.target.files[0])}
                      />
                    </label>
                  </div>
                  <p className="text-[9px] text-gray-400 font-bold uppercase tracking-tighter text-center">Định dạng: JPG, PNG. <br/>Dung lượng tối đa 1MB.</p>
                </div>
              </div>
            </form>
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
                    <div key={order.id} className="border p-6 rounded-2xl shadow-sm hover:shadow-md transition">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <p className="font-black text-gray-900">Đơn hàng #{order.id}</p>
                          <p className="text-[10px] text-gray-400 font-bold uppercase">{new Date(order.createdAt).toLocaleString()}</p>
                        </div>
                        <span className={`text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest ${
                          order.status === 'DELIVERED' ? 'bg-green-100 text-green-600' : 
                          order.status === 'CANCELLED' ? 'bg-red-100 text-red-600' :
                          'bg-blue-100 text-blue-600'
                        }`}>
                          {statusText[order.status] || order.status}
                        </span>
                      </div>

                      <div className="space-y-3">
                        {order.items?.map((item: any) => (
                          <div key={item.id} className="flex justify-between text-sm items-center">
                            <span className="text-gray-600 font-medium">{item.product.name}</span>
                            <span className="text-gray-400 text-xs">x{item.quantity}</span>
                          </div>
                        ))}
                      </div>

                      <div className="mt-4 pt-4 border-t flex justify-between items-center">
                         <span className="text-sm font-bold text-gray-900">Tổng cộng:</span>
                         <span className="text-lg font-black text-cyan-600">₫{order.totalPrice.toLocaleString()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {/* ===== VOUCHERS ===== */}
          {activeTab === "vouchers" && (
            <>
              <h2 className="text-2xl font-black italic mb-2">
                Kho Voucher của tôi
              </h2>
              <p className="text-gray-400 text-[10px] mb-8 uppercase tracking-widest font-black">
                Danh sách các mã giảm giá bạn đang sở hữu
              </p>

              {vouchers.length === 0 ? (
                <div className="py-20 text-center bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200">
                   <p className="text-gray-400 italic">Bạn chưa có voucher nào.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {vouchers.map((v: any) => (
                    <div key={v.id} className="relative overflow-hidden bg-white border-2 border-cyan-100 p-6 rounded-3xl shadow-sm hover:shadow-md transition-all group">
                      <div className="absolute top-0 right-0 w-24 h-24 bg-cyan-50 rounded-bl-[4rem] -mr-8 -mt-8 group-hover:bg-cyan-100 transition-colors" />
                      <div className="relative z-10">
                        <div className="flex items-center gap-2 mb-4">
                          <span className="bg-cyan-500 text-white text-[10px] font-black px-2 py-1 rounded-md uppercase tracking-widest">Voucher</span>
                          <span className="text-gray-300">|</span>
                          <span className="text-cyan-600 font-bold text-sm">Giảm {v.discountPercent}%</span>
                        </div>
                        <h3 className="text-xl font-black text-gray-900 mb-1">{v.code}</h3>
                        <p className="text-xs text-gray-500 mb-4">{v.description}</p>
                        <div className="pt-4 border-t border-gray-50 flex justify-between items-center">
                          <p className="text-[10px] text-gray-400 font-bold">Hạn dùng: {v.expiresAt ? new Date(v.expiresAt).toLocaleDateString() : "Vĩnh viễn"}</p>
                          <p className="text-[10px] text-gray-400 font-bold">Đơn từ: ₫{v.minAmount.toLocaleString()}</p>
                        </div>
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