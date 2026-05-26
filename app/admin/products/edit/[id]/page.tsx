"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { useParams, useRouter } from "next/navigation";
import { API_URL, uploadUrl } from "@/lib/api";

export default function EditProductPage() {
  const { id } = useParams();
  const router = useRouter();

  // Size specific stock
  const [sizeStock, setSizeStock] = useState<Record<string, string>>({
    X: "0",
    XL: "0",
    XXL: "0",
  });

  const [hasSizes, setHasSizes] = useState(true);

  const [form, setForm] = useState({
    name: "",
    price: "",
    costPrice: "",
    description: "",
    stock: "0",
    category: "",
  });
  
  const [initialCategory, setInitialCategory] = useState("");

  const [categories, setCategories] = useState<any[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [files, setFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(true);

  const getImage = (img: string) => {
    if (img.startsWith("blob:")) return img;
    return uploadUrl(img);
  };

  useEffect(() => {
    axios
      .get(`${API_URL}/products/${id}`)
      .then((res) => {
        const data = res.data;
        setForm({
          name: data.name,
          price: data.price,
          costPrice: data.costPrice,
          description: data.description,
          stock: String(data.stock),
          category: data.category,
        });
        setInitialCategory(data.category);

        // Determine if product has sizes
        if (data.variants && data.variants.length > 0) {
          setHasSizes(true);
          const newSizeStock = { X: "0", XL: "0", XXL: "0" };
          data.variants.forEach((v: any) => {
            if (v.size in newSizeStock) {
              newSizeStock[v.size as keyof typeof newSizeStock] = String(v.stock);
            }
          });
          setSizeStock(newSizeStock);
        } else {
          setHasSizes(false);
        }

        setPreviews(data.imageUrl || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));

    axios.get(`${API_URL}/products/categories`).then(res => setCategories(res.data));
  }, [id]);

  useEffect(() => {
    if (!form.costPrice || !initialCategory) return;
    
    // Chỉ cập nhật giá nếu người dùng thực sự thay đổi danh mục (khác với lúc mới load)
    if (form.category !== initialCategory) {
      const cat = form.category.toLowerCase();
      let markup = 15;
      if (cat.includes("áo")) markup = 20;
      else if (cat.includes("quần")) markup = 25;
      else if (cat.includes("giày")) markup = 30;
      else if (cat.includes("phụ kiện")) markup = 35;
      
      const cost = Number(form.costPrice);
      const newPrice = cost + (cost * markup) / 100;
      
      setForm((prev) => ({ ...prev, price: String(newPrice) }));
    }
  }, [form.category, initialCategory, form.costPrice]);

  const handleChange = (e: any) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSizeStockChange = (size: string, value: string) => {
    setSizeStock(prev => ({ ...prev, [size]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const selectedFiles = Array.from(e.target.files);
    setFiles((prev) => [...prev, ...selectedFiles]);
    const previewUrls = selectedFiles.map((file) => URL.createObjectURL(file));
    setPreviews((prev) => [...prev, ...previewUrls]);
  };

  const handleRemoveImage = (index: number) => {
    setPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append("name", form.name);
      formData.append("price", form.price);
      formData.append("category", form.category);
      formData.append("description", form.description);

      if (hasSizes) {
        const variants = Object.entries(sizeStock).map(([size, stock]) => ({
          size,
          stock: Number(stock),
          price: Number(form.price)
        }));
        formData.append("variants", JSON.stringify(variants));
        const totalStock = variants.reduce((sum, v) => sum + v.stock, 0);
        formData.append("stock", String(totalStock));
      } else {
        formData.append("stock", form.stock);
        formData.append("variants", "[]");
      }

      // Keep existing images
      const oldImages = previews.filter((img) => !img.startsWith("blob:"));
      oldImages.forEach((img) => formData.append("imageUrl", img));

      // Add new files
      files.forEach((file) => formData.append("images", file));

      await axios.put(`${API_URL}/products/${id}`, formData, {
        withCredentials: true,
        headers: { "Content-Type": "multipart/form-data" },
      });

      alert("✅ Cập nhật sản phẩm thành công!");
      router.push("/admin/products");
    } catch (err: any) {
      alert(err.response?.data?.message || "❌ Lỗi cập nhật");
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-black flex items-center justify-center">
       <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  return (
    <div className="min-h-screen bg-black p-4 md:p-10 text-white font-sans">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-10">
           <div>
              <h1 className="text-4xl font-black italic tracking-tighter text-blue-500 uppercase">Edit Listing</h1>
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-500 mt-2">Product ID: #{id}</p>
           </div>
           <button 
            onClick={() => router.back()}
            className="text-[10px] font-black uppercase tracking-widest px-6 py-3 border border-zinc-800 rounded-full hover:bg-zinc-800 transition-all"
           >
             Hủy bỏ
           </button>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
           
           {/* LEFT COLUMN: IMAGES & MODE */}
           <div className="lg:col-span-1 space-y-8">
              {/* Image Section */}
              <div className="bg-[#111] border border-zinc-800 p-6 rounded-3xl">
                 <h3 className="text-xs font-black uppercase tracking-widest text-zinc-400 mb-6 flex items-center gap-2">
                   📸 Hình ảnh sản phẩm
                 </h3>
                 
                 <div className="grid grid-cols-2 gap-4 mb-6">
                    {previews.map((img, i) => (
                      <div key={i} className="relative group aspect-[3/4] rounded-2xl overflow-hidden border border-zinc-800 bg-zinc-900">
                        <img src={getImage(img)} className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(i)}
                          className="absolute top-2 right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                    <label className="flex flex-col items-center justify-center aspect-[3/4] rounded-2xl border-2 border-dashed border-zinc-800 hover:border-blue-500 hover:bg-blue-500/5 transition-all cursor-pointer">
                       <span className="text-2xl text-zinc-600">+</span>
                       <span className="text-[8px] font-black uppercase text-zinc-500 mt-2">Thêm ảnh</span>
                       <input type="file" multiple hidden onChange={handleFileChange} />
                    </label>
                 </div>
              </div>

              {/* Stock Mode Section */}
              <div className="bg-[#111] border border-zinc-800 p-6 rounded-3xl">
                 <h3 className="text-xs font-black uppercase tracking-widest text-zinc-400 mb-6 flex items-center gap-2">
                   ⚙️ Cấu hình kho hàng
                 </h3>
                 
                 <div className="flex items-center gap-3 bg-black p-4 rounded-2xl border border-zinc-800 mb-6">
                    <input 
                      type="checkbox" 
                      id="hasSizesEdit"
                      checked={hasSizes}
                      onChange={(e) => setHasSizes(e.target.checked)}
                      className="w-5 h-5 rounded border-zinc-700 bg-zinc-900 text-blue-500"
                    />
                    <label htmlFor="hasSizesEdit" className="text-[10px] font-black uppercase tracking-widest cursor-pointer">
                      Sản phẩm có Size?
                    </label>
                 </div>

                 {hasSizes ? (
                   <div className="space-y-4">
                      {["X", "XL", "XXL"].map(size => (
                        <div key={size} className="flex items-center justify-between bg-zinc-900/50 p-4 rounded-2xl border border-zinc-800">
                           <span className="font-black text-zinc-500 uppercase text-[10px]">SIZE {size}</span>
                           <input 
                            type="number"
                            value={sizeStock[size]}
                            onChange={(e) => handleSizeStockChange(size, e.target.value)}
                            className="w-20 bg-black border border-zinc-800 rounded-xl px-3 py-2 text-center text-sm font-bold focus:border-blue-500 outline-none"
                           />
                        </div>
                      ))}
                   </div>
                 ) : (
                   <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Tổng số lượng</label>
                      <input 
                        name="stock"
                        type="number"
                        value={form.stock}
                        onChange={handleChange}
                        className="w-full bg-black border border-zinc-800 rounded-xl px-4 py-3 text-sm font-bold focus:border-blue-500 outline-none"
                      />
                   </div>
                 )}
              </div>
           </div>

           {/* RIGHT COLUMN: GENERAL INFO */}
           <div className="lg:col-span-2 space-y-8">
              <div className="bg-[#111] border border-zinc-800 p-8 rounded-[2.5rem] shadow-2xl">
                 <h3 className="text-xs font-black uppercase tracking-widest text-zinc-400 mb-8 flex items-center gap-2">
                   📝 Thông tin cơ bản
                 </h3>
                 
                 <div className="space-y-8">
                    <div className="space-y-2">
                       <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Tên sản phẩm</label>
                       <input 
                        name="name"
                        value={form.name}
                        onChange={handleChange}
                        className="w-full bg-transparent border-b border-zinc-800 py-3 text-xl font-bold focus:border-blue-500 outline-none transition-all"
                       />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                       <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Giá bán (₫)</label>
                          <input 
                            name="price"
                            type="number"
                            value={form.price}
                            onChange={handleChange}
                            className="w-full bg-transparent border-b border-zinc-800 py-3 text-xl font-black text-blue-500 focus:border-blue-500 outline-none transition-all"
                          />
                       </div>
                       <div className="space-y-2 relative">
                          <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Danh mục</label>
                          <select 
                            name="category"
                            value={form.category || ""}
                            onChange={handleChange}
                            className="w-full bg-transparent border-b border-zinc-800 py-3 text-sm font-bold focus:border-blue-500 outline-none transition-all cursor-pointer appearance-none"
                          >
                            <option value="" disabled className="bg-black text-gray-500">
                              -- Chọn danh mục --
                            </option>
                            {categories.map((cat) => (
                              <option key={cat.id} value={cat.name} className="bg-black text-white">
                                {cat.name}
                              </option>
                            ))}
                          </select>
                          <div className="absolute right-0 top-1/2 mt-2 pointer-events-none text-zinc-500 text-xs">▼</div>
                       </div>
                    </div>

                    <div className="space-y-2">
                       <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Mô tả sản phẩm</label>
                       <textarea 
                        name="description"
                        rows={6}
                        value={form.description}
                        onChange={handleChange}
                        className="w-full bg-zinc-900/30 border border-zinc-800 rounded-2xl p-4 text-sm leading-relaxed focus:border-blue-500 outline-none transition-all resize-none"
                       />
                    </div>

                    <button 
                      type="submit"
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black uppercase tracking-[0.3em] py-5 rounded-2xl shadow-xl shadow-blue-500/20 transition-all active:scale-[0.98]"
                    >
                      Cập nhật sản phẩm
                    </button>
                 </div>
              </div>
           </div>

        </form>
      </div>
    </div>
  );
}