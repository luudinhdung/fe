/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";
import Header from "@/app/components/Header";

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
}

export default function OrderDetailPage() {
  const { id } = useParams();
  const router = useRouter();

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  // ✅ Xác nhận đã nhận hàng
  const handleConfirmReceived = async () => {
    try {
      await axios.put(
        `http://localhost:3001/orders/${order?.id}/confirm`,
        {},
        { withCredentials: true }
      );

      alert("Xác nhận đã nhận hàng thành công 🎉");
      router.push("/orders");
    } catch (err) {
      console.error(err);
      alert("Xác nhận thất bại");
    }
  };

  // ✅ Lấy chi tiết đơn hàng
  const fetchOrder = async () => {
    try {
      const res = await axios.get(
        `http://localhost:3001/orders/${id}`,
        { withCredentials: true }
      );

      setOrder(res.data);
    } catch (err: any) {
      console.error(err);
      alert(err.response?.data?.message || "Không thể tải đơn hàng");
      router.push("/orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchOrder();
  }, [id]);

  // LOADING
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!order) return null;

  // Timeline trạng thái
  const steps = ["PENDING", "PAID", "SHIPPED", "DELIVERED"];

  const stepLabels: any = {
    PENDING: "Chờ xử lý",
    PAID: "Đã thanh toán",
    SHIPPED: "Đang giao",
    DELIVERED: "Đã giao",
  };

  const currentStepIndex = steps.indexOf(order.status);

  return (
    <div className="bg-[#F9F9F9] min-h-screen">
      <Header />

      <div className="max-w-4xl mx-auto pt-32 pb-20 px-6">
        {/* BACK */}
        <button
          onClick={() => router.push("/orders")}
          className="mb-6 text-sm text-gray-500 hover:text-black transition"
        >
          ← Quay lại đơn hàng
        </button>

        <div className="bg-white p-6 rounded-3xl shadow">
          {/* HEADER */}
          <h1 className="text-2xl font-bold mb-2">
            Đơn hàng #{order.id}
          </h1>

          <p className="text-sm text-gray-400 mb-2">
            {new Date(order.createdAt).toLocaleString()}
          </p>

          <p className="mb-6">📍 {order.address}</p>

          {/* TIMELINE */}
          <div className="flex items-center justify-between mb-10">
            {steps.map((step, index) => (
              <div key={step} className="flex-1 text-center">
                <div
                  className={`w-6 h-6 mx-auto rounded-full mb-2 ${
                    index <= currentStepIndex
                      ? "bg-green-500"
                      : "bg-gray-300"
                  }`}
                />
                <p className="text-xs">
                  {stepLabels[step]}
                </p>
              </div>
            ))}
          </div>

          {/* DANH SÁCH SẢN PHẨM */}
          <div className="space-y-4">
            {order.items.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-4 border-t pt-4"
              >
                <img
                  src={`http://localhost:3001/uploads/${item.product.imageUrl[0]}`}
                  className="w-20 h-24 object-cover rounded-xl border"
                />

                <div className="flex-1">
                  <p className="font-medium">
                    {item.product.name}
                  </p>
                  <p className="text-sm text-gray-400">
                    Số lượng: {item.quantity}
                  </p>
                </div>

                <p className="font-bold">
                  ₫{(item.price * item.quantity).toLocaleString()}
                </p>
              </div>
            ))}
          </div>

          {/* TỔNG TIỀN */}
          <div className="mt-6 text-right border-t pt-4">
            <p className="text-lg font-bold">
              Tổng tiền: ₫{order.totalPrice.toLocaleString()}
            </p>
          </div>

          {/* BUTTON */}
          {order.status === "DELIVERED" && (
            <button
              onClick={handleConfirmReceived}
              className="mt-6 bg-green-500 hover:bg-green-600 text-white px-6 py-3 rounded-xl transition shadow"
            >
              ✅ Xác nhận đã nhận hàng
            </button>
          )}
        </div>
      </div>
    </div>
  );
}