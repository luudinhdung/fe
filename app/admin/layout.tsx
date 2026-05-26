"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, 
  Package, 
  Users, 
  ShoppingCart, 
  Settings, 
  LogOut, 
  Bell,
  Search,
  Tag,
  MessageSquare
} from "lucide-react";
import axios from "axios";
import { useRouter } from "next/navigation";
import router from "next/router";
import { useUser } from "../context/Usercontext";
export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
    const { user, loading, setUser } = useUser();
  const pathname = usePathname();
  
  const handleLogout = async () => {
    try {
      await axios.post(
        "http://localhost:3001/auth/logout",
        {},
        {
          withCredentials: true,
        }
      );
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      router.push("/login");
    }
  };

  const menuItems = [
    { name: "Dashboard", icon: LayoutDashboard, href: "/admin" },
    { name: "Sản phẩm", icon: Package, href: "/admin/products" },
    { name: "Danh mục", icon: Tag, href: "/admin/categories" },
    { name: "Người dùng", icon: Users, href: "/admin/users" },
    { name: "Đơn hàng", icon: ShoppingCart, href: "/admin/orders" },
    { name: "Đánh giá", icon: MessageSquare, href: "/admin/reviews" },
  ];

  return (
    <div className="flex min-h-screen bg-[#050505] text-zinc-300 font-sans">
      {/* Sidebar - Cố định bên trái */}
      <aside className="w-72 bg-[#0a0a0a] border-r border-zinc-800/50 flex flex-col sticky top-0 h-screen">
        {/* Logo Section */}
        <div className="p-8">
          <div className="flex items-center gap-3 group cursor-pointer">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-[0_0_20px_rgba(37,99,235,0.3)] group-hover:scale-110 transition-transform">
              <Settings size={20} />
            </div>
            <div>
              <h1 className="text-white font-bold tracking-tight text-lg">CORE ADMIN</h1>
              <p className="text-[10px] text-zinc-500 uppercase tracking-[0.2em]">Management</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-4 space-y-1">
          {menuItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-4 px-4 py-3.5 rounded-xl transition-all duration-300 group ${
                  isActive 
                    ? "bg-blue-600/10 text-blue-500 border border-blue-500/20 shadow-[0_0_15px_rgba(59,130,246,0.1)]" 
                    : "hover:bg-zinc-800/50 hover:text-white"
                }`}
              >
                <Icon size={20} className={isActive ? "text-blue-500" : "text-zinc-500 group-hover:text-zinc-300"} />
                <span className="text-sm font-medium">{item.name}</span>
                {isActive && (
                  <div className="ml-auto w-1.5 h-1.5 rounded-full bg-blue-500 shadow-[0_0_8px_#3b82f6]" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Footer Sidebar */}
        <div className="p-6 border-t border-zinc-800/50">
  <button
    onClick={handleLogout}
    className="flex items-center gap-4 px-4 py-3 w-full text-zinc-500 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-all duration-300"
  >
    <LogOut size={20} />

    <span className="text-sm font-medium">
      Đăng xuất
    </span>
  </button>
</div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col">
        {/* Top Header */}
        <header className="h-20 border-b border-zinc-800/50 bg-[#050505]/80 backdrop-blur-xl sticky top-0 z-50 px-8 flex items-center justify-between">
          <div className="relative w-96 group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600 group-focus-within:text-blue-500 transition-colors" size={18} />
            <input 
              type="text" 
              placeholder="Tìm kiếm nhanh..." 
              className="w-full bg-zinc-900/50 border border-zinc-800 rounded-full py-2 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500/50 transition-all"
            />
          </div>

          <div className="flex items-center gap-6">
            <button className="relative text-zinc-400 hover:text-white transition-colors">
              <Bell size={20} />
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-blue-600 rounded-full border-2 border-[#050505]"></span>
            </button>
            <div className="h-8 w-[1px] bg-zinc-800" />
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-sm font-semibold text-white">Admin User</p>
                <p className="text-[10px] text-zinc-500 font-medium uppercase tracking-tighter">Super Admin</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 border border-white/10 shadow-lg" />
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-8">
          <div className="max-w-[1400px] mx-auto animate-in fade-in duration-700">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}