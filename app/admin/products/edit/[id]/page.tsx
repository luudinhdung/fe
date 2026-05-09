"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { useParams, useRouter } from "next/navigation";

export default function EditProductPage() {
  const { id } = useParams();
  const router = useRouter();

  const [form, setForm] = useState({
    name: "",
    price: "",
    description: "",
    stock: "",
    category: "",
  });

  const [previews, setPreviews] = useState<string[]>([]);
  const [files, setFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(true);

  // 👉 helper render ảnh
  const getImage = (img: string) => {
    if (img.startsWith("blob:")) return img;
    if (img.startsWith("http")) return img;
    return `http://localhost:3001/uploads/${img}`;
  };

  // 🔥 load product
  useEffect(() => {
    axios
      .get(`http://localhost:3001/products/products/${id}`)
      .then((res) => {
        const data = res.data;

        setForm({
          name: data.name,
          price: data.price,
          description: data.description,
          stock: data.stock,
          category: data.category,
        });

        setPreviews(data.imageUrl || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleChange = (e: any) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // 🔥 chọn file
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  if (!e.target.files) return;

  const selectedFiles = Array.from(e.target.files) as File[];

  setFiles((prev) => [...prev, ...selectedFiles]);

  const previewUrls = selectedFiles.map((file) =>
    URL.createObjectURL(file)
  );

  setPreviews((prev) => [...prev, ...previewUrls]);
};

  // 🔥 xoá ảnh
  const handleRemoveImage = (index: number) => {
    setPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  // 🔥 submit
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleSubmit = async (e: any) => {
    e.preventDefault();

    try {
      const formData = new FormData();

      // field thường
      formData.append("name", form.name);
      formData.append("price", form.price);
      formData.append("stock", form.stock);
      formData.append("category", form.category);
      formData.append("description", form.description);

      // 👉 ảnh cũ (loại bỏ blob)
      const oldImages = previews.filter((img) => !img.startsWith("blob:"));
      oldImages.forEach((img) => {
        formData.append("imageUrl", img);
      });

      // 👉 file mới
      files.forEach((file) => {
        formData.append("images", file);
      });

      await axios.put(
        `http://localhost:3001/products/products/${id}`,
        formData,
        {
          withCredentials: true,
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      alert("✅ Cập nhật thành công!");
      router.push("/admin/products");
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      alert(err.response?.data?.message || "❌ Lỗi");
    }
  };

  if (loading) return <p className="text-white p-10">Loading...</p>;

  return (
    <div className="min-h-screen bg-black p-6 text-white">
      <h1 className="text-2xl font-bold mb-6">Sửa sản phẩm</h1>

      <form onSubmit={handleSubmit} className="space-y-4 max-w-xl">
        <input
          name="name"
          value={form.name}
          onChange={handleChange}
          placeholder="Tên sản phẩm"
          className="w-full p-2 bg-zinc-800"
        />

        <input
          name="price"
          type="number"
          value={form.price}
          onChange={handleChange}
          placeholder="Giá"
          className="w-full p-2 bg-zinc-800"
        />

        <input
          name="stock"
          type="number"
          value={form.stock}
          onChange={handleChange}
          placeholder="Kho"
          className="w-full p-2 bg-zinc-800"
        />

        <input
          name="category"
          value={form.category}
          onChange={handleChange}
          placeholder="Category"
          className="w-full p-2 bg-zinc-800"
        />

        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          placeholder="Mô tả"
          className="w-full p-2 bg-zinc-800"
        />

        {/* 🔥 preview ảnh */}
        <div className="flex gap-2 flex-wrap">
          {previews.map((img, i) => (
            <div key={i} className="relative">
              <img
                src={getImage(img)}
                className="w-20 h-20 object-cover"
              />
              <button
                type="button"
                onClick={() => handleRemoveImage(i)}
                className="absolute top-0 right-0 bg-red-600 text-white text-xs px-1"
              >
                x
              </button>
            </div>
          ))}
        </div>

        <input type="file" multiple onChange={handleFileChange} />

        <button className="bg-blue-600 px-4 py-2 rounded">
          Cập nhật sản phẩm
        </button>
      </form>
    </div>
  );
}