"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { Plus, Trash2, Tag, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import { API_URL } from "@/lib/api";

export default function CategoryManagement() {
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [newName, setNewName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);

  const fetchCategories = async () => {
    try {
      const res = await axios.get(`${API_URL}/products/categories`);
      setCategories(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setSubmitting(true);
    setMessage(null);
    try {
      await axios.post(`${API_URL}/products/categories`, { name: newName }, { withCredentials: true });
      setNewName("");
      setMessage({ text: "Thêm danh mục thành công!", type: "success" });
      fetchCategories();
    } catch (err: any) {
      console.error(err);
      setMessage({ text: err.response?.data?.message || "Lỗi khi thêm danh mục", type: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Bạn có chắc chắn muốn xóa danh mục này? Hệ thống sẽ cập nhật lại các sản phẩm liên quan.")) return;
    try {
      await axios.delete(`${API_URL}/products/categories/${id}`, { withCredentials: true });
      setMessage({ text: "Đã xóa danh mục", type: "success" });
      fetchCategories();
    } catch (err) {
      console.error(err);
      setMessage({ text: "Lỗi khi xóa danh mục", type: "error" });
    }
  };

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black italic tracking-tighter text-white uppercase">Danh Mục Sản Phẩm</h1>
          <p className="text-zinc-500 text-[10px] font-black uppercase tracking-[0.3em] mt-1">Quản lý hệ thống phân loại toàn sàn</p>
        </div>
      </div>

      {message && (
        <div className={`p-4 rounded-2xl flex items-center gap-3 animate-in fade-in slide-in-from-top-2 duration-300 ${
          message.type === "success" ? "bg-green-500/10 text-green-500 border border-green-500/20" : "bg-red-500/10 text-red-500 border border-red-500/20"
        }`}>
          {message.type === "success" ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
          <span className="text-xs font-bold">{message.text}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form thêm mới */}
        <div className="lg:col-span-1">
          <div className="bg-[#111] p-8 rounded-[2rem] border border-zinc-800 shadow-2xl">
            <h2 className="text-xs font-black uppercase tracking-widest text-zinc-400 mb-8 flex items-center gap-2">
              <Plus size={16} /> Tạo danh mục mới
            </h2>
            <form onSubmit={handleAdd} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Tên hiển thị</label>
                <input 
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="VD: Đồ điện tử, Phụ kiện..."
                  className="w-full bg-zinc-900/50 border border-zinc-800 rounded-2xl px-5 py-4 text-sm font-bold text-white outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 transition-all placeholder:text-zinc-700"
                />
              </div>
              <button 
                disabled={submitting}
                className="w-full bg-blue-600 text-white font-black uppercase tracking-[0.2em] py-4 rounded-2xl hover:bg-blue-700 transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-xl shadow-blue-500/10 active:scale-[0.98]"
              >
                {submitting ? <Loader2 className="animate-spin" size={16} /> : "Xác nhận tạo"}
              </button>
            </form>
          </div>
        </div>

        {/* Danh sách */}
        <div className="lg:col-span-2">
          <div className="bg-[#111] rounded-[2.5rem] border border-zinc-800 overflow-hidden shadow-2xl">
            <div className="px-8 py-6 border-b border-zinc-800 bg-zinc-900/20 flex items-center justify-between">
               <h3 className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Danh sách hiện có</h3>
               <span className="bg-zinc-800 text-zinc-400 text-[9px] font-black px-3 py-1 rounded-full uppercase">{categories.length} mục</span>
            </div>

            {loading ? (
              <div className="p-32 flex flex-col items-center gap-4">
                <Loader2 className="animate-spin text-blue-500" size={40} />
                <span className="text-[10px] font-black uppercase tracking-widest text-zinc-600">Đang tải dữ liệu...</span>
              </div>
            ) : categories.length === 0 ? (
              <div className="p-32 text-center flex flex-col items-center gap-4">
                <Tag size={48} className="text-zinc-800" />
                <p className="text-zinc-500 font-bold italic text-sm">Chưa có danh mục nào được tạo.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:gap-x-0 divide-zinc-800/50">
                {categories.map((cat) => (
                  <div key={cat.id} className="flex justify-between items-center p-6 hover:bg-zinc-800/30 transition-all group border-b border-zinc-800/50">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-500 group-hover:bg-blue-600 group-hover:text-white group-hover:border-blue-500 transition-all duration-500 group-hover:shadow-[0_0_15px_rgba(37,99,235,0.3)]">
                        <Tag size={18} />
                      </div>
                      <div className="flex flex-col">
                        <span className="font-bold text-zinc-200 group-hover:text-white transition-colors">{cat.name}</span>
                        <span className="text-[9px] text-zinc-600 font-black uppercase tracking-tighter">ID: #{cat.id}</span>
                      </div>
                    </div>
                    <button 
                      onClick={() => handleDelete(cat.id)}
                      className="w-10 h-10 rounded-full flex items-center justify-center text-zinc-700 hover:text-red-500 hover:bg-red-500/10 transition-all duration-300"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
