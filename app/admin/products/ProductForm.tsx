"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import {
  Upload,
  Package,
  DollarSign,
  Tag,
  ClipboardX,
  Plus,
} from "lucide-react";
import { API_URL } from "@/lib/api";

export default function ProductForm() {
  const [form, setForm] = useState({
    name: "",
    costPrice: "",
    description: "",
    category: "",
    stock: "0",
  });

  const [hasSizes, setHasSizes] = useState(true);
  const [categories, setCategories] = useState<any[]>([]);
  const [markup, setMarkup] = useState(15); // Default 15%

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

  // Update markup when category changes
  useEffect(() => {
    const cat = form.category.toLowerCase();
    if (cat.includes("áo")) setMarkup(20);
    else if (cat.includes("quần")) setMarkup(25);
    else if (cat.includes("giày")) setMarkup(30);
    else if (cat.includes("phụ kiện")) setMarkup(35);
    else setMarkup(15);
  }, [form.category]);

  const [sizeStock, setSizeStock] = useState<Record<string, string>>({
    X: "0",
    XL: "0",
    XXL: "0",
  });

  const [images, setImages] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [message, setMessage] = useState({ text: "", type: "" });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSizeStockChange = (size: string, value: string) => {
    setSizeStock(prev => ({ ...prev, [size]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      setImages(filesArray);
      const filePreviews = filesArray.map((file) => URL.createObjectURL(file));
      setPreviews(filePreviews);
    }
  };

  const costPriceNumber = Number(form.costPrice);
  const sellingPrice = costPriceNumber + (costPriceNumber * markup) / 100;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage({ text: "Đang xử lý...", type: "info" });

    try {
      const formData = new FormData();
      Object.entries(form).forEach(([key, value]) => formData.append(key, value));
      
      // Pass the calculated selling price to backend
      formData.append("price", String(sellingPrice));

      if (hasSizes) {
        const variants = Object.entries(sizeStock).map(([size, stock]) => ({
          size,
          stock: Number(stock),
          price: sellingPrice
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

      setMessage({ text: "✅ Thành công! Sản phẩm đã được tạo.", type: "success" });
      setForm({ name: "", costPrice: "", description: "", category: "", stock: "0" });
      setHasSizes(true);
      setSizeStock({ X: "0", XL: "0", XXL: "0" });
      setImages([]);
      setPreviews([]);
    } catch (err: any) {
      setMessage({
        text: err.response?.data?.message || "❌ Lỗi hệ thống",
        type: "error",
      });
    }
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-6 text-white rounded-3xl overflow-hidden">
      <div className="w-full max-w-5xl bg-[#111] border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl flex flex-col md:flex-row">
        {/* LEFT: Upload ảnh */}
        <div className="w-full md:w-1/2 bg-zinc-900/50 p-8 border-b md:border-b-0 md:border-r border-zinc-800">
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
            <Upload size={20} className="text-blue-500" /> Hình ảnh
          </h2>

          <label className="group relative flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-zinc-700 rounded-xl cursor-pointer hover:border-blue-500 hover:bg-zinc-800 transition-all">
            {previews.length > 0 ? (
              <div className="grid grid-cols-2 gap-2 p-4 w-full h-full overflow-y-auto">
                {previews.map((src, index) => (
                  <img
                    key={index}
                    src={src}
                    alt="Preview"
                    className="w-full h-24 object-cover rounded-lg border border-zinc-700"
                  />
                ))}
                <div className="flex items-center justify-center bg-zinc-800 rounded-lg border border-dashed border-zinc-600 h-24">
                  <Plus className="text-zinc-500" />
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <Upload className="w-10 h-10 text-zinc-500 group-hover:text-blue-500 mb-3 transition-colors" />
                <p className="text-sm text-zinc-400">Nhấn để tải lên hoặc kéo thả</p>
                <p className="text-xs text-zinc-600 mt-1">Hỗ trợ tất cả định dạng ảnh (JPG, PNG, WebP, AVIF...)</p>
              </div>
            )}
            <input type="file" multiple accept="image/*" className="hidden" onChange={handleFileChange} />
          </label>

          {/* SIZES SECTION */}
          <div className="mt-10 space-y-6">
            <div className="flex items-center gap-3 bg-zinc-800/50 p-4 rounded-xl border border-zinc-700/50">
              <input
                type="checkbox"
                id="hasSizes"
                checked={hasSizes}
                onChange={(e) => setHasSizes(e.target.checked)}
                className="w-5 h-5 rounded border-zinc-700 bg-zinc-900 text-blue-500 focus:ring-blue-500"
              />
              <label htmlFor="hasSizes" className="text-xs font-black uppercase tracking-widest cursor-pointer select-none">
                Sản phẩm có nhiều kích cỡ (Size)?
              </label>
            </div>

            {hasSizes ? (
              <div className="space-y-4 animate-in slide-in-from-top-2 duration-300">
                <h3 className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Số lượng theo kích cỡ</h3>
                <div className="grid grid-cols-3 gap-4">
                  {["X", "XL", "XXL"].map(s => (
                    <div key={s} className="space-y-1">
                      <label className="text-[10px] font-black text-zinc-600 uppercase">{s}</label>
                      <input
                        type="number"
                        value={sizeStock[s]}
                        onChange={(e) => handleSizeStockChange(s, e.target.value)}
                        className="w-full bg-zinc-800 border border-zinc-700 rounded-lg py-2 px-3 text-sm focus:ring-1 focus:ring-blue-500 outline-none"
                      />
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-2 animate-in slide-in-from-top-2 duration-300">
                <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Tổng số lượng trong kho</label>
                <input
                  name="stock"
                  type="number"
                  value={form.stock}
                  onChange={handleChange}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-lg py-3 px-4 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="VD: 50"
                />
              </div>
            )}
          </div>
        </div>

        {/* RIGHT: Form */}
        <div className="w-full md:w-1/2 p-8">
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
            <Package size={20} className="text-blue-500" /> Thông tin sản phẩm
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1">
              <label className="text-xs uppercase tracking-widest text-zinc-500 font-semibold">
                Tên sản phẩm
              </label>
              <div className="relative">
                <Tag className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600" size={16} />
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="VD: Premium Black Blazer"
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-lg py-2.5 pl-10 pr-4 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  required
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs uppercase tracking-widest text-zinc-500 font-semibold">
                Giá muốn nhận (VND)
              </label>
              <div className="relative">
                <DollarSign
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600"
                  size={16}
                />
                <input
                  name="costPrice"
                  type="number"
                  value={form.costPrice}
                  onChange={handleChange}
                  placeholder="0"
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-lg py-2.5 pl-10 pr-4 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  required
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs uppercase tracking-widest text-zinc-500 font-semibold">
                Danh mục
              </label>
              <div className="relative">
                <select
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-lg py-2.5 px-4 focus:ring-2 focus:ring-blue-500 outline-none transition-all appearance-none cursor-pointer"
                  required
                >
                  <option value="" disabled className="bg-black text-gray-500">
                    -- Chọn danh mục --
                  </option>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.name} className="bg-black text-white">
                      {cat.name}
                    </option>
                  ))}
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-500 text-xs">▼</div>
              </div>
            </div>

            {costPriceNumber > 0 && (
              <div className="rounded-xl border border-zinc-700 bg-zinc-900/60 p-4 space-y-1">
                <p className="text-[10px] uppercase tracking-widest text-zinc-500 font-black">Thông tin định giá</p>
                <div className="flex justify-between items-end">
                  <div>
                    <p className="text-lg font-black text-blue-400">₫{costPriceNumber.toLocaleString()}</p>
                    <p className="text-[10px] text-zinc-500 italic">Giá nhập / Giá vốn</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-green-400">₫{sellingPrice.toLocaleString()}</p>
                    <p className="text-[10px] text-zinc-500 uppercase font-black">Giá bán (Lãi {markup}%)</p>
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-1">
              <label className="text-xs uppercase tracking-widest text-zinc-500 font-semibold">
                Mô tả
              </label>
              <div className="relative">
                <ClipboardX className="absolute left-3 top-3 text-zinc-600" size={16} />
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows={3}
                  placeholder="Mô tả chi tiết sản phẩm..."
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-lg py-2.5 pl-10 pr-4 focus:ring-2 focus:ring-blue-500 outline-none transition-all resize-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-white text-black font-black uppercase tracking-widest py-4 rounded-xl shadow-lg hover:bg-blue-500 hover:text-white transition-all active:scale-[0.98] mt-4"
            >
              Thêm sản phẩm
            </button>

            {message.text && (
              <p className={`text-center text-[10px] font-black uppercase tracking-widest mt-4 p-3 rounded-xl border ${message.type === "success"
                  ? "bg-green-900/10 text-green-400 border-green-800/30"
                  : "bg-red-900/10 text-red-400 border-red-800/30"
                }`}
              >
                {message.text}
              </p>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}