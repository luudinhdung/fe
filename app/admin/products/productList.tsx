"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";

// eslint-disable-next-line react-hooks/rules-of-hooks
// Định nghĩa kiểu dữ liệu
interface Product {
  id: number;
  name: string;
  price: number;
  stock: number;
  category: string;
  description: string;
  imageUrl: string[];
}

export default function ProductList({ onEditClick }: { onEditClick: (product: Product) => void }) {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    axios
      .get("http://localhost:3001/products/products")
      .then((res) => {
        setProducts(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Lỗi khi fetch products:", err);
        setLoading(false);
      });
  }, []);

  return (
    <div className="bg-[#121212] border border-gray-800 rounded-2xl overflow-hidden">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-gray-800 text-gray-400 text-sm">
            <th className="p-4">Sản phẩm</th>
            <th className="p-4">Danh mục</th>
            <th className="p-4">Giá</th>
            <th className="p-4">Kho</th>
            <th className="p-4 text-right">Hành động</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-gray-800">
          {loading ? (
            <tr>
              <td colSpan={5} className="p-6 text-center text-gray-400">
                Đang tải dữ liệu...
              </td>
            </tr>
          ) : products.length > 0 ? (
            products.map((item) => (
              <tr key={item.id} className="hover:bg-white/[0.02]">
                <td className="p-4 text-gray-200">
                  <div className="flex items-center gap-3">
                    {/* Hiển thị ảnh nếu có */}
                    {item.imageUrl?.length > 0 && (
                      <img
                        src={`http://localhost:3001/uploads/${item.imageUrl[0]}`}
                        alt={item.name}
                        className="w-10 h-10 object-cover rounded"
                      />
                    )}
                    {item.name}
                  </div>
                </td>

                <td className="p-4 text-gray-400 text-sm">{item.category}</td>
                <td className="p-4 text-blue-400 font-semibold">{item.price.toLocaleString()}.Đ</td>
                <td className="p-4 text-gray-400 text-sm">{item.stock}</td>

                <td className="p-4 text-right">
                <button
  onClick={() => router.push(`/admin/products/edit/${item.id}`)}
  className="bg-blue-600/10 hover:bg-blue-600 text-blue-500 hover:text-white px-4 py-1.5 rounded-lg text-sm"
>
  Sửa
</button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={5} className="p-10 text-center text-gray-500">
                Chưa có sản phẩm nào trong kho.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}