/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { useUser } from "@/app/context/Usercontext";
import Header from "@/app/components/Header";
import { useRouter, useSearchParams } from "next/navigation";
import { API_URL, uploadUrl } from "@/lib/api";

interface OrderItem {
  id: number;
  quantity: number;
  price: number;
  product: {
    name: string;
    imageUrl: string[];
  };
}

interface Order {
  id: number;
  totalPrice: number;
  address: string;
  createdAt: string;
  status: string;
  items: OrderItem[];
  payment?: {
    method: string;
    status: string;
  };
}

export default function OrdersPage() {
  const { user, loading: userLoading } = useUser();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<number | null>(null);

  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const payment = searchParams.get("payment");
    if (payment === "success") {
      alert("Thanh toán thành công! 🎉");
      router.replace("/orders"); // remove query param
    } else if (payment === "failed") {
      alert("Thanh toán thất bại. Vui lòng thử lại.");
      router.replace("/orders");
    }
  }, [searchParams, router]);

  // 🎨 Style trạng thái
  const getStatusStyle = (status: string) => {
    switch (status) {
      case "PENDING":
        return "bg-yellow-100 text-yellow-600";
      case "PAID":
        return "bg-blue-100 text-blue-600";
      case "SHIPPED":
        return "bg-purple-100 text-purple-600";
      case "DELIVERED":
        return "bg-green-100 text-green-600";
      case "CANCELLED":
        return "bg-red-100 text-red-600";
      default:
        return "bg-gray-100 text-gray-500";
    }
  };

  // 🧠 Map tiếng Việt
  const statusText: any = {
    PENDING: "Chờ xử lý",
    PAID: "Đã thanh toán",
    SHIPPED: "Đang giao",
    DELIVERED: "Đã giao",
    CANCELLED: "Đã huỷ",
  };

  const fetchOrders = async () => {
    try {
      const res = await axios.get(`${API_URL}/orders`, {
        withCredentials: true,
      });
      setOrders(res.data);
    } catch (err) {
      console.error("Lỗi lấy đơn hàng:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) fetchOrders();
    else if (!userLoading) setLoading(false);
  }, [user, userLoading]);

  // ✅ Xác nhận đã nhận hàng
  const handleDelivered = async (orderId: number) => {
    try {
      setActionLoading(orderId);

      const res = await axios.put(
        `${API_URL}/orders/${orderId}/confirm`,
        {},
        { withCredentials: true }
      );

      if (res.data.reward) {
        alert(`Xác nhận thành công! 🎉\nBạn nhận được Voucher: ${res.data.reward.code}\n(${res.data.reward.description})`);
      } else {
        alert("Xác nhận đã nhận hàng thành công 🎉");
      }

      await fetchOrders();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      alert(err.response?.data?.message || "Cập nhật thất bại");
    } finally {
      setActionLoading(null);
    }
  };

  // LOADING
  if (loading || userLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  // CHƯA LOGIN
  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <p className="text-gray-400">Vui lòng đăng nhập để xem đơn hàng</p>
        <button
          onClick={() => router.push("/login")}
          className="bg-black text-white px-6 py-3 rounded-full"
        >
          Đăng nhập
        </button>
      </div>
    );
  }

  // KHÔNG CÓ ĐƠN
  if (!orders.length) {
    return (
      <div className="bg-[#F9F9F9] min-h-screen">
        <Header />
        <div className="pt-32 text-center">
          <p className="text-gray-400 italic mb-4">
            Bạn chưa có đơn hàng nào
          </p>
          <button
            onClick={() => router.push("/")}
            className="bg-black text-white px-6 py-3 rounded-full hover:bg-cyan-500 transition"
          >
            Mua ngay
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F9F9F9] min-h-screen">
      <Header />

      <div className="max-w-6xl mx-auto pt-32 pb-20 px-6">
        <h1 className="text-3xl font-black mb-10">Đơn hàng của tôi</h1>

        <div className="space-y-6">
          {orders.map((order) => (
            <div
              key={order.id}
              onClick={() => router.push(`/orders/${order.id}`)}
              className="bg-white p-6 rounded-3xl shadow border cursor-pointer hover:shadow-lg transition"
            >
              {/* HEADER */}
              <div className="flex justify-between mb-4 items-center">
                <div>
                  <p className="text-sm text-gray-400">
                    Mã đơn #{order.id}
                  </p>
                  <p className="text-xs text-gray-400">
                    {new Date(order.createdAt).toLocaleString()}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`text-[10px] font-bold px-3 py-1 rounded-full ${getStatusStyle(
                      order.status
                    )}`}
                  >
                    {statusText[order.status]}
                  </span>

                  <p className="font-bold text-lg text-[#1a1a2e]">
                    ₫{order.totalPrice.toLocaleString()}
                  </p>
                </div>
              </div>

              {/* ADDRESS */}
              <p className="text-sm mb-4 text-gray-600">
                📍 {order.address}
              </p>

              {/* ITEMS */}
              <div className="space-y-3">
                {order.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-4 border-t pt-3"
                  >
                    <img
                      src={uploadUrl(item.product.imageUrl[0])}
                      className="w-16 h-20 object-cover rounded-xl border"
                    />

                    <div className="flex-1">
                      <p className="font-medium text-gray-900">
                        {item.product.name}
                      </p>
                      <p className="text-xs text-gray-400">
                        Số lượng: {item.quantity}
                      </p>
                    </div>

                    <p className="font-bold text-[#1a1a2e]">
                      ₫{(item.price * item.quantity).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>

              {/* ACTION */}
              {order.status === "SHIPPED" && (
                <div className="mt-5 text-right">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelivered(order.id);
                    }}
                    disabled={actionLoading === order.id}
                    className="bg-green-500 text-white px-5 py-2 rounded-full text-xs font-bold hover:bg-green-600 disabled:opacity-50 shadow"
                  >
                    {actionLoading === order.id
                      ? "Đang xử lý..."
                      : "Đã nhận hàng"}
                  </button>
                </div>
              )}

            </div>
          ))}
        </div>
      </div>
    </div>
  );
}