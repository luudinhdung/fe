"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@/app/context/Usercontext";
import { 
  Users, 
  Package, 
  CircleDollarSign, 
  TrendingUp, 
  ArrowUpRight, 
  Activity 
} from "lucide-react";

export default function AdminPage() {
  const { user, loading } = useUser();
  const router = useRouter();
const [revenue, setRevenue] = useState(0);
const [userCount, setUserCount] = useState(0);
const [productCount, setProductCount] = useState(0);
const [views, setViews] = useState(0);

useEffect(() => {
  if (!user || user.role !== "admin") return;

  const fetchViews = async () => {
    const res = await fetch("http://localhost:3001/analytics/analytics/view");
    const data = await res.json();

    setViews(data.totalViews || 0);
  };

  fetchViews();
}, [user]);
console.log(views);

 useEffect(() => {
      if (!loading && user && user.role !== "admin") {
        router.push("/");
      }
    }, [user, loading]);


    useEffect(() => {
  if (!user || user.role !== "admin") return;

  const fetchRevenue = async () => {
    try {
      const res = await fetch("http://localhost:3001/products/revenue", {
        credentials: "include",
      });

      const data = await res.json();
      
      setRevenue(data.totalRevenue || 0);
    } catch (err) {
      console.error(err);
    }
  };

  fetchRevenue();
}, [user]);
useEffect(() => {
  if (!user || user.role !== "admin") return;

  const fetchUsers = async () => {
    try {
      const res = await fetch("http://localhost:3001/users/users/customers", {
        credentials: "include",
      });

      const data = await res.json();

      // nếu API trả array
      setUserCount(data.length || 0);

    } catch (err) {
      console.error(err);
    }
  };

  fetchUsers();
}, [user]);

useEffect(() => {
  if (!user || user.role !== "admin") return;

  const fetchProducts = async () => {
    try {
      const res = await fetch("http://localhost:3001/products/products", {
        credentials: "include",
      });

      const data = await res.json();

      // nếu API trả array
      setProductCount(data.length || 0);

      // nếu API dạng { data: [...] }
      // setProductCount(data.data.length || 0);

    } catch (err) {
      console.error(err);
    }
  };

  fetchProducts();
}, [user]);
    if (loading) return <p>Loading...</p>;

    if (!user || user.role !== "admin") return null;
    
  if (!user || user.role !== "admin") return null;


  const handleExport = async () => {
  const month = prompt("Nhập tháng (ví dụ: 5 hoặc 05)");

  if (!month) return;

  try {
    const res = await fetch(
      `http://localhost:3001/analytics/analytics/export?month=${month}`,
      {
        method: "GET",
        credentials: "include",
      }
    );

    const blob = await res.blob();

    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `bao-cao-thang-${month}.xlsx`;
    a.click();

    window.URL.revokeObjectURL(url);
  } catch (err) {
    console.error(err);
  }
};
  // Dữ liệu giả lập để hiển thị
const stats = [
  { 
    label: "Tổng doanh thu", 
    value: `₫${revenue.toLocaleString()}`, 
    icon: CircleDollarSign, 
    trend: "+12%", 
    color: "text-emerald-500" 
  },
  { 
    label: "Sản phẩm", 
    value: productCount.toString(), // ✅ REAL DATA
    icon: Package, 
    trend: "+5", 
    color: "text-blue-500" 
  },
 { 
  label: "Khách hàng", 
  value: userCount.toString(), // ✅ REAL DATA
  icon: Users, 
  trend: "+18%", 
  color: "text-purple-500" 
},
{ 
  label: "Lượt truy cập", 
  value: views.toString(),
  icon: Activity, 
  trend: "+24%", 
  color: "text-orange-500" 
},
];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Welcome Header */}
      <div>
        <h1 className="text-3xl font-bold text-white tracking-tight">Tổng Quan</h1>
        <p className="text-zinc-500 mt-2">Chào mừng trở lại, <span className="text-blue-500 font-medium">{user.name || "Admin"}</span>. Đây là những gì đang diễn ra hôm nay.</p>
        <button
  onClick={handleExport}
  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-xl text-sm font-medium"
>
  Xuất báo cáo Excel
</button>     
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <div key={index} className="bg-[#0a0a0a] border border-zinc-800 p-6 rounded-2xl hover:border-zinc-700 transition-all group">
            <div className="flex justify-between items-start">
              <div className={`p-3 rounded-xl bg-zinc-900 ${stat.color} group-hover:scale-110 transition-transform`}>
                <stat.icon size={24} />
              </div>
              <span className="flex items-center text-xs font-medium text-emerald-500 bg-emerald-500/10 px-2 py-1 rounded-full">
                {stat.trend} <ArrowUpRight size={12} className="ml-1" />
              </span>
            </div>
            <div className="mt-4">
              <p className="text-sm text-zinc-500 font-medium uppercase tracking-wider">{stat.label}</p>
              <h3 className="text-2xl font-bold text-white mt-1">{stat.value}</h3>
            </div>
          </div>
        ))}
      </div>

      {/* Main Content Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Biểu đồ giả lập (Placeholder) */}
        <div className="lg:col-span-2 bg-[#0a0a0a] border border-zinc-800 rounded-2xl p-6 h-[400px] flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-lg flex items-center gap-2">
              <TrendingUp size={18} className="text-blue-500" /> Doanh thu theo thời gian
            </h3>
            <select className="bg-zinc-900 border border-zinc-800 text-xs rounded-lg px-3 py-1.5 outline-none focus:ring-1 focus:ring-blue-500 text-zinc-400">
               <option>7 ngày qua</option>
               <option>30 ngày qua</option>
            </select>
          </div>
          <div className="flex-1 border-2 border-dashed border-zinc-800 rounded-xl flex items-center justify-center text-zinc-600 italic">
            [ Biểu đồ tăng trưởng doanh thu sẽ hiển thị ở đây ]
          </div>
        </div>

        {/* Hoạt động gần đây */}
        <div className="bg-[#0a0a0a] border border-zinc-800 rounded-2xl p-6 flex flex-col">
          <h3 className="font-bold text-lg mb-6">Hoạt động gần đây</h3>
          <div className="space-y-6 flex-1">
            {[1, 2, 3, 4].map((item) => (
              <div key={item} className="flex gap-4 items-center">
                <div className="w-10 h-10 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-xs font-bold text-blue-500">
                  U{item}
                </div>
                <div className="flex-1">
                  <p className="text-sm text-zinc-200"><span className="font-bold">User {item}</span> vừa mua 1 đơn hàng</p>
                  <p className="text-[10px] text-zinc-600 uppercase">2 phút trước</p>
                </div>
              </div>
            ))}
          </div>
          <button className="mt-6 w-full py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-xl text-sm transition-colors">
            Xem tất cả
          </button>
        </div>
      </div>
    </div>
  );
}