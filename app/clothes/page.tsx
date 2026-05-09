"use client";

import { useEffect, useState, Suspense } from "react";
import axios from "axios";
import { useRouter, useSearchParams } from "next/navigation";
import Header from "@/app/components/Header";
import { useUser } from "@/app/context/Usercontext";

// Tách phần nội dung sử dụng useSearchParams vào component con để tránh lỗi SSR của Next.js
function ClothesContent() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useUser();

  // Lấy keyword từ URL (?search=...)
  const searchQuery = searchParams.get("search");

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // Nếu có searchQuery thì gọi API search, ngược lại gọi API lấy tất cả
        const url = searchQuery 
          ? `http://localhost:3001/search/search?q=${searchQuery}`
          : `http://localhost:3001/products/products`;
        
        const res = await axios.get(url);
        setProducts(res.data.data || res.data);
      } catch (err) {
        console.error(err);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [searchQuery]); // Chạy lại khi searchQuery thay đổi

  return (
    <div className="bg-[#F9F9F9] min-h-screen font-sans text-[#333]">
      <Header />

      {/* HERO BANNER */}
      <div className="relative w-full h-[400px] bg-[#D1D5DB] overflow-hidden pt-16">
        <img 
          src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=2070&auto=format&fit=crop" 
          className="absolute inset-0 w-full h-full object-cover mix-blend-multiply opacity-60"
          alt="Banner"
        />
        <div className="relative max-w-7xl mx-auto h-full flex flex-col justify-center px-12">
          <h1 className="text-8xl font-light text-white leading-tight">
            Simple <br /> <span className="ml-20">is More</span>
          </h1>
        </div>
      </div>

      {/* BREADCRUMB & TITLE */}
      <div className="max-w-7xl mx-auto px-6 py-6">
        <nav className="text-xs text-gray-400 mb-2">Home &gt; Clothes</nav>
        <h2 className="text-2xl font-bold italic">
          {searchQuery ? `${products.length} kết quả cho "${searchQuery}"` : "Tất cả sản phẩm"}
        </h2>
      </div>

      <div className="max-w-7xl mx-auto px-6 pb-20 flex gap-8">
        {/* SIDEBAR FILTER (Giữ nguyên giao diện của bạn) */}
        <div className="w-64 flex-shrink-0 hidden lg:block">
          <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <span className="font-bold text-lg">Filter</span>
            </div>
            {/* ... Các phần Brand, Price, Size giữ nguyên như code cũ ... */}
          </div>
        </div>

        {/* PRODUCT GRID */}
        <div className="flex-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">
            {loading ? (
              // SKELETON LOADING
              Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="aspect-[3/4] bg-gray-200 rounded-2xl mb-4"></div>
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                </div>
              ))
            ) : products.length > 0 ? (
              products.map((p) => (
                <div key={p.id} onClick={() => router.push(`/product/${p.id}`)} className="group cursor-pointer">
                  <div className="relative aspect-[3/4] overflow-hidden rounded-2xl mb-4 bg-gray-100">
                    <img
                      src={`http://localhost:3001/uploads/${p.imageUrl?.[0]}` || "/no-image.png"}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                      alt={p.name}
                    />
                    <div className="absolute top-3 left-3 bg-cyan-400 text-white text-[10px] font-bold px-2 py-1 rounded">• NEW</div>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-gray-400 font-medium">Stella Collection</p>
                    <h3 className="text-sm font-bold text-gray-800 group-hover:text-cyan-600 transition">{p.name}</h3>
                    <div className="flex justify-between items-center pt-1">
                      <span className="text-cyan-500 font-bold">₫{p.price?.toLocaleString()}</span>
                      <span className="text-[10px] text-red-500 font-medium italic">Còn hàng</span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full text-center py-20 bg-white rounded-2xl border border-dashed">
                <p className="text-gray-500 italic">Rất tiếc, chúng tôi không tìm thấy sản phẩm bạn cần.</p>
                <button onClick={() => router.push('/')} className="mt-4 text-cyan-600 font-bold border-b border-cyan-600">Xem tất cả sản phẩm</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ClothesPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ClothesContent />
    </Suspense>
  );
}