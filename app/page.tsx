/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useEffect, useState, useRef } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion";
import {
  Truck,
  ShieldCheck,
  RotateCcw,
  Clock,
  ArrowRight,
  Star,
  TrendingUp,
  Filter,
  X,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import Header from "./components/Header";
import { useUser } from "@/app/context/Usercontext";
import Footer from "./components/Footer";
import { API_URL, uploadUrl } from "@/lib/api";

export default function ClothesPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  // FILTERS
  const [category, setCategory] = useState("");
  const [size, setSize] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  const [dbCategories, setDbCategories] = useState<any[]>([]);

  const router = useRouter();
  const { user, loading: userLoading } = useUser();
  const heroRef = useRef(null);
  const { scrollY } = useScroll();
  const y1 = useTransform(scrollY, [0, 500], [0, 200]);

  const fetchHomeData = async () => {
    try {
      const catRes = await axios.get(`${API_URL}/products/categories`);
      setDbCategories(catRes.data);
    } catch (err) {
      console.error("Home Fetch Error:", err);
    }
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      let url = `${API_URL}/products/filter?`;
      if (category) url += `categoryId=${category}&`;
      if (size) url += `size=${size}&`;
      if (minPrice) url += `minPrice=${minPrice}&`;
      if (maxPrice) url += `maxPrice=${maxPrice}&`;

      const res = await axios.get(url);
      setProducts(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHomeData();
  }, []);

  useEffect(() => {
    fetchData();
  }, [category, size, minPrice, maxPrice]);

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

  const sizes = ["X", "XL", "XXL"];

  const features = [
    { icon: <Truck size={20} />, title: "Miễn phí vận chuyển", desc: "Đơn hàng từ 500k" },
    { icon: <ShieldCheck size={20} />, title: "Bảo hành 12 tháng", desc: "Cam kết chính hãng" },
    { icon: <RotateCcw size={20} />, title: "Đổi trả dễ dàng", desc: "Trong vòng 30 ngày" },
    { icon: <Clock size={20} />, title: "Hỗ trợ 24/7", desc: "Tư vấn tận tâm" },
  ];

  return (
    <div className="bg-[#fcfcfc] min-h-screen font-sans selection:bg-black selection:text-white">
      <Header />

      {/* HERO SECTION */}
      <section ref={heroRef} className="relative h-[90vh] w-full overflow-hidden flex items-center">
        <motion.div
          style={{ y: y1 }}
          className="absolute inset-0 z-0"
        >
          <img
            src="/images/hero.png"
            alt="Hero"
            className="w-full h-[120%] object-cover object-center brightness-[0.85]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/20 to-transparent" />
        </motion.div>

        <div className="max-w-7xl mx-auto px-6 relative z-10 w-full">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="max-w-2xl text-white"
          >
            <span className="inline-block px-4 py-1.5 bg-white/10 backdrop-blur-md rounded-full text-[10px] font-black uppercase tracking-[0.3em] mb-6 border border-white/20">
              Bộ sưu tập mới 2026
            </span>
            <h1 className="text-6xl md:text-8xl font-black italic tracking-tighter leading-[0.9] mb-8">
              KHẲNG ĐỊNH <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400">PHONG CÁCH.</span>
            </h1>
            <p className="text-lg text-gray-200 mb-10 max-w-lg font-medium leading-relaxed">
              Khám phá những thiết kế mới nhất mang phong cách tối giản và sang trọng. Nâng tầm phong cách của bạn cùng Stella.
            </p>
            <div className="flex flex-wrap gap-4">
              <button
                onClick={() => document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' })}
                className="group bg-white text-black px-8 py-4 rounded-full text-xs font-black uppercase tracking-widest flex items-center gap-3 hover:bg-black hover:text-white transition-all duration-300 shadow-xl"
              >
                Mua ngay
                <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
              </button>
              <button className="px-8 py-4 rounded-full text-xs font-black uppercase tracking-widest text-white border border-white/30 backdrop-blur-sm hover:bg-white/10 transition-all">
                Xem Lookbook
              </button>
            </div>
          </motion.div>
        </div>

        {/* Floating Scroll Indicator */}
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-white/50"
        >
          <span className="text-[10px] font-black uppercase tracking-[0.2em]">Cuộn xuống</span>
          <div className="w-px h-12 bg-gradient-to-b from-white/50 to-transparent" />
        </motion.div>
      </section>

      {/* FEATURES BAR */}
      <section className="bg-white border-b border-gray-100 py-10">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {features.map((f, i) => (
              <div key={i} className="flex items-center gap-4 group">
                <div className="w-12 h-12 rounded-2xl bg-gray-50 flex items-center justify-center text-black group-hover:bg-black group-hover:text-white transition-colors duration-300">
                  {f.icon}
                </div>
                <div>
                  <h4 className="text-xs font-black uppercase tracking-wider text-gray-900">{f.title}</h4>
                  <p className="text-[10px] text-gray-500 font-medium">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CATEGORY SHOWCASE */}
      <section className="py-24 bg-[#fcfcfc]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex justify-between items-end mb-12">
            <div>
              <span className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-400 mb-2 block">Cảm hứng của bạn</span>
              <h2 className="text-4xl font-black italic tracking-tighter">DANH MỤC NỔI BẬT</h2>
            </div>
            <button className="text-[10px] font-black uppercase tracking-widest border-b-2 border-black pb-1">Xem tất cả</button>
          </div>

          <div className="relative group/slider">
            {/* Left Arrow */}
            <button
              onClick={() => {
                const container = document.getElementById('category-slider');
                if (container) container.scrollBy({ left: -400, behavior: 'smooth' });
              }}
              className="absolute -left-6 top-1/2 -translate-y-1/2 z-20 w-12 h-12 bg-white rounded-full shadow-2xl border border-gray-100 flex items-center justify-center text-black opacity-0 group-hover/slider:opacity-100 transition-opacity hover:bg-black hover:text-white"
            >
              <ChevronLeft size={24} />
            </button>

            {/* Scroll Container */}
            <div
              id="category-slider"
              className="flex gap-6 overflow-x-auto no-scrollbar scroll-smooth pb-4 px-2"
              style={{ scrollSnapType: 'x mandatory' }}
            >
              {dbCategories.map((cat, i) => {
                const getCategoryImage = (name: string) => {
                  const n = name.toLowerCase();
                  if (n.includes("ao") || n.includes("áo")) return "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?q=80&w=1000";
                  if (n.includes("quan") || n.includes("quần")) return "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?q=80&w=1000";
                  if (n.includes("giay") || n.includes("giày")) return "https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=1000";
                  if (n.includes("dep") || n.includes("dép")) return "http://localhost:3001/uploads/1778083518934-artboard-4-b47cd929-234c-43ec-b07c-50f6bc4cbf2f.webp";
                  if (n.includes("laptop") || n.includes("máy tính")) return "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?q=80&w=1000";
                  return "https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?q=80&w=1000";
                };

                return (
                  <motion.div
                    key={cat.id}
                    style={{ scrollSnapAlign: 'start' }}
                    whileHover={{ y: -10 }}
                    onClick={() => {
                      setCategory(cat.id.toString());
                      document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="flex-shrink-0 w-[300px] md:w-[350px] relative h-[450px] rounded-[3rem] overflow-hidden cursor-pointer shadow-xl shadow-gray-200/50"
                  >
                    <img
                      src={getCategoryImage(cat.name)}
                      alt={cat.name}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/20 to-transparent opacity-80 group-hover:opacity-100 transition-opacity" />
                    <div className="absolute bottom-10 left-10 right-10">
                      <h3 className="text-3xl font-black text-white italic tracking-tighter mb-2 drop-shadow-lg uppercase">{cat.name}</h3>
                      <span className="text-[10px] font-black uppercase tracking-widest text-white/70 flex items-center gap-2 group-hover:text-white transition-colors">
                        Khám phá ngay <ArrowRight size={12} />
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* Right Arrow */}
            <button
              onClick={() => {
                const container = document.getElementById('category-slider');
                if (container) container.scrollBy({ left: 400, behavior: 'smooth' });
              }}
              className="absolute -right-6 top-1/2 -translate-y-1/2 z-20 w-12 h-12 bg-white rounded-full shadow-2xl border border-gray-100 flex items-center justify-center text-black opacity-0 group-hover/slider:opacity-100 transition-opacity hover:bg-black hover:text-white"
            >
              <ChevronRight size={24} />
            </button>
          </div>
        </div>
      </section>

      {/* TRENDING / FEATURED SECTION */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col items-center text-center mb-16">
            <div className="flex items-center gap-2 text-orange-500 mb-4">
              <TrendingUp size={16} />
              <span className="text-[10px] font-black uppercase tracking-[0.3em]">Đang thịnh hành</span>
            </div>
            <h2 className="text-5xl font-black italic tracking-tighter mb-4">THỊNH HÀNH</h2>
            <div className="w-20 h-1 bg-black rounded-full" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {products.slice(0, 4).map((p, i) => (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                onClick={() => router.push(`/product/${p.id}`)}
                className="group cursor-pointer"
              >
                <div className="aspect-[3/4] rounded-[2rem] overflow-hidden bg-gray-50 mb-6 relative">
                  <img
                    src={p.imageUrl?.[0] ? uploadUrl(p.imageUrl[0]) : "/no-image.png"}
                    alt={p.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-4 right-4">
                    <button className="w-10 h-10 rounded-full bg-white/80 backdrop-blur-md flex items-center justify-center text-black hover:bg-black hover:text-white transition-all shadow-sm">
                      <Star size={16} fill={i === 0 ? "currentColor" : "none"} />
                    </button>
                  </div>
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-gray-900 group-hover:text-cyan-600 transition-colors">{p.name}</h4>
                  <p className="font-black text-lg">₫{p.price?.toLocaleString()}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* MAIN COLLECTION SECTION */}
      <section id="collection" className="py-24 bg-[#fcfcfc]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 mb-16">
            <div>
              <h2 className="text-4xl font-black italic tracking-tighter mb-2">BỘ SƯU TẬP</h2>
              <p className="text-gray-500 text-sm font-medium">Tìm thấy {products.length} sản phẩm phù hợp</p>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex p-1 bg-gray-100 rounded-2xl overflow-x-auto max-w-full no-scrollbar">
                <button
                  onClick={() => setCategory("")}
                  className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${category === "" ? "bg-white text-black shadow-sm" : "text-gray-400 hover:text-gray-600"
                    }`}
                >
                  Tất cả
                </button>
                {dbCategories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setCategory(cat.id.toString())}
                    className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${category === cat.id.toString() ? "bg-white text-black shadow-sm" : "text-gray-400 hover:text-gray-600"
                      }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`p-3 rounded-2xl border transition-all md:hidden ${showFilters ? "bg-black text-white border-black" : "bg-white border-gray-200 text-gray-600"}`}
              >
                <Filter size={20} />
              </button>
            </div>
          </div>

          <div className="flex flex-col lg:flex-row gap-12">
            {/* SIDEBAR FILTERS (Desktop) */}
            <aside className={`w-full lg:w-64 flex flex-col gap-10 lg:sticky lg:top-32 self-start ${showFilters ? "block" : "hidden md:flex"}`}>
              <div className="flex justify-between items-center md:hidden mb-4">
                <h3 className="font-black text-xl italic tracking-tighter">BỘ LỌC</h3>
                <button onClick={() => setShowFilters(false)}><X /></button>
              </div>

              {/* Sizes */}
              <div>
                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-6">Kích cỡ</h3>
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={() => setSize("")}
                    className={`w-12 h-12 rounded-2xl text-[10px] font-black border transition-all ${size === "" ? "bg-black text-white border-black shadow-lg shadow-gray-200" : "border-gray-200 text-gray-400 hover:border-black hover:text-black bg-white"}`}
                  >
                    Tất cả
                  </button>
                  {sizes.map(s => (
                    <button
                      key={s}
                      onClick={() => setSize(s)}
                      className={`w-12 h-12 rounded-2xl text-[10px] font-black border transition-all ${size === s ? "bg-black text-white border-black shadow-lg shadow-gray-200" : "border-gray-200 text-gray-400 hover:border-black hover:text-black bg-white"}`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price Range */}
              <div>
                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-6">Khoảng giá</h3>
                <div className="flex flex-col gap-3 mb-6">
                  <div className="relative">
                    <input
                      type="number"
                      placeholder="Từ (₫)"
                      value={minPrice}
                      onChange={(e) => setMinPrice(e.target.value)}
                      className="w-full bg-white border border-gray-100 rounded-2xl px-5 py-3 text-xs outline-none focus:border-black transition-all shadow-sm"
                    />
                  </div>
                  <div className="relative">
                    <input
                      type="number"
                      placeholder="Đến (₫)"
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(e.target.value)}
                      className="w-full bg-white border border-gray-100 rounded-2xl px-5 py-3 text-xs outline-none focus:border-black transition-all shadow-sm"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-2">
                  {[
                    { label: "100k - 500k", min: 100000, max: 500000 },
                    { label: "500k - 1tr", min: 500000, max: 1000000 },
                    { label: "1tr - 3tr", min: 1000000, max: 3000000 },
                    { label: "Trên 3tr", min: 3000000, max: 99999999 },
                  ].map((range, idx) => (
                    <button
                      key={idx}
                      onClick={() => { setMinPrice(range.min.toString()); setMaxPrice(range.max.toString()); }}
                      className="text-[9px] font-black uppercase tracking-widest px-4 py-3 bg-white border border-gray-100 rounded-xl hover:bg-black hover:text-white transition-all text-left flex justify-between items-center group"
                    >
                      {range.label}
                      <ArrowRight size={12} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Reset */}
              <button
                onClick={() => {
                  setCategory("");
                  setSize("");
                  setMinPrice("");
                  setMaxPrice("");
                }}
                className="text-[10px] font-black uppercase tracking-widest text-red-500 hover:text-red-700 transition flex items-center gap-2 mt-4"
              >
                <RotateCcw size={14} /> Làm mới bộ lọc
              </button>
            </aside>

            {/* PRODUCT GRID */}
            <div className="flex-1 min-h-[400px]">
              <AnimatePresence mode="popLayout">
                {loading ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-x-8 gap-y-12">
                    {Array.from({ length: 6 }).map((_, index) => (
                      <div key={index} className="space-y-6">
                        <div className="aspect-[3/4] bg-gray-100 rounded-[2rem] animate-pulse" />
                        <div className="h-4 bg-gray-100 rounded-full w-2/3 animate-pulse" />
                        <div className="h-4 bg-gray-100 rounded-full w-1/3 animate-pulse" />
                      </div>
                    ))}
                  </div>
                ) : (
                  <motion.div
                    layout
                    className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-x-8 gap-y-12"
                  >
                    {products.map((p: any) => {
                      const isOutOfStock = !p.stock || p.stock <= 0;
                      return (
                        <motion.div
                          layout
                          key={p.id}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0, scale: 0.9 }}
                          onClick={() => !isOutOfStock && router.push(`/product/${p.id}`)}
                          className={`group flex flex-col h-full ${isOutOfStock ? "cursor-not-allowed opacity-60" : "cursor-pointer"}`}
                        >
                          <div className="relative aspect-[3/4] w-full rounded-[2.5rem] mb-6 bg-white border border-gray-100 shadow-sm overflow-hidden transition-all duration-700 ease-out group-hover:shadow-2xl group-hover:shadow-gray-200 group-hover:-translate-y-2">
                            <img
                              src={p.imageUrl?.[0] ? uploadUrl(p.imageUrl[0]) : "/no-image.png"}
                              className={`absolute inset-0 w-full h-full object-cover transition duration-1000 ${isOutOfStock ? "grayscale" : "group-hover:scale-110"}`}
                              alt={p.name}
                            />

                            {/* Hover Overlay */}
                            {!isOutOfStock && (
                              <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-center justify-center">
                                <div className="bg-white text-black px-6 py-3 rounded-full text-[10px] font-black uppercase tracking-widest translate-y-4 group-hover:translate-y-0 transition-transform duration-500 shadow-xl">
                                  Xem chi tiết
                                </div>
                              </div>
                            )}

                            {isOutOfStock && (
                              <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] flex items-center justify-center">
                                <span className="bg-red-500 text-white text-[10px] font-black uppercase tracking-widest px-6 py-3 rounded-full shadow-xl">Hết hàng</span>
                              </div>
                            )}
                          </div>

                          <div className="space-y-2 px-2">
                            <div className="flex justify-between items-start gap-4">
                              <h3 className={`text-sm font-bold transition-colors line-clamp-2 leading-tight ${isOutOfStock ? "text-gray-400" : "text-gray-800 group-hover:text-cyan-600"}`}>
                                {p.name}
                              </h3>
                            </div>
                            <div className="flex justify-between items-center pt-2">
                              <span className={`font-black text-xl tracking-tighter ${isOutOfStock ? "text-gray-400" : "text-black"}`}>
                                ₫{p.price?.toLocaleString()}
                              </span>
                              <div className="flex gap-1.5">
                                {p.variants?.slice(0, 3).map((v: any) => (
                                  <span key={v.id} className="text-[8px] border border-gray-200 px-2 py-0.5 rounded-full uppercase font-black text-gray-400">{v.size}</span>
                                ))}
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>

              {!loading && products.length === 0 && (
                <div className="text-center py-40 bg-gray-50 rounded-[4rem] border-2 border-dashed border-gray-100 flex flex-col items-center">
                  <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mb-6 shadow-sm">
                    <X className="text-gray-200" size={32} />
                  </div>
                  <p className="text-gray-400 font-bold italic text-lg mb-4">Không tìm thấy sản phẩm nào phù hợp.</p>
                  <button
                    onClick={() => { setCategory(""); setSize(""); setMinPrice(""); setMaxPrice(""); }}
                    className="bg-black text-white px-8 py-3 rounded-full text-[10px] font-black uppercase tracking-widest shadow-xl hover:scale-105 transition-transform"
                  >
                    Xem tất cả sản phẩm
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* NEWSLETTER / CTA */}
      <section className="py-24 bg-black text-white overflow-hidden relative">
        <div className="absolute top-0 right-0 w-1/3 h-full bg-gradient-to-l from-white/5 to-transparent skew-x-12 translate-x-20" />
        <div className="max-w-7xl mx-auto px-6 relative z-10 text-center">
          <span className="text-[10px] font-black uppercase tracking-[0.5em] text-gray-500 mb-6 block">Tham gia cộng đồng</span>
          <h2 className="text-5xl md:text-7xl font-black italic tracking-tighter mb-10">NHẬN ƯU ĐÃI ĐẾN 30%</h2>
          <p className="text-gray-400 max-w-xl mx-auto mb-12 text-sm leading-relaxed">
            Đăng ký nhận bản tin của Stella để cập nhật những bộ sưu tập mới nhất và nhận ngay voucher giảm giá cho đơn hàng đầu tiên.
          </p>
          <div className="max-w-md mx-auto flex gap-4">
            <input
              type="email"
              placeholder="Email của bạn..."
              className="flex-1 bg-white/10 border border-white/20 rounded-full px-8 py-4 text-xs outline-none focus:bg-white/20 transition-all"
            />
            <button className="bg-white text-black px-8 py-4 rounded-full text-[10px] font-black uppercase tracking-widest hover:bg-cyan-500 hover:text-white transition-all shadow-xl shadow-white/5">
              Đăng ký
            </button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}