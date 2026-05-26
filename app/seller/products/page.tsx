"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { API_URL, uploadUrl } from "@/lib/api";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import SellerProductForm from "./SellerProductForm";
import { useUser } from "@/app/context/Usercontext";
import { useRouter } from "next/navigation";
import { Plus, Package, Clock, CheckCircle, XCircle, ChevronLeft, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function SellerProductsPage() {
  const { user, loading: userLoading } = useUser();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"list" | "create">("list");
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchMyProducts = async () => {
    try {
      const res = await axios.get(`${API_URL}/products/my-products`, { withCredentials: true });
      setProducts(res.data);
    } catch (err: any) {
      if (err.response?.status === 401) {
        router.push("/login");
      }
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!userLoading && !user) {
      router.push("/login");
    } else if (user) {
      fetchMyProducts();
    }
  }, [user, userLoading]);

  if (userLoading || (!user && typeof window !== "undefined")) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="w-8 h-8 border-4 border-black border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="bg-[#fcfcfc] min-h-screen">
      <Header />
      <main className="max-w-7xl mx-auto px-6 pt-32 pb-24">
        <div className="flex justify-between items-end mb-12">
          <div>
            <h1 className="text-5xl font-black italic tracking-tighter">KÊNH NGƯỜI BÁN</h1>
          </div>
          <div className="flex bg-gray-100 p-1 rounded-2xl border border-gray-200">
            <button
              onClick={() => setActiveTab("list")}
              className={`px-8 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === "list" ? "bg-white shadow-lg text-black" : "text-gray-400 hover:text-gray-600"}`}
            >
              Danh sách
            </button>
            <button
              onClick={() => setActiveTab("create")}
              className={`px-8 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === "create" ? "bg-white shadow-lg text-black" : "text-gray-400 hover:text-gray-600"}`}
            >
              Đăng sản phẩm
            </button>
          </div>
        </div>

        {activeTab === "create" ? (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <SellerProductForm />
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {loading ? (
              [1, 2, 3].map(i => <div key={i} className="h-80 bg-gray-100 rounded-[3rem] animate-pulse" />)
            ) : products.length === 0 ? (
              <div className="col-span-full py-40 text-center bg-white rounded-[3rem] border border-gray-100 flex flex-col items-center">
                <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6">
                  <Package className="text-gray-200" size={32} />
                </div>
                <p className="text-gray-400 font-black italic">Bạn chưa đăng sản phẩm nào.</p>
                <button onClick={() => setActiveTab("create")} className="mt-6 text-xs font-black uppercase tracking-widest text-cyan-600 border-b-2 border-cyan-600 pb-1">Bắt đầu bán ngay</button>
              </div>
            ) : (
              <AnimatePresence>
                {products.map((p) => (
                  <motion.div
                    layout
                    key={p.id}
                    className="bg-white rounded-[3rem] border border-gray-100 overflow-hidden shadow-sm hover:shadow-2xl hover:shadow-gray-200 transition-all group"
                  >
                    <div className="h-64 relative overflow-hidden">
                      <img
                        src={p.imageUrl?.[0] ? uploadUrl(p.imageUrl[0]) : "/no-image.png"}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                      />
                      <div className="absolute top-6 right-6">
                        <span className={`px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest border backdrop-blur-md shadow-lg
                          ${p.status === "APPROVED" ? "bg-emerald-500/80 text-white border-emerald-400" :
                            p.status === "REJECTED" ? "bg-red-500/80 text-white border-red-400" :
                              "bg-orange-500/80 text-white border-orange-400"}`}
                        >
                          {p.status === "PENDING" ? "Chờ duyệt" : p.status === "APPROVED" ? "Đã duyệt" : "Từ chối"}
                        </span>
                      </div>
                    </div>
                    <div className="p-8">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">{p.categoryRel?.name || p.category}</p>
                          <h3 className="text-xl font-bold text-gray-900 group-hover:text-cyan-600 transition-colors line-clamp-1">{p.name}</h3>
                        </div>
                        <p className="text-lg font-black tracking-tighter text-gray-900">₫{p.price?.toLocaleString()}</p>
                      </div>

                      <div className="flex gap-4 items-center pt-6 border-t border-gray-50">
                        <div className="flex-1">
                          <p className="text-[10px] font-black text-gray-400 uppercase mb-1">Kho hàng</p>
                          <p className="font-bold text-sm">{p.stock} sản phẩm</p>
                        </div>
                        <div className="flex-1 text-right">
                          <p className="text-[10px] font-black text-gray-400 uppercase mb-1">Lợi nhuận dự kiến</p>
                          <p className="font-black text-emerald-600 text-sm">₫{(p.price * 0.9).toLocaleString()}</p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            )}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
