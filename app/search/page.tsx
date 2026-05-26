"use client";

import { useEffect, useState, Suspense } from "react";
import axios from "axios";
import { useRouter, useSearchParams } from "next/navigation";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import { API_URL, uploadUrl } from "@/lib/api";
import { Search, SlidersHorizontal, ArrowRight } from "lucide-react";

function SearchContent() {
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filter States
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [minPrice, setMinPrice] = useState<string>("");
  const [maxPrice, setMaxPrice] = useState<string>("");
  const [applyPriceFlag, setApplyPriceFlag] = useState(0); // Trigger to fetch when applying price

  const router = useRouter();
  const searchParams = useSearchParams();
  const query = searchParams.get("q") || "";

  useEffect(() => {
    axios.get(`${API_URL}/products/categories`).then(res => setCategories(res.data));
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        let url = `${API_URL}/products/filter?`;
        const params = new URLSearchParams();
        
        if (query) params.append("q", query);
        if (selectedCategory) params.append("categoryId", selectedCategory.toString());
        if (minPrice && !isNaN(Number(minPrice))) params.append("minPrice", minPrice);
        if (maxPrice && !isNaN(Number(maxPrice))) params.append("maxPrice", maxPrice);
        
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
  }, [query, selectedCategory, applyPriceFlag]);

  const handleApplyPrice = () => {
    setApplyPriceFlag(prev => prev + 1);
  };

  const handleResetFilters = () => {
    setSelectedCategory(null);
    setMinPrice("");
    setMaxPrice("");
    setApplyPriceFlag(prev => prev + 1);
  };

  return (
    <div className="bg-[#fcfcfc] min-h-screen flex flex-col font-sans">
      <Header />
      
      {/* HEADER SECTION */}
      <div className="pt-32 pb-10 bg-black text-white px-6">
        <div className="max-w-7xl mx-auto flex flex-col items-center text-center">
          <div className="w-16 h-16 bg-zinc-900 rounded-full flex items-center justify-center mb-6 border border-zinc-800">
             <Search size={28} className="text-zinc-400" />
          </div>
          <h1 className="text-4xl md:text-5xl font-black italic uppercase tracking-tighter mb-4">
            Kết quả tìm kiếm
          </h1>
          <p className="text-zinc-400 font-medium">
            {query ? (
              <>Tìm thấy <strong className="text-white">{products.length}</strong> sản phẩm cho từ khóa "<span className="text-blue-400">{query}</span>"</>
            ) : (
              "Vui lòng nhập từ khóa để tìm kiếm"
            )}
          </p>
        </div>
      </div>

      <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-12 flex flex-col lg:flex-row gap-10">
        
        {/* SIDEBAR FILTERS */}
        <aside className="w-full lg:w-72 flex-shrink-0">
          <div className="sticky top-28 space-y-8">
            <div className="flex items-center gap-2 mb-6">
               <SlidersHorizontal size={20} className="text-black" />
               <h2 className="text-xl font-black italic tracking-tighter uppercase">Bộ lọc</h2>
            </div>
            
            {/* Categories */}
            <div className="space-y-4">
               <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-400">Danh mục</h3>
               <div className="flex flex-col gap-2">
                 <button 
                   onClick={() => setSelectedCategory(null)}
                   className={`text-left px-4 py-2.5 rounded-xl text-sm transition-all ${
                     !selectedCategory ? "bg-black text-white font-bold shadow-lg" : "hover:bg-gray-100 text-gray-600"
                   }`}
                 >
                   Tất cả sản phẩm
                 </button>
                 {categories.map(cat => (
                   <button 
                     key={cat.id}
                     onClick={() => setSelectedCategory(cat.id)}
                     className={`text-left px-4 py-2.5 rounded-xl text-sm transition-all ${
                       selectedCategory === cat.id ? "bg-black text-white font-bold shadow-lg" : "hover:bg-gray-100 text-gray-600"
                     }`}
                   >
                     {cat.name}
                   </button>
                 ))}
               </div>
            </div>

            <hr className="border-gray-100" />

            {/* Price Range */}
            <div className="space-y-4">
               <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-400">Khoảng giá (VNĐ)</h3>
               <div className="flex items-center gap-3">
                 <input 
                   type="number" 
                   placeholder="Tối thiểu" 
                   value={minPrice}
                   onChange={(e) => setMinPrice(e.target.value)}
                   className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-sm focus:border-black focus:ring-1 focus:ring-black outline-none transition-all"
                 />
                 <span className="text-gray-400">-</span>
                 <input 
                   type="number" 
                   placeholder="Tối đa" 
                   value={maxPrice}
                   onChange={(e) => setMaxPrice(e.target.value)}
                   className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-sm focus:border-black focus:ring-1 focus:ring-black outline-none transition-all"
                 />
               </div>
               <button 
                 onClick={handleApplyPrice}
                 className="w-full bg-black text-white text-[10px] font-black uppercase tracking-widest py-3 rounded-xl hover:bg-gray-800 transition-all shadow-md"
               >
                 Áp dụng giá
               </button>
            </div>

            {/* Reset Filter */}
            {(selectedCategory || minPrice || maxPrice) && (
               <button 
                 onClick={handleResetFilters}
                 className="w-full mt-4 text-[10px] font-black uppercase tracking-widest text-red-500 hover:text-red-600 transition-colors"
               >
                 Xóa tất cả bộ lọc
               </button>
            )}
          </div>
        </aside>

        {/* RESULTS GRID */}
        <section className="flex-1">
          {loading ? (
             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1,2,3,4,5,6].map(i => (
                  <div key={i} className="animate-pulse">
                     <div className="bg-gray-200 rounded-[2rem] aspect-[4/5] mb-4"></div>
                     <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                     <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                  </div>
                ))}
             </div>
          ) : products.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-12">
              {products.map((p) => (
                <div key={p.id} onClick={() => router.push(`/product/${p.id}`)} className="group cursor-pointer">
                  <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] mb-5 bg-white border border-gray-100 shadow-sm group-hover:shadow-xl transition-all">
                    <img
                      src={p.imageUrl?.[0] ? uploadUrl(p.imageUrl[0]) : "/no-image.png"}
                      className="w-full h-full object-cover group-hover:scale-110 transition duration-700 ease-in-out"
                      alt={p.name}
                    />
                    <div className="absolute top-4 left-4 bg-black/80 backdrop-blur shadow-sm text-white text-[9px] font-black px-3 py-1.5 rounded-full uppercase tracking-widest">
                      {p.categoryRel?.name || p.category || "General"}
                    </div>
                  </div>
                  <div className="px-2">
                    <h3 className="text-sm font-bold text-gray-900 group-hover:text-blue-600 transition-colors mb-1 line-clamp-1">{p.name}</h3>
                    <div className="flex justify-between items-center mt-2">
                      <span className="text-black font-black text-lg">₫{p.price?.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="w-full py-32 flex flex-col items-center justify-center bg-white rounded-[3rem] border border-dashed border-gray-200 shadow-sm">
               <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6">
                  <Search size={32} className="text-gray-300" />
               </div>
               <p className="text-gray-400 font-bold mb-2">Không tìm thấy sản phẩm nào</p>
               <p className="text-xs text-gray-400 text-center max-w-sm mb-6">
                 Rất tiếc, chúng tôi không thể tìm thấy kết quả nào phù hợp với yêu cầu của bạn. Vui lòng thử lại với từ khóa khác hoặc xóa bớt bộ lọc.
               </p>
               <button 
                 onClick={handleResetFilters}
                 className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-black border-b-2 border-black pb-1 hover:text-blue-600 hover:border-blue-600 transition-all"
               >
                 Thử lại <ArrowRight size={14} />
               </button>
            </div>
          )}
        </section>
      </main>
      
      <Footer />
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#fcfcfc] flex items-center justify-center"><div className="w-8 h-8 border-4 border-black border-t-transparent rounded-full animate-spin"></div></div>}>
      <SearchContent />
    </Suspense>
  );
}
