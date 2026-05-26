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
  Activity,
  PieChart as PieIcon,
  MessageSquare,
  Calendar
} from "lucide-react";
import { API_URL } from "@/lib/api";
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, AreaChart, Area
} from "recharts";

const COLORS = ["#10b981", "#3b82f6", "#8b5cf6", "#f59e0b", "#ef4444", "#ec4899", "#06b6d4"];

const getInitialDate = (key: string, isStart: boolean) => {
  if (typeof window !== "undefined") {
    const stored = localStorage.getItem(key);
    if (stored) return stored;
  }
  const d = new Date();
  if (isStart) d.setDate(d.getDate() - 6);
  return d.toISOString().split("T")[0];
};

function useDateRange(keyPrefix: string) {
  const [start, setStart] = useState<string>(() => getInitialDate(`${keyPrefix}Start`, true));
  const [end, setEnd] = useState<string>(() => getInitialDate(`${keyPrefix}End`, false));

  useEffect(() => {
    localStorage.setItem(`${keyPrefix}Start`, start);
    localStorage.setItem(`${keyPrefix}End`, end);
  }, [start, end, keyPrefix]);

  return [start, setStart, end, setEnd] as const;
}

const DatePicker = ({ start, setStart, end, setEnd }: any) => (
  <div className="flex items-center gap-2 bg-[#0a0a0a] border border-zinc-800 rounded-xl p-1 px-3 shadow-lg z-20">
    <Calendar size={14} className="text-zinc-400" />
    <input 
      type="date" 
      value={start} 
      onChange={(e) => setStart(e.target.value)} 
      className="bg-transparent text-white text-[10px] sm:text-xs border-none outline-none focus:ring-0 [&::-webkit-calendar-picker-indicator]:filter [&::-webkit-calendar-picker-indicator]:invert p-0 w-20 sm:w-auto"
    />
    <span className="text-zinc-500 text-[10px] sm:text-xs">-</span>
    <input 
      type="date" 
      value={end} 
      onChange={(e) => setEnd(e.target.value)} 
      className="bg-transparent text-white text-[10px] sm:text-xs border-none outline-none focus:ring-0 [&::-webkit-calendar-picker-indicator]:filter [&::-webkit-calendar-picker-indicator]:invert p-0 w-20 sm:w-auto"
    />
  </div>
);

export default function AdminPage() {
  const { user, loading } = useUser();
  const router = useRouter();
  
  const [summary, setSummary] = useState<any>(null);
  const [fetching, setFetching] = useState(true);
  
  const [globalStart, setGlobalStart, globalEnd, setGlobalEnd] = useDateRange("global");
  const [revenueStart, setRevenueStart, revenueEnd, setRevenueEnd] = useDateRange("revenue");
  const [statusStart, setStatusStart, statusEnd, setStatusEnd] = useDateRange("status");
  const [categoryStart, setCategoryStart, categoryEnd, setCategoryEnd] = useDateRange("category");
  const [usersStart, setUsersStart, usersEnd, setUsersEnd] = useDateRange("users");
  const [productsStart, setProductsStart, productsEnd, setProductsEnd] = useDateRange("products");

  useEffect(() => {
    if (!loading && user && user.role !== "admin") {
      router.push("/");
    }
  }, [user, loading]);

  const fetchSummary = async () => {
    try {
      if (!summary) {
        setFetching(true);
      }
      const params = new URLSearchParams({
        globalStart, globalEnd,
        revenueStart, revenueEnd,
        statusStart, statusEnd,
        categoryStart, categoryEnd,
        usersStart, usersEnd,
        productsStart, productsEnd,
      });
      const res = await fetch(`${API_URL}/analytics/summary?${params.toString()}`, {
        credentials: "include",
        cache: "no-store"
      });
      const data = await res.json();
      setSummary(data);
    } catch (err) {
      console.error(err);
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    if (user?.role === "admin") {
      fetchSummary();
    }
  }, [user, globalStart, globalEnd, revenueStart, revenueEnd, statusStart, statusEnd, categoryStart, categoryEnd, usersStart, usersEnd, productsStart, productsEnd]);

  if (loading || fetching) return (
    <div className="min-h-[400px] flex items-center justify-center">
       <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  if (!user || user.role !== "admin") return null;

  const handleExport = async () => {
    const userInput = prompt("Nhập tháng cần xuất (chỉ nhập số, ví dụ: 5):");
    if (!userInput) return;
    
    // Extract only digits from user input in case they type "tháng 5"
    const month = userInput.replace(/\D/g, "");
    if (!month) {
      alert("Vui lòng chỉ nhập số (1-12)");
      return;
    }

    try {
      const res = await fetch(`${API_URL}/analytics/export?month=${month}`, {
        credentials: "include",
      });

      if (!res.ok) {
        const error = await res.json();
        alert(`Lỗi xuất file: ${error.message}`);
        return;
      }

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

  const stats = [
    {
      label: "Tổng doanh thu",
      value: `₫${(summary?.stats?.revenue || 0).toLocaleString()}`,
      icon: CircleDollarSign,
      trend: "+12%",
      color: "text-emerald-500"
    },
    {
      label: "Đơn hàng",
      value: summary?.stats?.orders?.toString() || "0",
      icon: Package,
      trend: "+5",
      color: "text-blue-500"
    },
    {
      label: "Khách hàng",
      value: summary?.stats?.users?.toString() || "0",
      icon: Users,
      trend: "+18%",
      color: "text-purple-500"
    },
    {
      label: "Lượt truy cập",
      value: summary?.stats?.views?.toString() || "0",
      icon: Activity,
      trend: "+24%",
      color: "text-orange-500"
    },
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-20">
      {/* Welcome Header */}
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight italic">Stella Analytics.</h1>
          <p className="text-zinc-500 mt-2">Chào mừng trở lại, <span className="text-blue-500 font-medium">{user.name || "Admin"}</span>.</p>
        </div>
        <div className="flex gap-4 items-center">
          <DatePicker start={globalStart} setStart={setGlobalStart} end={globalEnd} setEnd={setGlobalEnd} />
          <button
            onClick={() => router.push("/admin/chat")}
            className="px-6 py-2.5 bg-zinc-800 hover:bg-zinc-700 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-lg flex items-center gap-2"
          >
            <MessageSquare size={14} className="text-cyan-500" />
            Tin nhắn
          </button>
          <button
            onClick={handleExport}
            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-lg shadow-blue-500/20"
          >
            Xuất báo cáo Excel
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <div key={index} className="bg-[#0a0a0a] border border-zinc-800 p-6 rounded-2xl hover:border-zinc-700 transition-all group shadow-xl">
            <div className="flex justify-between items-start">
              <div className={`p-3 rounded-xl bg-zinc-900 ${stat.color} group-hover:scale-110 transition-transform`}>
                <stat.icon size={24} />
              </div>
              <span className="flex items-center text-[10px] font-black uppercase tracking-widest text-emerald-500 bg-emerald-500/10 px-2 py-1 rounded-full">
                {stat.trend}
              </span>
            </div>
            <div className="mt-4">
              <p className="text-[10px] text-zinc-500 font-black uppercase tracking-widest">{stat.label}</p>
              <h3 className="text-2xl font-bold text-white mt-1">{stat.value}</h3>
            </div>
          </div>
        ))}
      </div>

      {/* Section 1: Revenue & Orders */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-[#0a0a0a] border border-zinc-800 rounded-2xl p-6 h-[400px] flex flex-col shadow-2xl relative">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-lg flex items-center gap-2">
              <TrendingUp size={18} className="text-blue-500" /> Doanh thu
            </h3>
            <DatePicker start={revenueStart} setStart={setRevenueStart} end={revenueEnd} setEnd={setRevenueEnd} />
          </div>
          <div className="flex-1 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={summary?.lineChartData || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f1f1f" />
                <XAxis dataKey="date" stroke="#52525b" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis 
                  stroke="#52525b" fontSize={10} tickLine={false} axisLine={false}
                  tickFormatter={(val) => val >= 1000000 ? `${(val/1000000).toFixed(1)}tr` : `${(val/1000).toLocaleString()}k`}
                />
                <Tooltip contentStyle={{ backgroundColor: "#0a0a0a", border: "1px solid #27272a", borderRadius: "12px" }} />
                <Line type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-[#0a0a0a] border border-zinc-800 rounded-2xl p-6 h-[400px] flex flex-col shadow-2xl relative">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-lg flex items-center gap-2">
              <PieIcon size={18} className="text-purple-500" /> Trạng thái đơn hàng
            </h3>
            <DatePicker start={statusStart} setStart={setStatusStart} end={statusEnd} setEnd={setStatusEnd} />
          </div>
          <div className="flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={summary?.pieChartData || []} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                  {(summary?.pieChartData || []).map((_: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: "#0a0a0a", border: "1px solid #27272a", borderRadius: "12px" }} />
                <Legend layout="vertical" verticalAlign="middle" align="right" wrapperStyle={{ fontSize: "10px" }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Section 2: Users & Products Growth */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#0a0a0a] border border-zinc-800 rounded-2xl p-6 h-[350px] flex flex-col shadow-2xl relative">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-lg flex items-center gap-2">
              <Users size={18} className="text-purple-500" /> Khách hàng mới
            </h3>
            <DatePicker start={usersStart} setStart={setUsersStart} end={usersEnd} setEnd={setUsersEnd} />
          </div>
          <div className="flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={summary?.usersGrowthData || []}>
                <defs>
                  <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" stroke="#52525b" fontSize={10} />
                <YAxis stroke="#52525b" fontSize={10} />
                <Tooltip contentStyle={{ backgroundColor: "#0a0a0a", border: "1px solid #27272a" }} />
                <Area type="monotone" dataKey="users" stroke="#8b5cf6" fillOpacity={1} fill="url(#colorUsers)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-[#0a0a0a] border border-zinc-800 rounded-2xl p-6 h-[350px] flex flex-col shadow-2xl relative">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-lg flex items-center gap-2">
              <Package size={18} className="text-blue-500" /> Sản phẩm mới
            </h3>
            <DatePicker start={productsStart} setStart={setProductsStart} end={productsEnd} setEnd={setProductsEnd} />
          </div>
          <div className="flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={summary?.productsGrowthData || []}>
                <defs>
                  <linearGradient id="colorProducts" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" stroke="#52525b" fontSize={10} />
                <YAxis stroke="#52525b" fontSize={10} />
                <Tooltip contentStyle={{ backgroundColor: "#0a0a0a", border: "1px solid #27272a" }} />
                <Area type="monotone" dataKey="products" stroke="#3b82f6" fillOpacity={1} fill="url(#colorProducts)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Section 3: Categories Distribution */}
      <div className="bg-[#0a0a0a] border border-zinc-800 rounded-2xl p-6 h-[400px] flex flex-col shadow-2xl relative">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-bold text-lg flex items-center gap-2">
            <Activity size={18} className="text-cyan-500" /> Phân bố theo Danh mục
          </h3>
          <DatePicker start={categoryStart} setStart={setCategoryStart} end={categoryEnd} setEnd={setCategoryEnd} />
        </div>
        <div className="flex-1">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={summary?.categoryChartData || []} cx="50%" cy="50%" labelLine={false} label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`} outerRadius={100} fill="#8884d8" dataKey="value">
                {(summary?.categoryChartData || []).map((_: any, index: number) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-[#0a0a0a] border border-zinc-800 rounded-2xl p-8 text-center shadow-xl">
         <p className="text-zinc-500 italic text-sm">Hệ thống Stella Admin v1.0.0 - Dữ liệu cập nhật thời gian thực</p>
      </div>
    </div>
  );
}
