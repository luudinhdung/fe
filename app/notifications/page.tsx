"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { Bell, CheckCircle, Clock, ShoppingBag, X, Check } from "lucide-react";
import { API_URL } from "@/lib/api";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { motion, AnimatePresence } from "framer-motion";

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async () => {
    try {
      const res = await axios.get(`${API_URL}/notifications`, { withCredentials: true });
      setNotifications(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const markAsRead = async (id: number) => {
    try {
      await axios.patch(`${API_URL}/notifications/${id}/read`, {}, { withCredentials: true });
      setNotifications(notifications.map(n => n.id === id ? { ...n, isRead: true } : n));
    } catch (err) {
      console.error(err);
    }
  };

  const markAllAsRead = async () => {
    try {
      await axios.patch(`${API_URL}/notifications/read-all`, {}, { withCredentials: true });
      setNotifications(notifications.map(n => ({ ...n, isRead: true })));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="bg-[#fcfcfc] min-h-screen">
      <Header />
      <main className="max-w-3xl mx-auto px-6 pt-32 pb-24">
        <div className="flex justify-between items-center mb-12">
          <div>
            <h1 className="text-4xl font-black italic tracking-tighter">THÔNG BÁO</h1>
            <p className="text-gray-500 text-sm mt-1">Cập nhật những hoạt động mới nhất của bạn</p>
          </div>
          <button 
            onClick={markAllAsRead}
            className="text-[10px] font-black uppercase tracking-widest text-cyan-600 hover:text-cyan-700 transition-colors flex items-center gap-2"
          >
            <Check size={14} /> Đánh dấu tất cả đã đọc
          </button>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-24 bg-gray-100 rounded-3xl animate-pulse" />
            ))}
          </div>
        ) : notifications.length === 0 ? (
          <div className="text-center py-40 bg-white rounded-[3rem] border border-gray-100 shadow-sm flex flex-col items-center">
            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6">
              <Bell className="text-gray-200" size={32} />
            </div>
            <p className="text-gray-400 font-bold italic">Bạn chưa có thông báo nào.</p>
          </div>
        ) : (
          <div className="space-y-4">
            <AnimatePresence mode="popLayout">
              {notifications.map((n, i) => (
                <motion.div
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  key={n.id}
                  onClick={() => !n.isRead && markAsRead(n.id)}
                  className={`p-6 rounded-[2rem] border transition-all cursor-pointer flex gap-5 group ${
                    n.isRead 
                      ? "bg-white border-gray-100 opacity-60" 
                      : "bg-white border-black shadow-xl shadow-gray-100 scale-[1.02]"
                  }`}
                >
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${
                    n.title.includes("bán") ? "bg-green-50 text-green-600" : "bg-cyan-50 text-cyan-600"
                  }`}>
                    {n.title.includes("bán") ? <ShoppingBag size={24} /> : <Bell size={24} />}
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-start mb-1">
                      <h3 className="font-black text-sm uppercase tracking-tight">{n.title}</h3>
                      <span className="text-[10px] text-gray-400 font-medium">
                        {new Date(n.createdAt).toLocaleDateString("vi-VN")}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 leading-relaxed">{n.message}</p>
                  </div>
                  {!n.isRead && (
                    <div className="w-2 h-2 bg-red-500 rounded-full mt-2" />
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
