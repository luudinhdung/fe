"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { API_URL, uploadUrl } from "@/lib/api";
import { Star, MessageSquare, EyeOff, CheckCircle, Trash2, ShieldAlert } from "lucide-react";

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [filterStar, setFilterStar] = useState<number | "all">("all");
  const [filterStatus, setFilterStatus] = useState<"all" | "approved" | "hidden">("all");

  const fetchReviews = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_URL}/reviews/admin/all`, {
        withCredentials: true,
      });
      setReviews(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const handleToggleApprove = async (id: number, currentStatus: boolean) => {
    try {
      await axios.patch(
        `${API_URL}/reviews/admin/${id}`,
        { isApproved: !currentStatus },
        { withCredentials: true }
      );
      // Cập nhật local state
      setReviews(prev => 
        prev.map(r => r.id === id ? { ...r, isApproved: !currentStatus } : r)
      );
    } catch (err) {
      alert("Lỗi khi cập nhật trạng thái");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Bạn có chắc chắn muốn xóa vĩnh viễn đánh giá này?")) return;
    try {
      await axios.patch(
        `${API_URL}/reviews/admin/${id}`,
        { isDeleted: true },
        { withCredentials: true }
      );
      setReviews(prev => prev.filter(r => r.id !== id));
    } catch (err) {
      alert("Lỗi khi xóa đánh giá");
    }
  };

  // Thống kê nhanh
  const totalReviews = reviews.length;
  const avgRating = totalReviews ? (reviews.reduce((acc, r) => acc + r.rating, 0) / totalReviews).toFixed(1) : "0.0";
  const negativeReviews = reviews.filter(r => r.rating <= 2).length;

  // Áp dụng bộ lọc
  const filteredReviews = reviews.filter(r => {
    if (filterStar !== "all" && r.rating !== filterStar) return false;
    if (filterStatus === "approved" && !r.isApproved) return false;
    if (filterStatus === "hidden" && r.isApproved) return false;
    return true;
  });

  if (loading) {
    return (
      <div className="p-10 text-white text-center flex flex-col items-center justify-center min-h-screen bg-[#0a0a0a]">
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 font-black uppercase tracking-widest text-zinc-500 text-xs">Đang tải dữ liệu...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white p-6 md:p-10 font-sans">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-black italic tracking-tighter text-blue-500 uppercase mb-8">
          Quản lý Đánh giá
        </h1>

        {/* THỐNG KÊ (ANALYTICS CARDS) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <div className="bg-[#111] border border-zinc-800 p-6 rounded-3xl flex items-center justify-between shadow-xl">
             <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Tổng đánh giá</p>
                <p className="text-4xl font-black mt-2">{totalReviews}</p>
             </div>
             <div className="w-12 h-12 bg-blue-500/10 rounded-full flex items-center justify-center text-blue-500">
               <MessageSquare size={24} />
             </div>
          </div>
          
          <div className="bg-[#111] border border-zinc-800 p-6 rounded-3xl flex items-center justify-between shadow-xl">
             <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Điểm trung bình</p>
                <div className="flex items-end gap-2 mt-2">
                   <p className="text-4xl font-black text-yellow-400">{avgRating}</p>
                   <p className="text-sm font-bold text-zinc-500 mb-1">/ 5.0</p>
                </div>
             </div>
             <div className="w-12 h-12 bg-yellow-500/10 rounded-full flex items-center justify-center text-yellow-500">
               <Star size={24} fill="currentColor" />
             </div>
          </div>

          <div className="bg-[#111] border border-zinc-800 p-6 rounded-3xl flex items-center justify-between shadow-xl">
             <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Đánh giá tiêu cực (1-2 sao)</p>
                <p className="text-4xl font-black mt-2 text-red-500">{negativeReviews}</p>
             </div>
             <div className="w-12 h-12 bg-red-500/10 rounded-full flex items-center justify-center text-red-500">
               <ShieldAlert size={24} />
             </div>
          </div>
        </div>

        {/* BỘ LỌC */}
        <div className="flex flex-wrap gap-4 mb-6">
           <select 
             value={filterStar}
             onChange={(e) => setFilterStar(e.target.value === "all" ? "all" : Number(e.target.value))}
             className="bg-[#111] border border-zinc-800 text-sm font-bold rounded-xl px-4 py-3 outline-none focus:border-blue-500"
           >
             <option value="all">Tất cả số sao</option>
             <option value="5">5 Sao (Tuyệt vời)</option>
             <option value="4">4 Sao (Tốt)</option>
             <option value="3">3 Sao (Bình thường)</option>
             <option value="2">2 Sao (Tệ)</option>
             <option value="1">1 Sao (Rất tệ)</option>
           </select>

           <select 
             value={filterStatus}
             onChange={(e) => setFilterStatus(e.target.value as any)}
             className="bg-[#111] border border-zinc-800 text-sm font-bold rounded-xl px-4 py-3 outline-none focus:border-blue-500"
           >
             <option value="all">Tất cả trạng thái</option>
             <option value="approved">Đã duyệt (Hiển thị)</option>
             <option value="hidden">Đã ẩn</option>
           </select>
        </div>

        {/* DANH SÁCH ĐÁNH GIÁ */}
        <div className="bg-[#121212] border border-zinc-800 rounded-3xl overflow-hidden shadow-2xl">
          {filteredReviews.length === 0 ? (
            <div className="p-20 text-center">
               <MessageSquare size={48} className="mx-auto text-zinc-700 mb-4" />
               <p className="text-zinc-500 font-bold uppercase tracking-widest text-xs">Không có đánh giá nào phù hợp</p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-800 text-[10px] font-black uppercase tracking-widest text-zinc-500 bg-zinc-900/50">
                  <th className="p-6">Sản phẩm</th>
                  <th className="p-6">Khách hàng</th>
                  <th className="p-6">Nội dung đánh giá</th>
                  <th className="p-6">Trạng thái</th>
                  <th className="p-6 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/50">
                {filteredReviews.map((review) => (
                  <tr key={review.id} className="hover:bg-zinc-900/30 transition-colors">
                    
                    {/* Sản phẩm */}
                    <td className="p-6 align-top">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-16 bg-zinc-800 rounded-lg overflow-hidden border border-zinc-700 flex-shrink-0">
                          {review.product?.imageUrl?.[0] ? (
                            <img src={uploadUrl(review.product.imageUrl[0])} alt="product" className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-[8px] text-zinc-500">NO IMG</div>
                          )}
                        </div>
                        <div>
                           <p className="font-bold text-sm text-gray-200 line-clamp-2 max-w-[150px]">{review.product?.name}</p>
                           <p className="text-[10px] text-blue-400 mt-1 font-black">ID: #{review.productId}</p>
                        </div>
                      </div>
                    </td>

                    {/* Khách hàng */}
                    <td className="p-6 align-top">
                       <p className="font-bold text-sm text-gray-200">{review.user?.name || "Người dùng ẩn danh"}</p>
                       <p className="text-[10px] text-zinc-500 uppercase mt-1 tracking-widest font-black">
                         {new Date(review.createdAt).toLocaleDateString("vi-VN")}
                       </p>
                    </td>

                    {/* Nội dung đánh giá */}
                    <td className="p-6 align-top max-w-md">
                       <div className="flex items-center gap-1 mb-2">
                         {[1,2,3,4,5].map(star => (
                            <Star 
                              key={star} 
                              size={14} 
                              className={star <= review.rating ? "text-yellow-400 fill-yellow-400" : "text-zinc-700"}
                            />
                         ))}
                       </div>
                       <p className="text-sm text-zinc-300 mb-3">{review.comment || <span className="italic text-zinc-600">Không có bình luận</span>}</p>
                       
                       {/* Ảnh đính kèm */}
                       {review.imageUrls && review.imageUrls.length > 0 && (
                          <div className="flex gap-2 mt-3">
                            {review.imageUrls.map((img: string, i: number) => (
                               <a key={i} href={uploadUrl(img)} target="_blank" rel="noreferrer">
                                  <img 
                                    src={uploadUrl(img)} 
                                    className="w-12 h-12 rounded-lg object-cover border border-zinc-700 hover:border-blue-500 transition-colors" 
                                  />
                               </a>
                            ))}
                          </div>
                       )}
                    </td>

                    {/* Trạng thái */}
                    <td className="p-6 align-top">
                       {review.isApproved ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-widest px-3 py-1 bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 rounded-full">
                            <CheckCircle size={12} /> Đã duyệt
                          </span>
                       ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-widest px-3 py-1 bg-orange-500/10 text-orange-500 border border-orange-500/20 rounded-full">
                            <EyeOff size={12} /> Đã ẩn
                          </span>
                       )}
                    </td>

                    {/* Thao tác */}
                    <td className="p-6 align-top text-right">
                       <div className="flex justify-end gap-2">
                          <button
                            onClick={() => handleToggleApprove(review.id, review.isApproved)}
                            className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all ${
                              review.isApproved 
                                ? "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white" 
                                : "bg-blue-600 border-blue-500 text-white hover:bg-blue-500"
                            }`}
                          >
                            {review.isApproved ? "Ẩn" : "Duyệt"}
                          </button>
                          
                          <button
                            onClick={() => handleDelete(review.id)}
                            className="p-2 rounded-xl bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white transition-all border border-red-500/20"
                            title="Xóa vĩnh viễn"
                          >
                            <Trash2 size={16} />
                          </button>
                       </div>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
