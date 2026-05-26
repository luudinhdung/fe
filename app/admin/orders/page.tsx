"use client";

import axios from "axios";
import Link from "next/link";
import { useEffect, useState } from "react";
import { API_URL, uploadUrl } from "@/lib/api";
import socket from "@/lib/socket";

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
    
    socket.on("new_order", fetchOrders);
    socket.on("order_updated", fetchOrders);
    
    return () => {
      socket.off("new_order");
      socket.off("order_updated");
    };
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await axios.get(
        `${API_URL}/orders/admin/all`,
        {
          withCredentials: true,
        }
      );

      setOrders(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // 🎨 màu + text trạng thái
  const getStatusInfo = (status: string) => {
    switch (status) {
      case "PENDING":
        return { text: "Chờ xử lý", color: "bg-yellow-500" };
      case "PAID":
        return { text: "Đã thanh toán", color: "bg-blue-500" };
      case "SHIPPED":
        return { text: "Đang giao", color: "bg-purple-500" };
      case "DELIVERED":
        return { text: "Hoàn tất", color: "bg-green-500" };
      case "CANCELLED":
        return { text: "Đã huỷ", color: "bg-red-500" };
      default:
        return { text: "Không rõ", color: "bg-gray-500" };
    }
  };

  if (loading) {
    return (
      <div className="p-10 text-white text-center">
        Đang tải dữ liệu...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white p-6">
      <h1 className="text-3xl font-bold mb-6">
        Quản lý đơn hàng
      </h1>

      <div className="overflow-x-auto">
        <table className="w-full bg-[#121212] border border-gray-800 rounded-[2rem] overflow-hidden border-separate border-spacing-0">
          <thead className="bg-[#1a1a1a] text-[10px] uppercase font-black tracking-[0.2em] text-gray-500">
            <tr>
              <th className="p-6 text-left">Đơn hàng</th>
              <th className="p-6 text-left">Khách hàng</th>
              <th className="p-6 text-left">Sản phẩm</th>
              <th className="p-6 text-left">Giá trị</th>
              <th className="p-6 text-left">Trạng thái</th>
              <th className="p-6 text-left">Ngày đặt</th>
              <th className="p-6 text-right">Thao tác</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-800/50">
            {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
            {orders.map((order: any) => {
              const status = getStatusInfo(order.status);
              const itemsCount = order.items?.length || 0;

              return (
                <tr
                  key={order.id}
                  className="hover:bg-white/[0.02] transition-colors"
                >
                  <td className="p-6">
                    <p className="font-black text-gray-100 italic tracking-tighter text-lg">#{order.id}</p>
                    <p className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest mt-1">Order Ref</p>
                  </td>

                  <td className="p-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500 font-black text-sm border border-blue-500/20">
                        {order.user?.name?.[0] || "U"}
                      </div>
                      <div>
                        <p className="font-bold text-gray-200">{order.user?.name || "Khách vãng lai"}</p>
                        <p className="text-[10px] text-zinc-500">{order.user?.telephone || "N/A"}</p>
                      </div>
                    </div>
                  </td>

                  <td className="p-6">
                     <div className="flex -space-x-3 overflow-hidden">
                        {order.items?.slice(0, 3).map((item: any) => (
                           <img 
                            key={item.id}
                            src={uploadUrl(item.product.imageUrl?.[0])}
                            className="inline-block h-10 w-8 rounded-lg ring-2 ring-[#121212] object-cover"
                           />
                        ))}
                        {itemsCount > 3 && (
                           <div className="flex h-10 w-10 items-center justify-center rounded-full bg-zinc-800 text-[10px] font-black text-zinc-400 ring-2 ring-[#121212]">
                              +{itemsCount - 3}
                           </div>
                        )}
                     </div>
                  </td>

                  <td className="p-6 font-black text-cyan-400 italic">
                    ₫{order.totalPrice.toLocaleString()}
                  </td>

                  <td className="p-6">
                    <span
                      className={`px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest border transition-all ${status.color.replace('bg-', 'text-').replace('500', '400')} ${status.color.replace('bg-', 'bg-').replace('500', '500/10')} ${status.color.replace('bg-', 'border-').replace('500', '500/20')}`}
                    >
                      ● {status.text}
                    </span>
                  </td>

                  <td className="p-6 text-[10px] font-bold text-gray-500 uppercase tracking-widest">
                    {new Date(order.createdAt).toLocaleDateString("vi-VN")}
                  </td>

                  <td className="p-6 text-right">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="bg-white text-black hover:bg-blue-500 hover:text-white px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-xl shadow-black/20"
                    >
                      Chi tiết
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}