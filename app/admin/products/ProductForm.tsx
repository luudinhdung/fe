"use client";

import { useMemo, useState } from "react";
import axios from "axios";
import {
  Upload,
  Package,
  DollarSign,
  Tag,
  ClipboardX,
  Plus,
} from "lucide-react";

const CATEGORY_MARGIN: Record<string, number> = {
  ao: 20,
  quan: 10,
  giay: 15,
  dep: 12,
  tui: 18,
  mu: 8,
};

const DEFAULT_MARGIN = 10;

function getSalePreview(costPrice: number, category: string) {
  const percent = CATEGORY_MARGIN[category] ?? DEFAULT_MARGIN;
  const price = Math.round(costPrice * (1 + percent / 100));
  const profit = price - costPrice;
  return { price, profit, percent };
}

export default function ProductForm() {
  const [form, setForm] = useState({
    name: "",
    costPrice: "",
    description: "",
    stock: "",
    category: "",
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

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      setImages(filesArray);

      const filePreviews = filesArray.map((file) => URL.createObjectURL(file));
      setPreviews(filePreviews);
    }
  };

  const costPriceNumber = Number(form.costPrice);
  const pricePreview =
    form.costPrice && form.category && !Number.isNaN(costPriceNumber)
      ? getSalePreview(costPriceNumber, form.category)
      : null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage({ text: "Đang xử lý...", type: "info" });

    try {
      const formData = new FormData();
      Object.entries(form).forEach(([key, value]) => formData.append(key, value));
      images.forEach((img) => formData.append("images", img));

      await axios.post("http://localhost:3001/products/products", formData, {
        withCredentials: true,
        headers: { "Content-Type": "multipart/form-data" },
      });

      setMessage({ text: "✅ Tạo sản phẩm thành công!", type: "success" });
      setForm({
        name: "",
        costPrice: "",
        description: "",
        stock: "",
        category: "",
      });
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
    <div className="min-h-screen bg-black flex items-center justify-center p-6 text-white">
      <div className="w-full max-w-4xl bg-[#111] border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl flex flex-col md:flex-row">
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
                <p className="text-xs text-zinc-600 mt-1">PNG, JPG, WebP (Nhiều ảnh)</p>
              </div>
            )}
            <input type="file" multiple className="hidden" onChange={handleFileChange} />
          </label>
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

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs uppercase tracking-widest text-zinc-500 font-semibold">
                  Giá nhập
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
                  Kho hàng
                </label>
                <input
                  name="stock"
                  type="number"
                  value={form.stock}
                  onChange={handleChange}
                  placeholder="100"
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-lg py-2.5 px-4 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  required
                />
              </div>
            </div>

            {pricePreview && (
              <div className="rounded-xl border border-zinc-700 bg-zinc-900/60 p-4 space-y-1">
                <p className="text-xs uppercase tracking-widest text-zinc-500 font-semibold">
                  Tự động tính theo danh mục
                </p>
                <p className="text-sm text-zinc-300">
                  % danh mục: <span className="text-white font-semibold">{pricePreview.percent}%</span>
                </p>
                <p className="text-sm text-zinc-300">
                  Giá bán dự kiến:{" "}
                  <span className="text-blue-400 font-bold">
                    ₫{pricePreview.price.toLocaleString()}
                  </span>
                </p>
                <p className="text-sm text-zinc-300">
                  Lợi nhuận dự kiến:{" "}
                  <span className="text-green-400 font-bold">
                    ₫{pricePreview.profit.toLocaleString()}
                  </span>
                </p>
              </div>
            )}

            <div className="space-y-1">
              <label className="text-xs uppercase tracking-widest text-zinc-500 font-semibold">
                Danh mục
              </label>

              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-lg py-2.5 px-4 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                required
              >
                <option value="">-- Chọn danh mục --</option>
                <option value="ao">Áo</option>
                <option value="quan">Quần</option>
                <option value="giay">Giày</option>
                <option value="dep">Dép</option>
                <option value="tui">Túi</option>
                <option value="mu">Mũ</option>
              </select>
            </div>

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
              className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-lg shadow-lg shadow-blue-900/20 transition-all active:scale-[0.98] mt-4"
            >
              Tạo Sản Phẩm
            </button>

            {message.text && (
              <p
                className={`text-center text-sm mt-4 p-2 rounded-md ${
                  message.type === "success"
                    ? "bg-green-900/20 text-green-400 border border-green-800"
                    : message.type === "error"
                    ? "bg-red-900/20 text-red-400 border border-red-800"
                    : "bg-blue-900/20 text-blue-400 border border-blue-800"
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