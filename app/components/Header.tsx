"use client";

import { useUser } from "@/app/context/Usercontext";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { ShoppingCart, ClipboardList, Bell, Store, LayoutDashboard, Tag } from "lucide-react";
import axios from "axios";
import { API_URL, uploadUrl } from "@/lib/api";

export default function Header() {
  const { user, loading } = useUser();
  const router = useRouter();
  const [isScrolled, setIsScrolled] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  // SEARCH STATE
  const [query, setQuery] = useState("");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [results, setResults] = useState<any[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);

  // FETCH NOTIFICATIONS COUNT
  useEffect(() => {
    if (!user) {
      setUnreadCount(0);
      return;
    }

    const fetchNotifications = async () => {
      try {
        const res = await axios.get(`${API_URL}/notifications`, { withCredentials: true });
        if (res.data) {
          const unread = res.data.filter((n: any) => !n.isRead).length;
          setUnreadCount(unread);
        }
      } catch (err: any) {
        // Silently handle 401 errors for header polling to avoid disruptive error overlays
        if (err.response?.status !== 401) {
          console.error("Fetch Notifications Error:", err);
        }
      }
    };

    fetchNotifications();
    const interval = setInterval(fetchNotifications, 60000);
    return () => clearInterval(interval);
  }, [user]);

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
        const res = await axios.get(`${API_URL}/search?q=${query}`);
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
      router.push(`/search?q=${encodeURIComponent(query.trim())}`);
      setShowDropdown(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleSearchSubmit();
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 px-8 py-1 flex items-center justify-between ${
        isScrolled ? "bg-white/80 backdrop-blur-md shadow-sm border-b border-gray-100" : "bg-transparent"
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

        {user && user.role !== "admin" && (
          <button 
            onClick={() => router.push("/seller/products")}
            className="hidden md:flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-black transition-colors"
          >
            <Store size={14} />
            Kênh người bán
          </button>
        )}

        {user && user.role === "admin" && (
          <div className="hidden md:flex items-center gap-4">
            <button 
              onClick={() => router.push("/admin/products")}
              className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-cyan-600 hover:text-cyan-700 transition-colors"
            >
              <LayoutDashboard size={14} />
              Quản trị
            </button>
            <button 
              onClick={() => router.push("/admin/categories")}
              className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-black transition-colors"
            >
              <Tag size={14} />
              Danh mục
            </button>
          </div>
        )}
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
          className="w-full bg-gray-100/50 backdrop-blur-sm rounded-full px-6 py-2 text-sm outline-none focus:ring-1 focus:ring-gray-300 transition-all"
        />

        {showDropdown && results.length > 0 && (
          <>
            <div className="fixed inset-0 z-[-1]" onClick={() => setShowDropdown(false)} />
            <div className="absolute top-12 left-0 w-full bg-white shadow-2xl rounded-2xl max-h-80 overflow-y-auto z-50 border border-gray-100 p-2">
              {results.map((item) => (
                <div
                  key={item.id}
                  onClick={() => {
                    router.push(`/product/${item.id}`);
                    setShowDropdown(false);
                  }}
                  className="px-4 py-3 hover:bg-gray-50 cursor-pointer text-sm flex items-center gap-3 transition-colors rounded-xl"
                >
                  <img
                    src={item.imageUrl?.[0] ? uploadUrl(item.imageUrl[0]) : "/no-image.png"}
                    alt=""
                    className="w-10 h-10 object-cover rounded-lg bg-gray-100"
                  />
                  <div className="flex flex-col">
                    <span className="font-bold text-gray-800">{item.name}</span>
                    <span className="text-[10px] font-black text-gray-400">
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
        {user && (
          <div
            onClick={() => router.push("/notifications")}
            className="relative cursor-pointer text-gray-600 hover:text-black transition-colors"
          >
            <Bell size={20} />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[8px] font-bold w-4 h-4 rounded-full flex items-center justify-center border-2 border-white">
                {unreadCount}
              </span>
            )}
          </div>
        )}

        <div
          onClick={() => router.push("/orders")}
          className="cursor-pointer text-gray-600 hover:text-black hidden md:flex items-center gap-2 transition-colors"
        >
          <ClipboardList size={20} />
        </div>

        <div
          onClick={() => router.push("/cart")}
          className="relative cursor-pointer text-gray-600 hover:text-black transition-colors"
        >
          <ShoppingCart size={22} />
        </div>

        <div className="h-6 w-[1px] bg-gray-200 hidden md:block"></div>

        {loading ? (
          <div className="w-8 h-8 bg-gray-100 rounded-full animate-pulse"></div>
        ) : user ? (
          <div className="flex items-center gap-3 cursor-pointer group" onClick={() => router.push("/profile")}>
            <div className="hidden md:block text-right">
              <p className="text-[10px] text-gray-400 uppercase tracking-tighter">Tài khoản</p>
              <p className="text-xs font-black">{user.name}</p>
            </div>
            <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center font-bold text-gray-600 overflow-hidden border border-gray-200 shadow-sm group-hover:border-black transition-colors">
              {user.avatarUrl ? (
                <img src={uploadUrl(user.avatarUrl)} className="w-full h-full object-cover" />
              ) : (
                user.name.charAt(0).toUpperCase()
              )}
            </div>
          </div>
        ) : (
          <button 
            onClick={() => router.push("/login")} 
            className="text-[10px] font-black uppercase tracking-widest bg-black text-white px-6 py-2 rounded-full hover:bg-gray-800 transition-all"
          >
            Đăng nhập
          </button>
        )}
      </div>
    </header>
  );
}