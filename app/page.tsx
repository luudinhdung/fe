/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion"; // Thêm Framer Motion
import Header from "./components/Header";
import { useUser } from "@/app/context/Usercontext";
import Footer from "./components/Footer";

// Component con để tối ưu animation cho từng Item

export default function ClothesPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("");
  const router = useRouter();
  const { user, loading: userLoading } = useUser();
  
  // Fetch data tinh gọn hơn
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const url = category 
          ? `http://localhost:3001/products/filter?category=${category}` 
          : "http://localhost:3001/products/products";
        const res = await axios.get(url);
        setProducts(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [category]);

  useEffect(() => {
    if (!userLoading && user?.role === "admin") {
      router.replace("/admin/products");
    }
  }, [user, userLoading, router]);

  if (userLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-white">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
          className="w-10 h-10 border-2 border-gray-200 border-t-black rounded-full"
        />
      </div>
    );
  }

  const categories = [
    { id: "", name: "Tất cả" },
    { id: "ao", name: "Áo" },
    { id: "quan", name: "Quần" },
    { id: "giay", name: "Giày" },
    { id: "dep", name: "Dép" },
  ];

  return (
    <div className="bg-[#fcfcfc] min-h-screen font-sans">
      <Header />
      {/* HERO SECTION - Đã được làm "edgy" hơn */}
      <div className="max-w-7xl mx-auto px-6 mt-12">
  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
    
    {/* Banner chính */}
   <div className="lg:col-span-2 h-[300px] rounded-3xl overflow-hidden relative group cursor-pointer">
  <motion.img
    initial={{ scale: 1.1 }}
    animate={{ scale: 1 }}
    whileHover={{ scale: 1.08 }} // 🔥 hover phóng to
    transition={{ duration: 0.7, ease: "easeOut" }}
    src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=2070"
    className="w-full h-full object-cover"
  />
</div>

    {/* Banner phụ */}
<div className="flex flex-col gap-6">
  {/* IMAGE 1 */}
  <div className="h-[140px] rounded-2xl overflow-hidden group cursor-pointer">
    <img
      src="https://images.unsplash.com/photo-1542272604-787c3835535d?q=80&w=1000"
      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
      alt="Quần"
    />
  </div>

  {/* IMAGE 2 */}
  <div className="h-[140px] rounded-2xl overflow-hidden group cursor-pointer">
    <img
      src="https://images.unsplash.com/photo-1503342217505-b0a15ec3261c"
      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
    />
  </div>
</div>

  </div>
</div>

      <div className="max-w-7xl mx-auto px-6 py-20">
        {/* FILTER BAR - Tab style */}
          <div className="lg:col-span-1">
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <h3 className="font-semibold mb-4">Danh mục</h3>

          <div className="flex flex-col gap-2">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setCategory(cat.id)}
                className={`text-left px-4 py-2 rounded-xl transition ${
                  category === cat.id
                    ? "bg-black text-white"
                    : "hover:bg-gray-100 text-gray-600"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      </div>

        {/* PRODUCT GRID */}
<div className="min-h-[400px]">
  <AnimatePresence mode="popLayout">
    <motion.div 
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10"
    >
      {loading ? (
        Array.from({ length: 8 }).map((_, index) => (
          <div key={index} className="space-y-4">
            <div className="aspect-[3/4] bg-gray-200 rounded-3xl animate-pulse" />
            <div className="h-4 bg-gray-200 rounded w-2/3 animate-pulse" />
            <div className="h-4 bg-gray-200 rounded w-1/3 animate-pulse" />
          </div>
        ))
      ) : (
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        products.map((p: any) => {
  const isOutOfStock = !p.stock || p.stock <= 0;

  return (
    <div
      key={p.id}
      onClick={() => {
        if (!isOutOfStock) {
          router.push(`/product/${p.id}`);
        }
      }}
      className={`group flex flex-col h-full ${
        isOutOfStock ? "cursor-not-allowed opacity-60" : "cursor-pointer"
      }`}
    >
      {/* IMAGE CARD */}
      <div
        className={`relative aspect-[3/4] w-full rounded-2xl mb-4 
                    bg-white border border-gray-200 shadow-sm
                    overflow-hidden transition-all duration-300 ease-out
                    ${
                      isOutOfStock
                        ? ""
                        : "group-hover:shadow-md group-hover:-translate-y-1"
                    }`}
      >
        <img
          src={
            p.imageUrl?.[0]
              ? `http://localhost:3001/uploads/${p.imageUrl[0]}`
              : "/no-image.png"
          }
          className={`absolute inset-0 w-full h-full object-cover transition duration-300
                      ${
                        isOutOfStock
                          ? "grayscale"
                          : "group-hover:scale-105"
                      }`}
          alt={p.name}
        />

        {/* ❌ HẾT HÀNG BADGE */}
        {isOutOfStock && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <span className="bg-red-500 text-white text-xs font-bold px-3 py-1 rounded-full">
              Hết hàng
            </span>
          </div>
        )}
      </div>

      {/* INFO */}
      <div className="space-y-1 flex-1 flex flex-col justify-between">
        <div>
          <h3
            className={`text-sm font-bold transition line-clamp-2 ${
              isOutOfStock
                ? "text-gray-400"
                : "text-gray-800 group-hover:text-cyan-600"
            }`}
          >
            {p.name}
          </h3>
        </div>

        <div className="flex justify-between items-center pt-2">
          <span
            className={`font-bold ${
              isOutOfStock ? "text-gray-400" : "text-cyan-500"
            }`}
          >
            ₫{p.price?.toLocaleString()}
          </span>

        <span
  className={`text-[10px] font-medium italic ${
    isOutOfStock ? "text-red-500" : "text-green-500"
  }`}
>
  {isOutOfStock ? "Hết hàng" : "Còn hàng"}
</span>
        </div>
      </div>
    </div>
  );
})  
      )}
    </motion.div>
  </AnimatePresence>

  {!loading && products.length === 0 && (
    <div className="text-center py-20 text-gray-400">
      Không tìm thấy sản phẩm nào trong danh mục này.
    </div>
  )}
  
</div>
{/* ================= FOOTER ================= */}
<Footer />
      </div>
      
    </div>
  );
}