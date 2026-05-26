"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import {
  Upload,
  Package,
  DollarSign,
  Tag,
  FileText,
  Plus,
  Trash2,
  Info
} from "lucide-react";
import { API_URL } from "@/lib/api";
import { motion, AnimatePresence } from "framer-motion";
import { showSuccess, showError } from "@/lib/swal";

export default function SellerProductForm() {
  const [form, setForm] = useState({
    name: "",
    costPrice: "",
    description: "",
    category: "",
    stock: "0",
  });

  const [hasSizes, setHasSizes] = useState(true);
  const [categories, setCategories] = useState<any[]>([]);
  const [sizeStock, setSizeStock] = useState<Record<string, string>>({
    X: "0",
    XL: "0",
    XXL: "0",
  });

  const [images, setImages] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchCats = async () => {
      try {
        const res = await axios.get(`${API_URL}/products/categories`);
        setCategories(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchCats();
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSizeStockChange = (size: string, value: string) => {
    setSizeStock(prev => ({ ...prev, [size]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      setImages(prev => [...prev, ...filesArray]);
      const filePreviews = filesArray.map((file) => URL.createObjectURL(file));
      setPreviews(prev => [...prev, ...filePreviews]);
    }
  };

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
    setPreviews(prev => prev.filter((_, i) => i !== index));
  };

  const costPriceNumber = Number(form.costPrice);
  const commission = costPriceNumber * 0.1;
  const earnings = costPriceNumber - commission;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (images.length === 0) return showError("Thiếu ảnh", "Vui lòng tải lên ít nhất 1 hình ảnh sản phẩm.");
    
    setLoading(true);
    try {
      const formData = new FormData();
      Object.entries(form).forEach(([key, value]) => formData.append(key, value));

      if (hasSizes) {
        const variants = Object.entries(sizeStock).map(([size, stock]) => ({
          size,
          stock: Number(stock),
          price: costPriceNumber
        }));
        formData.append("variants", JSON.stringify(variants));
        const totalStock = variants.reduce((sum, v) => sum + v.stock, 0);
        formData.append("stock", String(totalStock));
      } else {
        formData.append("stock", form.stock);
        formData.append("variants", "[]");
      }

      images.forEach((img) => formData.append("images", img));

      await axios.post(`${API_URL}/products`, formData, {
        withCredentials: true,
        headers: { "Content-Type": "multipart/form-data" },
      });

      showSuccess("Thành công", "Sản phẩm của bạn đã được gửi và đang chờ phê duyệt từ Admin.");
      
      // Reset form
      setForm({ name: "", costPrice: "", description: "", category: "", stock: "0" });
      setHasSizes(true);
      setSizeStock({ X: "0", XL: "0", XXL: "0" });
      setImages([]);
      setPreviews([]);
    } catch (err: any) {
      showError("Lỗi", err.response?.data?.message || "Không thể đăng sản phẩm lúc này.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-[3rem] border border-gray-100 shadow-xl shadow-gray-100/50 overflow-hidden">
      <div className="flex flex-col lg:flex-row">
        
        {/* LEFT: MEDIA UPLOAD */}
        <div className="lg:w-2/5 bg-gray-50/50 p-10 border-b lg:border-b-0 lg:border-r border-gray-100">
           <div className="mb-8">
              <h3 className="text-xl font-black italic tracking-tight mb-1">HÌNH ẢNH SẢN PHẨM</h3>
              <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest">Tải lên tối đa 5 ảnh chất lượng cao</p>
           </div>

           <div className="grid grid-cols-2 gap-4 mb-6">
              <AnimatePresence>
                {previews.map((src, idx) => (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }} 
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    key={idx} 
                    className="aspect-[3/4] relative group rounded-2xl overflow-hidden border border-gray-200 bg-white"
                  >
                    <img src={src} className="w-full h-full object-cover" />
                    <button 
                      onClick={() => removeImage(idx)}
                      className="absolute top-2 right-2 bg-red-500 text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                    >
                      <Trash2 size={12} />
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>

              {previews.length < 5 && (
                <label className="aspect-[3/4] border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:border-cyan-500 hover:bg-cyan-50/30 transition-all group">
                   <Plus className="text-gray-300 group-hover:text-cyan-500 mb-2" size={24} />
                   <span className="text-[9px] font-black uppercase text-gray-400 group-hover:text-cyan-600">Thêm ảnh</span>
                   <input type="file" hidden multiple accept="image/*" onChange={handleFileChange} />
                </label>
              )}
           </div>

           <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100 flex gap-3">
              <Info className="text-blue-500 shrink-0" size={16} />
              <p className="text-[10px] text-blue-600 leading-relaxed font-medium">
                Hình ảnh đẹp và rõ nét sẽ giúp sản phẩm của bạn dễ dàng được duyệt và thu hút khách hàng hơn.
              </p>
           </div>
        </div>

        {/* RIGHT: FORM DETAILS */}
        <div className="lg:w-3/5 p-10">
           <form onSubmit={handleSubmit} className="space-y-8">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                 {/* Name */}
                 <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Tên sản phẩm</label>
                    <div className="relative">
                       <Tag className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={16} />
                       <input 
                         name="name"
                         value={form.name}
                         onChange={handleChange}
                         placeholder="VD: Áo Sơ Mi Lụa Cao Cấp"
                         className="w-full bg-gray-50 border-none rounded-2xl py-4 pl-12 pr-4 text-sm font-bold outline-none focus:ring-2 ring-cyan-500/20 transition-all"
                         required
                       />
                    </div>
                 </div>

                 {/* Category */}
                 <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Danh mục</label>
                    <div className="relative">
                       <Package className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={16} />
                       <input 
                         name="category"
                         value={form.category}
                         onChange={handleChange}
                         list="seller-cat-list"
                         placeholder="Chọn hoặc nhập mới..."
                         className="w-full bg-gray-50 border-none rounded-2xl py-4 pl-12 pr-4 text-sm font-bold outline-none focus:ring-2 ring-cyan-500/20 transition-all"
                         required
                       />
                       <datalist id="seller-cat-list">
                          {categories.map(c => <option key={c.id} value={c.name} />)}
                       </datalist>
                    </div>
                 </div>
              </div>

              {/* Price Section */}
              <div className="space-y-4">
                 <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Giá bán & Lợi nhuận</label>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="relative">
                       <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={16} />
                       <input 
                         name="costPrice"
                         type="number"
                         value={form.costPrice}
                         onChange={handleChange}
                         placeholder="Nhập giá bán..."
                         className="w-full bg-gray-50 border-none rounded-2xl py-4 pl-12 pr-4 text-sm font-bold outline-none focus:ring-2 ring-cyan-500/20 transition-all"
                         required
                       />
                    </div>
                    
                    <div className="bg-emerald-50 rounded-2xl p-4 flex justify-between items-center border border-emerald-100">
                       <div>
                          <p className="text-[8px] font-black uppercase text-emerald-600 tracking-widest">Bạn thực nhận</p>
                          <p className="text-lg font-black text-emerald-700">₫{earnings.toLocaleString()}</p>
                       </div>
                       <div className="text-right">
                          <p className="text-[8px] font-black uppercase text-emerald-400 tracking-widest">Phí sàn 10%</p>
                          <p className="text-xs font-bold text-emerald-500">- ₫{commission.toLocaleString()}</p>
                       </div>
                    </div>
                 </div>
              </div>

              {/* Stock Section */}
              <div className="space-y-4 bg-gray-50/50 p-6 rounded-[2rem] border border-gray-100">
                  <div className="flex items-center justify-between">
                     <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Phân loại & Kho hàng</label>
                     <div className="flex items-center gap-3">
                        <span className="text-[10px] font-bold text-gray-500 uppercase">Có size?</span>
                        <button 
                          type="button"
                          onClick={() => setHasSizes(!hasSizes)}
                          className={`w-12 h-6 rounded-full relative transition-all ${hasSizes ? 'bg-cyan-500' : 'bg-gray-300'}`}
                        >
                           <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${hasSizes ? 'left-7' : 'left-1'}`} />
                        </button>
                     </div>
                  </div>

                  {hasSizes ? (
                    <div className="grid grid-cols-3 gap-4 pt-2">
                       {["X", "XL", "XXL"].map(s => (
                         <div key={s} className="bg-white p-3 rounded-xl border border-gray-100">
                            <p className="text-[9px] font-black text-gray-400 uppercase mb-1">{s}</p>
                            <input 
                              type="number"
                              value={sizeStock[s]}
                              onChange={(e) => handleSizeStockChange(s, e.target.value)}
                              className="w-full text-sm font-bold outline-none"
                            />
                         </div>
                       ))}
                    </div>
                  ) : (
                    <div className="pt-2">
                       <input 
                          name="stock"
                          type="number"
                          value={form.stock}
                          onChange={handleChange}
                          placeholder="Nhập tổng số lượng trong kho..."
                          className="w-full bg-white border border-gray-100 rounded-2xl py-4 px-6 text-sm font-bold outline-none focus:ring-2 ring-cyan-500/20"
                       />
                    </div>
                  )}
              </div>

              {/* Description */}
              <div className="space-y-2">
                 <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Mô tả sản phẩm</label>
                 <div className="relative">
                    <FileText className="absolute left-4 top-4 text-gray-300" size={16} />
                    <textarea 
                      name="description"
                      value={form.description}
                      onChange={handleChange}
                      rows={4}
                      placeholder="Chất liệu, form dáng, ưu điểm nổi bật..."
                      className="w-full bg-gray-50 border-none rounded-2xl py-4 pl-12 pr-4 text-sm font-bold outline-none focus:ring-2 ring-cyan-500/20 transition-all resize-none"
                    />
                 </div>
              </div>

              <button 
                type="submit"
                disabled={loading}
                className="w-full bg-black text-white py-5 rounded-2xl text-[11px] font-black uppercase tracking-[0.3em] shadow-xl shadow-gray-200 hover:bg-cyan-600 hover:shadow-cyan-500/20 transition-all disabled:opacity-50 active:scale-95"
              >
                {loading ? "Đang xử lý..." : "Gửi sản phẩm duyệt"}
              </button>

           </form>
        </div>
      </div>
    </div>
  );
}
