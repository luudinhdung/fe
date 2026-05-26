"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import { API_URL, uploadUrl } from "@/lib/api";

// eslint-disable-next-line react-hooks/rules-of-hooks
interface Variant {
  id: number;
  size: string;
  stock: number;
}

interface Product {
  id: number;
  name: string;
  price: number;
  stock: number;
  category: string;
  categoryRel?: { name: string };
  description: string;
  imageUrl: string[];
  isActive: boolean;
  status: "PENDING" | "APPROVED" | "REJECTED";
  seller?: { name: string };
  variants: Variant[];
}

export default function ProductList({ onEditClick }: { onEditClick: (product: Product) => void }) {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchProducts = () => {
    setLoading(true);
    axios
      .get(`${API_URL}/products/admin/all`, { withCredentials: true })
      .then((res) => {
        setProducts(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Lỗi khi fetch products:", err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleApprove = async (id: number, status: string) => {
    try {
      await axios.patch(`${API_URL}/products/admin/${id}/approve`, { status }, { withCredentials: true });
      fetchProducts();
    } catch (err) {
      alert("Lỗi khi cập nhật trạng thái");
    }
  };

  return (
    <div className="bg-[#121212] border border-gray-800 rounded-3xl overflow-hidden shadow-2xl">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-gray-800 text-[10px] font-black uppercase tracking-widest text-gray-500">
            <th className="p-6">Sản phẩm</th>
            <th className="p-6">Người bán</th>
            <th className="p-6">Danh mục</th>
            <th className="p-6">Giá & Kho</th>
            <th className="p-6">Trạng thái</th>
            <th className="p-6 text-right">Kiểm duyệt</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-gray-800/50">
          {loading ? (
            <tr>
              <td colSpan={6} className="p-10 text-center">
                 <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
              </td>
            </tr>
          ) : products.length > 0 ? (
            products.map((item) => (
              <tr key={item.id} className={`hover:bg-white/[0.02] transition-colors`}>
                <td className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-20 bg-zinc-800 rounded-xl overflow-hidden border border-zinc-700 flex-shrink-0">
                      {item.imageUrl?.length > 0 ? (
                        <img
                          src={uploadUrl(item.imageUrl[0])}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[10px] text-zinc-600">NO IMG</div>
                      )}
                    </div>
                    <div>
                       <p className="font-bold text-gray-100">{item.name}</p>
                       <p className="text-[10px] text-zinc-500 uppercase font-black tracking-tighter mt-1 italic">ID: #{item.id}</p>
                    </div>
                  </div>
                </td>

                <td className="p-6">
                  <p className="text-sm font-bold text-gray-300">{item.seller?.name || "STELLA STORE"}</p>
                </td>

                <td className="p-6">
                  <span className="text-[10px] font-black uppercase tracking-widest px-3 py-1 bg-zinc-800 text-zinc-400 rounded-full border border-zinc-700">
                    {item.categoryRel?.name || item.category || "General"}
                  </span>
                </td>
                
                <td className="p-6">
                   <div className="flex flex-col gap-1">
                      <p className="text-blue-400 font-black tracking-tighter">₫{item.price.toLocaleString()}</p>
                      <p className="text-[10px] font-bold text-gray-500">Kho: {item.stock}</p>
                   </div>
                </td>

                 <td className="p-6">
                    <div className="flex flex-col gap-2">
                       <span className={`text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full border w-fit
                         ${item.status === "APPROVED" 
                            ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" 
                            : item.status === "REJECTED"
                               ? "bg-red-500/10 text-red-500 border-red-500/20"
                               : "bg-orange-500/10 text-orange-500 border-orange-500/20"
                         }`}
                       >
                         {item.status === "PENDING" ? "Chờ duyệt" : item.status === "APPROVED" ? "Đã duyệt" : "Từ chối"}
                       </span>
                    </div>
                </td>

                <td className="p-6 text-right">
                  <div className="flex justify-end gap-2">
                    {item.status === "PENDING" && (
                      <>
                        <button
                          onClick={() => handleApprove(item.id, "APPROVED")}
                          className="bg-emerald-500 text-white font-black uppercase tracking-widest text-[9px] px-4 py-2 rounded-lg hover:bg-emerald-600 transition-all"
                        >
                          Duyệt
                        </button>
                        <button
                          onClick={() => handleApprove(item.id, "REJECTED")}
                          className="bg-red-500 text-white font-black uppercase tracking-widest text-[9px] px-4 py-2 rounded-lg hover:bg-red-600 transition-all"
                        >
                          Từ chối
                        </button>
                      </>
                    )}
                    <button
                      onClick={() => router.push(`/admin/products/edit/${item.id}`)}
                      className="bg-white text-black font-black uppercase tracking-widest text-[9px] px-4 py-2 rounded-lg hover:bg-gray-200 transition-all"
                    >
                      Sửa
                    </button>
                  </div>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={6} className="p-20 text-center text-zinc-600 font-bold italic uppercase tracking-widest">
                Chưa có sản phẩm nào
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}