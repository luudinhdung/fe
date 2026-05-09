"use client";

import { useUser } from "@/app/context/Usercontext";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { ShoppingCart, ClipboardList } from "lucide-react";
import axios from "axios";

export default function Header() {
  const { user, loading } = useUser();
  const router = useRouter();
  const [isScrolled, setIsScrolled] = useState(false);

  // SEARCH STATE
  const [query, setQuery] = useState("");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [results, setResults] = useState<any[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);

  // Xử lý cuộn chuột đổi màu header
  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // GỌI API GỢI Ý NHANH (Dropdown)
  useEffect(() => {
    const fetchSearch = async () => {
      if (query.trim().length < 1) {
        setResults([]);
        setShowDropdown(false);
        return;
      }
      try {
        const res = await axios.get(`http://localhost:3001/search/search?q=${query}`);
        setResults(res.data.data || res.data);
        setShowDropdown(true);
      } catch (err) {
        console.error("Search Error:", err);
      }
    };

    const timeout = setTimeout(fetchSearch, 300);
    return () => clearTimeout(timeout);
  }, [query]);

  // HÀM ĐIỀU HƯỚNG TÌM KIẾM CHÍNH
  const handleSearchSubmit = () => {
    if (query.trim()) {
      router.push(`/clothes?search=${encodeURIComponent(query.trim())}`);
      setShowDropdown(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleSearchSubmit();
  };

  return (
   <header
  className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 px-8 py-1 flex items-center justify-between ${
    isScrolled ? "bg-white/80 backdrop-blur-md shadow-sm" : "bg-transparent"
  }`}
>
      {/* LOGO */}
      <div className="flex items-center gap-8">
        <h1
          onClick={() => router.push("/")}
          className="text-2xl font-black tracking-tighter cursor-pointer italic text-gray-900"
        >
          STELLA.
        </h1>
      </div>

    {/* SEARCH BOX */}
<div className="flex-1 max-w-md mx-10 relative hidden sm:block self-start mt-1">
  <input
    value={query}
    onChange={(e) => setQuery(e.target.value)}
    onKeyDown={handleKeyDown}
    onFocus={() => query.length > 0 && setShowDropdown(true)}
    type="text"
    placeholder="Tìm kiếm ..."
    className="w-full bg-gray-100 rounded-full px-6 py-2 text-sm outline-none focus:ring-1 focus:ring-gray-300"
  />

  {/* DROPDOWN RESULTS */}
  {showDropdown && results.length > 0 && (
    <>
      <div className="fixed inset-0 z-[-1]" onClick={() => setShowDropdown(false)} />
      <div className="absolute top-12 left-0 w-full bg-white shadow-lg rounded-xl max-h-80 overflow-y-auto z-50 border border-gray-100">
        {results.map((item) => (
          <div
            key={item.id}
            onClick={() => {
              router.push(`/product/${item.id}`);
              setShowDropdown(false);
            }}
            className="px-4 py-3 hover:bg-gray-50 cursor-pointer text-sm flex items-center gap-3 transition-colors"
          >
            <img
              src={item.imageUrl?.[0] || "/no-image.png"}
              alt=""
              className="w-10 h-10 object-cover rounded bg-gray-100"
            />
            <div className="flex flex-col">
              <span className="font-medium text-gray-800">{item.name}</span>
              <span className="text-xs text-gray-500">
                ₫{item.price?.toLocaleString()}
              </span>
            </div>
          </div>
        ))}
      </div>
    </>
  )}

  <span
    onClick={handleSearchSubmit}
    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 cursor-pointer hover:text-black transition"
  >
    🔍
  </span>
</div>

      {/* RIGHT MENU */}
      <div className="flex items-center gap-6">
     <div
  onClick={() => router.push("/orders")}
  className="cursor-pointer text-gray-600 hover:text-red-500 hidden md:flex items-center gap-2"
>
  <ClipboardList size={20} />
</div>

<div
  onClick={() => router.push("/cart")}
  className="relative cursor-pointer text-gray-600 hover:text-red-500"
>
  <ShoppingCart size={24} />
  
  <span className="absolute -top-1 -right-2 bg-black text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center">
    0
  </span>
</div>

        <div className="h-6 w-[1px] bg-gray-200 hidden md:block"></div>

        {loading ? (
          <div className="w-8 h-8 bg-gray-100 rounded-full animate-pulse"></div>
        ) : user ? (
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => router.push("/profile")}>
            <div className="hidden md:block text-right">
              <p className="text-[10px] text-gray-400 uppercase">Chào mừng</p>
              <p className="text-xs font-bold">{user.name}</p>
            </div>
            <div className="w-8 h-8 bg-cyan-100 rounded-full flex items-center justify-center font-bold text-cyan-600">
              {user.name.charAt(0).toUpperCase()}
            </div>
          </div>
        ) : (
          <button onClick={() => router.push("/login")} className="text-xs font-bold uppercase border-b-2 border-black">Sign In</button>
        )}
      </div>
    </header>
  );
}