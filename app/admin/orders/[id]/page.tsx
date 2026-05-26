/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import axios from "axios";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { API_URL, uploadUrl } from "@/lib/api";
import socket from "@/lib/socket";
import { showSuccess, showError } from "@/lib/swal";

export default function OrderDetailPage() {
  const { id } = useParams();
  const [order, setOrder] = useState<any>(null);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      fetchOrder();

      const handleUpdate = (data: any) => {
        if (Number(data.orderId) === Number(id)) fetchOrder();
      };

      socket.on("order_updated", handleUpdate);

      return () => {
        socket.off("order_updated", handleUpdate);
      };
    }
  }, [id]);

  const fetchOrder = async () => {
    try {
      const res = await axios.get(
        `${API_URL}/orders/admin/${id}`,
        {
          withCredentials: true,
        }
      );

      setOrder(res.data);
      setStatus(res.data.status);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async () => {
    try {
      await axios.patch(
        `${API_URL}/orders/admin/${id}/status`,
        { status },
        { withCredentials: true }
      );

      await showSuccess("Thành công", "Đã cập nhật trạng thái đơn hàng.");
      fetchOrder();
    } catch (error) {
      console.error(error);
      showError("Thất bại", "Không thể cập nhật trạng thái đơn hàng.");
    }
  };

  // 🎨 trạng thái tiếng Việt
  const getStatusText = (status: string) => {
    switch (status) {
      case "PENDING":
        return "Chờ xử lý";
      case "PAID":
        return "Đã thanh toán";
      case "SHIPPED":
        return "Đang giao";
      case "DELIVERED":
        return "Hoàn tất";
      case "CANCELLED":
        return "Đã huỷ";
      default:
        return status;
    }
  };

  if (loading) {
    return (
      <div className="p-10 text-white text-center">
        Đang tải dữ liệu...
      </div>
    );
  }

  if (!order) {
    return (
      <div className="p-10 text-red-500 text-center">
        Không tìm thấy đơn hàng
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white p-6">
      <h1 className="text-3xl font-bold mb-6">
        Chi tiết đơn hàng #{order.id}
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* ================= SẢN PHẨM ================= */}
        <div className="lg:col-span-2 bg-zinc-900 p-6 rounded-xl">
          <h2 className="text-2xl font-bold mb-6">
            Sản phẩm đã mua
          </h2>

          <div className="space-y-4">
            {order.items.map((item: any) => (
              <div
                key={item.id}
                className="flex gap-4 border border-zinc-800 p-4 rounded-xl hover:bg-zinc-800 transition"
              >
                <img
                  src={uploadUrl(item.product.imageUrl?.[0])}
                  className="w-24 h-24 object-cover rounded-lg"
                />

                <div className="flex-1">
                  <h3 className="font-bold text-lg">
                    {item.product.name}
                  </h3>

                  <p className="text-zinc-400 text-sm">
                    Số lượng: {item.quantity} | Size: {item.variant?.size || "N/A"}
                  </p>

                  <p className="text-red-400 font-bold">
                    {item.price.toLocaleString()}đ
                  </p>
                </div>

                <div className="font-bold text-lg">
                  {(item.price * item.quantity).toLocaleString()}đ
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ================= BÊN PHẢI ================= */}
        <div className="space-y-6">
          {/* KHÁCH HÀNG */}
          <div className="bg-zinc-900 p-6 rounded-xl">
            <h2 className="text-xl font-bold mb-4">
              Thông tin khách hàng
            </h2>

            <div className="space-y-2 text-sm">
              <p>👤 {order.user?.name}</p>
              <p>📧 {order.user?.email}</p>
              <p>📞 {order.user?.telephone || "Không có"}</p>
              <p>📍 {order.address}</p>
            </div>
          </div>

          {/* THANH TOÁN */}
          <div className="bg-zinc-900 p-6 rounded-xl">
            <h2 className="text-xl font-bold mb-4">
              Thanh toán
            </h2>

            <div className="space-y-2 text-sm">
              <p>Phương thức: {order.payment?.method || "Không có"}</p>
              <p>Trạng thái: {order.payment?.status || "Chưa có"}</p>
              <p>
                Thời gian:
                {order.payment?.paidAt
                  ? new Date(order.payment.paidAt).toLocaleString("vi-VN")
                  : " Chưa thanh toán"}
              </p>
            </div>
          </div>

          {/* TRẠNG THÁI */}
          <div className="bg-zinc-900 p-6 rounded-xl">
            <h2 className="text-xl font-bold mb-4">
              Cập nhật trạng thái
            </h2>

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full p-3 bg-zinc-800 rounded mb-4"
            >
              <option value="PENDING">Chờ xử lý</option>
              {order.payment?.method !== "COD" && (
                <option value="PAID">Đã thanh toán</option>
              )}
              <option value="SHIPPED">Đang giao</option>
              <option value="DELIVERED">Hoàn tất</option>
              <option value="CANCELLED">Đã huỷ</option>
            </select>

            <button
              onClick={updateStatus}
              className="w-full bg-blue-600 hover:bg-blue-700 py-3 rounded-lg font-semibold transition"
            >
              Cập nhật trạng thái
            </button>
          </div>

          {/* TỔNG KẾT */}
          <div className="bg-zinc-900 p-6 rounded-xl">
            <h2 className="text-xl font-bold mb-4">
              Tổng kết
            </h2>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Số sản phẩm</span>
                <span>{order.items.length}</span>
              </div>

              <div className="flex justify-between text-red-400 font-bold text-xl">
                <span>Tổng tiền</span>
                <span>{order.totalPrice.toLocaleString()}đ</span>
              </div>

              <div className="flex justify-between">
                <span>Trạng thái</span>
                <span className="font-semibold">
                  {getStatusText(order.status)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}