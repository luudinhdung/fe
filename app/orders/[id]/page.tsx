/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";
import Header from "@/app/components/Header";
import { API_URL, uploadUrl } from "@/lib/api";
import socket from "@/lib/socket";

interface OrderItem {
  id: number;
  quantity: number;
  price: number;
  product: {
    name: string;
    imageUrl: string[];
    price: number;
  };
  variant?: {
    size: string;
  };
}

interface Order {
  id: number;
  subtotal: number;
  shippingFee: number;
  discount: number;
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

export default function OrderDetailPage() {
  const { id } = useParams();
  const router = useRouter();

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  // ✅ Hủy đơn hàng
  const handleCancelOrder = async () => {
    if (!window.confirm("Bạn có chắc chắn muốn hủy đơn hàng này không?")) return;
    try {
      await axios.post(
        `${API_URL}/orders/${order?.id}/cancel`,
        {},
        { withCredentials: true }
      );
      alert("Hủy đơn hàng thành công");
      fetchOrder();
    } catch (err: any) {
      alert(err.response?.data?.message || "Hủy đơn hàng thất bại");
    }
  };

  // ✅ Xác nhận đã nhận hàng
  const handleConfirmReceived = async () => {
    try {
      const res = await axios.put(
        `${API_URL}/orders/${order?.id}/confirm`,
        {},
        { withCredentials: true }
      );

      if (res.data.reward) {
        alert(`Xác nhận thành công! 🎉\nBạn nhận được Voucher: ${res.data.reward.code}\n(${res.data.reward.description})`);
      } else {
        alert("Xác nhận đã nhận hàng thành công 🎉");
      }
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
        `${API_URL}/orders/${id}`,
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

    const handleUpdate = (data: any) => {
      if (Number(data.orderId) === Number(id)) fetchOrder();
    };

    socket.on("order_updated", handleUpdate);
    
    return () => {
      socket.off("order_updated", handleUpdate);
    };
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="w-10 h-10 border-4 border-black border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!order) return null;

  const isCOD = order.payment?.method === "COD";

  const steps = isCOD 
    ? ["PENDING", "SHIPPED", "DELIVERED"] 
    : ["PENDING", "PAID", "SHIPPED", "DELIVERED"];

  const stepLabels: any = {
    PENDING: "Chờ xử lý",
    PAID: "Đã thanh toán",
    SHIPPED: "Đang giao",
    DELIVERED: isCOD ? "Thanh toán & Hoàn tất" : "Hoàn tất",
  };

  const currentStepIndex = steps.indexOf(order.status);

  return (
    <div className="bg-[#fcfcfc] min-h-screen font-sans">
      <Header />

      <div className="max-w-4xl mx-auto pt-32 pb-20 px-6">
        <button
          onClick={() => router.push("/orders")}
          className="mb-8 text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-black transition flex items-center gap-2"
        >
          ← Quay lại đơn hàng
        </button>

        <div className="bg-white p-10 rounded-[2.5rem] shadow-xl shadow-gray-100 border border-gray-100">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12 border-b border-gray-50 pb-8">
            <div>
              <h1 className="text-3xl font-black italic tracking-tighter text-gray-900">
                Đơn hàng #{order.id}
              </h1>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">
                {new Date(order.createdAt).toLocaleString('vi-VN')}
              </p>
            </div>
            <div className="flex items-center gap-3">
               <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Trạng thái:</span>
               <span className="bg-black text-white text-[10px] font-black px-4 py-2 rounded-full uppercase tracking-widest">
                  {stepLabels[order.status]}
               </span>
            </div>
          </div>

          <div className="bg-gray-50 p-6 rounded-2xl mb-12 flex items-center gap-4 border border-gray-100">
             <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm">📍</div>
             <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Địa chỉ giao hàng</p>
                <p className="text-sm font-bold text-gray-900 mt-1">{order.address}</p>
             </div>
          </div>

          {/* TIMELINE */}
          <div className="relative flex items-center justify-between mb-16 px-4">
            <div className="absolute left-0 right-0 h-[2px] bg-gray-100 -z-0" />
            {steps.map((step, index) => (
              <div key={step} className="relative z-10 flex flex-col items-center">
                <div
                  className={`w-4 h-4 rounded-full border-4 border-white transition-all duration-500 ${index <= currentStepIndex
                      ? "bg-emerald-500 scale-125"
                      : "bg-gray-300"
                    }`}
                />
                <p className={`text-[10px] font-black uppercase tracking-widest mt-4 ${index <= currentStepIndex ? "text-emerald-500" : "text-gray-300"}`}>
                  {stepLabels[step]}
                </p>
              </div>
            ))}
          </div>

          {/* DANH SÁCH SẢN PHẨM */}
          <div className="space-y-6">
            <h3 className="text-xs font-black uppercase tracking-widest text-gray-400 border-b pb-4 border-gray-50">Sản phẩm đã chọn</h3>
            {order.items.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-6 group"
              >
                <div className="w-24 h-32 rounded-2xl overflow-hidden bg-gray-50 border border-gray-100 shadow-sm transition-transform group-hover:scale-105">
                  <img
                    src={uploadUrl(item.product.imageUrl[0])}
                    className="w-full h-full object-contain"
                    alt={item.product.name}
                  />
                </div>

                <div className="flex-1 space-y-1">
                  <h4 className="font-black text-gray-900 text-lg italic tracking-tight">
                    {item.product.name}
                  </h4>
                  <div className="flex items-center gap-4">
                     <span className="text-[10px] font-black text-cyan-500 bg-cyan-50 px-2 py-1 rounded-md uppercase tracking-widest">
                       Size: {item.variant?.size || "N/A"}
                     </span>
                     <span className="text-[10px] font-bold text-gray-400">
                        Số lượng: {item.quantity}
                     </span>
                  </div>
                </div>

                <div className="text-right">
                  <p className="text-sm font-bold text-gray-400 line-through mb-1">
                    ₫{(item.price).toLocaleString()}
                  </p>
                  <p className="font-black text-gray-900">
                    ₫{(item.price * item.quantity).toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* CHI TIẾT THANH TOÁN */}
          <div className="mt-12 pt-8 border-t border-gray-100 space-y-4">
            <div className="flex justify-between text-sm">
               <span className="text-gray-400">Tạm tính</span>
               <span className="font-bold text-gray-900">₫{(order.subtotal || 0).toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-sm">
               <span className="text-gray-400">Phí giao hàng</span>
               <span className="font-bold text-gray-900">₫{(order.shippingFee || 0).toLocaleString()}</span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-sm text-emerald-500">
                 <span>Giảm giá Voucher</span>
                 <span className="font-bold">- ₫{(order.discount).toLocaleString()}</span>
              </div>
            )}
            <div className="flex justify-between items-end pt-4 border-t border-gray-50">
               <span className="text-xs font-black uppercase tracking-widest text-gray-900">Tổng thanh toán</span>
               <span className="text-3xl font-black italic tracking-tighter text-cyan-600">
                 ₫{order.totalPrice.toLocaleString()}
               </span>
            </div>
          </div>

          {/* ACTION BUTTONS */}
          <div className="flex flex-col md:flex-row gap-4 mt-12">
            {order.status === "SHIPPED" && (
              <button
                onClick={handleConfirmReceived}
                className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white py-5 rounded-2xl text-[10px] font-black uppercase tracking-[0.3em] transition shadow-lg shadow-emerald-100 active:scale-[0.98]"
              >
                ✅ Xác nhận đã nhận hàng
              </button>
            )}

            {(order.status === "PENDING" || order.status === "PAID") && (
              <button
                onClick={handleCancelOrder}
                className="flex-1 bg-red-50 hover:bg-red-100 text-red-500 py-5 rounded-2xl text-[10px] font-black uppercase tracking-[0.3em] transition border border-red-100 active:scale-[0.98]"
              >
                ✕ Hủy đơn hàng
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}