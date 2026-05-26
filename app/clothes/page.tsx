"use client";

import { useEffect, useState, Suspense } from "react";
import axios from "axios";
import { useRouter, useSearchParams } from "next/navigation";
import Header from "@/app/components/Header";
import { useUser } from "@/app/context/Usercontext";
import { API_URL, uploadUrl } from "@/lib/api";

// Tách phần nội dung sử dụng useSearchParams vào component con để tránh lỗi SSR của Next.js
function ClothesContent() {
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  
  const router = useRouter();
  const searchParams = useSearchParams();
  const searchQuery = searchParams.get("search");

  useEffect(() => {
    axios.get(`${API_URL}/products/categories`).then(res => setCategories(res.data));
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        let url = `${API_URL}/products/filter?`;
        const params = new URLSearchParams();
        
        if (searchQuery) params.append("q", searchQuery);
        if (selectedCategory) params.append("categoryId", selectedCategory.toString());
        
        const res = await axios.get(url + params.toString());
        setProducts(res.data.data || res.data);
      } catch (err) {
        console.error(err);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [searchQuery, selectedCategory]);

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
          <h1 className="text-8xl font-light text-white leading-tight uppercase font-black">
            Stella <br /> <span className="ml-20">Market</span>
          </h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-6">
        <nav className="text-xs text-gray-400 mb-2">Home &gt; Shop</nav>
        <h2 className="text-2xl font-bold italic uppercase tracking-tighter">
          {searchQuery ? `${products.length} kết quả cho "${searchQuery}"` : "Khám phá sản phẩm"}
        </h2>
      </div>

      <div className="max-w-7xl mx-auto px-6 pb-20 flex gap-8">
        {/* SIDEBAR FILTER */}
        <div className="w-64 flex-shrink-0 hidden lg:block">
          <div className="sticky top-24 space-y-8">
            {/* Category Filter */}
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
              <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-4">Danh mục</h3>
              <div className="space-y-2">
                <button 
                  onClick={() => setSelectedCategory(null)}
                  className={`w-full text-left text-sm py-2 px-3 rounded-xl transition-all ${!selectedCategory ? 'bg-black text-white font-bold' : 'hover:bg-gray-50 text-gray-600'}`}
                >
                  Tất cả
                </button>
                {categories.map(cat => (
                  <button 
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`w-full text-left text-sm py-2 px-3 rounded-xl transition-all ${selectedCategory === cat.id ? 'bg-black text-white font-bold' : 'hover:bg-gray-50 text-gray-600'}`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Price Filter Mockup */}
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
               <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-4">Khoảng giá</h3>
               <div className="space-y-3">
                  <div className="h-1 bg-gray-100 rounded-full relative">
                     <div className="absolute left-0 right-0 h-full bg-black rounded-full"></div>
                     <div className="absolute left-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-white border-2 border-black rounded-full"></div>
                     <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-white border-2 border-black rounded-full"></div>
                  </div>
                  <div className="flex justify-between text-[10px] font-bold text-gray-400 uppercase">
                     <span>0₫</span>
                     <span>10Tr+</span>
                  </div>
               </div>
            </div>

            <button 
              onClick={() => { setSelectedCategory(null); router.push('/clothes'); }}
              className="w-full py-4 text-[10px] font-black uppercase tracking-[0.2em] text-red-500 bg-red-50 rounded-2xl hover:bg-red-100 transition-all"
            >
              Làm mới bộ lọc
            </button>
          </div>
        </div>

        {/* PRODUCT GRID */}
        <div className="flex-1">
          {products.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-12">
              {products.map((p) => (
                <div key={p.id} onClick={() => router.push(`/product/${p.id}`)} className="group cursor-pointer">
                  <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] mb-5 bg-gray-100 border border-gray-100">
                    <img
                      src={p.imageUrl?.[0] ? uploadUrl(p.imageUrl[0]) : "/no-image.png"}
                      className="w-full h-full object-cover group-hover:scale-110 transition duration-700 ease-in-out"
                      alt={p.name}
                    />
                    <div className="absolute top-4 left-4 bg-white/90 backdrop-blur shadow-sm text-black text-[9px] font-black px-3 py-1.5 rounded-full uppercase tracking-widest">
                      {p.categoryRel?.name || p.category || "General"}
                    </div>
                  </div>
                  <div className="px-2">
                    <h3 className="text-sm font-bold text-gray-900 group-hover:text-black transition mb-1">{p.name}</h3>
                    <div className="flex justify-between items-center">
                      <span className="text-black font-black text-lg">₫{p.price?.toLocaleString()}</span>
                      <span className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter">
                        {p.stock > 0 ? `Còn ${p.stock}` : "Hết hàng"}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="w-full py-32 flex flex-col items-center justify-center bg-white rounded-[3rem] border border-dashed border-gray-200">
               <p className="text-gray-400 italic font-medium mb-6">Không tìm thấy sản phẩm nào phù hợp...</p>
               <button onClick={() => { setSelectedCategory(null); router.push('/clothes'); }} className="text-xs font-black uppercase tracking-widest border-b-2 border-black pb-1">Xem tất cả sản phẩm</button>
            </div>
          )}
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