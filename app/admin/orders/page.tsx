"use client";

import axios from "axios";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await axios.get(
        "http://localhost:3001/orders/admin/all",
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
        return { text: "Đã giao", color: "bg-green-500" };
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
        <table className="w-full bg-zinc-900 rounded-xl overflow-hidden">
          <thead className="bg-zinc-800 text-sm uppercase text-gray-400">
            <tr>
              <th className="p-4 text-left">Mã đơn</th>
              <th className="p-4 text-left">Khách hàng</th>
              <th className="p-4 text-left">SĐT</th>
              <th className="p-4 text-left">Tổng tiền</th>
              <th className="p-4 text-left">Trạng thái</th>
              <th className="p-4 text-left">Thanh toán</th>
              <th className="p-4 text-left">Ngày tạo</th>
              <th className="p-4 text-left">Hành động</th>
            </tr>
          </thead>

          <tbody>
            {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
            {orders.map((order: any) => {
              const status = getStatusInfo(order.status);

              return (
                <tr
                  key={order.id}
                  className="border-b border-zinc-800 hover:bg-zinc-800 transition"
                >
                  <td className="p-4 font-semibold">
                    #{order.id}
                  </td>

                  <td className="p-4">
                    {order.user?.name || "Ẩn danh"}
                  </td>

                  <td className="p-4">
                    {order.user?.telephone || "Không có"}
                  </td>

                  <td className="p-4 text-red-400 font-bold">
                    {order.totalPrice.toLocaleString()}đ
                  </td>

                  <td className="p-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold text-white ${status.color}`}
                    >
                      {status.text}
                    </span>
                  </td>

                  <td className="p-4">
                    {order.payment?.status || "Chưa có"}
                  </td>

                  <td className="p-4 text-gray-400">
                    {new Date(order.createdAt).toLocaleDateString("vi-VN")}
                  </td>

                  <td className="p-4">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg text-sm font-semibold transition"
                    >
                      Xem chi tiết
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