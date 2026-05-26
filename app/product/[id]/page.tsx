"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { useParams, useRouter } from "next/navigation";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import { API_URL, uploadUrl } from "@/lib/api";
import { showSuccess, showError } from "@/lib/swal";
import { useUser } from "@/app/context/Usercontext";

type Variant = {
  id: number;
  size: string;
  stock: number;
  price?: number;
};

type Product = {
  id: number;
  name: string;
  price: number;
  stock: number;
  description?: string;
  imageUrl: string[];
  sellerId?: number;
  variants: Variant[];
};

type Review = {
  id: number;
  rating: number;
  comment?: string;
  user: {
    name: string;
  };
};

export default function ProductDetail() {
  const { user } = useUser();
  const params = useParams();
  const router = useRouter();
  const id = params.id;

  const [product, setProduct] = useState<Product | null>(null);
  const [mainImage, setMainImage] = useState<string>("");
  const [loading, setLoading] = useState(true);
  
  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const [selectedVariant, setSelectedVariant] = useState<Variant | null>(null);

  const isOwnProduct = user && product && product.sellerId === user.userId;

  const handleSubmitReview = async () => {
    try {
      await axios.post(
        `${API_URL}/reviews`,
        {
          productId: product?.id,
          rating,
          comment,
        },
        {
          withCredentials: true,
        }
      );
      await showSuccess("Thành công", "Cảm ơn bạn đã gửi đánh giá sản phẩm!");
      setComment("");
      const res = await axios.get(`${API_URL}/reviews/product/${product?.id}`);
      setReviews(res.data);
    } catch (err: any) {
      showError("Lỗi", err.response?.data?.message || "Không thể gửi đánh giá lúc này.");
    }
  };

  useEffect(() => {
    if (!id) return;
    axios
      .get(`${API_URL}/reviews/product/${id}`)
      .then((res) => setReviews(res.data))
      .catch(console.error);
  }, [id]);

  useEffect(() => {
    if (id) {
      setLoading(true);
      axios
        .get(`${API_URL}/products/${id}`)
        .then((res) => {
          setProduct(res.data);
          if (res.data.imageUrl?.length) {
            setMainImage(res.data.imageUrl[0]);
          }
          // Default selection
          if (res.data.variants?.length) {
            const firstAvailable = res.data.variants.find((v: Variant) => v.stock > 0);
            setSelectedVariant(firstAvailable || res.data.variants[0]);
          }
          setLoading(false);
        })
        .catch((err) => {
          console.error(err);
          setLoading(false);
        });
    }
  }, [id]);

  const handleAddToCart = async () => {
    if (!product) return;
    if (isOwnProduct) {
      return showError("Thông báo", "Bạn không thể mua sản phẩm của chính mình.");
    }
    if (product.variants?.length && !selectedVariant) {
      return showError("Thông báo", "Vui lòng chọn kích cỡ trước khi thêm vào giỏ hàng.");
    }
    
    setIsAdding(true);
    try {
      const response = await axios.post(
        `${API_URL}/cart/add`,
        {
          productId: product.id,
          quantity: quantity,
          variantId: selectedVariant?.id,
        },
        {
          withCredentials: true,
        }
      );

      if (response.status === 200) {
        showSuccess("Thành công", "Sản phẩm đã được thêm vào giỏ hàng của bạn.");
      }
    } catch (error: any) {
      const message = error.response?.data?.message || "Có lỗi xảy ra";
      showError("Lỗi", message);
    } finally {
      setIsAdding(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-white">
      <div className="w-8 h-8 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  if (!product) return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4">
      <p className="text-gray-500 italic">Sản phẩm không tồn tại.</p>
      <button onClick={() => router.push("/")} className="text-xs font-bold uppercase tracking-widest border-b-2 border-black">Back to Home</button>
    </div>
  );

  return (
    <div className="bg-white min-h-screen font-sans">
      <Header />

      <div className="max-w-7xl mx-auto pt-32 pb-20 px-6">
        <div className="flex flex-col lg:flex-row gap-16">
          
          {/* LEFT: IMAGE GALLERY */}
        <div className="w-full lg:w-3/5 flex gap-4">
  <div className="hidden md:flex flex-col gap-3">
    {product.imageUrl?.map((img, index) => (
      <div
        key={index}
        onClick={() => setMainImage(img)}
        className={`w-20 aspect-[3/4] overflow-hidden rounded-xl cursor-pointer transition-all duration-300 border-2 ${
          mainImage === img ? "border-cyan-500 shadow-lg shadow-cyan-100" : "border-transparent opacity-60 hover:opacity-100"
        }`}
      >
        <img src={uploadUrl(img)} className="w-full h-full object-contain" alt={`thumb-${index}`} />
      </div>
    ))}
  </div>

  <div className="flex-1 aspect-[3/4] relative overflow-hidden rounded-3xl bg-gray-50 border border-gray-100">
    <img
      src={mainImage ? uploadUrl(mainImage) : "/no-image.png"}
      className="w-full h-full object-contain hover:scale-105 transition-transform duration-700"
      alt={product.name}
    />
  </div>
</div>

          {/* RIGHT: PRODUCT INFO */}
          <div className="w-full lg:w-2/5 space-y-8">
            <div className="space-y-2">
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-cyan-500">Bộ sưu tập Stella </p>
              <h1 className="text-4xl font-black italic tracking-tighter text-gray-900 leading-none">
                {product.name}
              </h1>
              <div className="flex items-center gap-4 pt-2">
                <span className="text-2xl font-black text-gray-900">
                  ₫{(selectedVariant?.price || product.price).toLocaleString()}
                </span>
                <span className={`text-[10px] font-bold px-2 py-1 rounded uppercase tracking-tighter ${
                  (selectedVariant?.stock || product.stock) <= 5 ? 'text-red-500 bg-red-50' : 'text-green-500 bg-green-50'
                }`}>
                  {(selectedVariant?.stock || product.stock) <= 0 ? 'Hết hàng' : 
                   (selectedVariant?.stock || product.stock) <= 5 ? `Chỉ còn ${selectedVariant?.stock || product.stock} sản phẩm!` : 'Còn hàng'}
                </span>
              </div>
            </div>

            <div className="h-[1px] bg-gray-100 w-full"></div>

            {/* SIZE SELECTOR */}
            {product.variants?.length > 0 && (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                   <p className="text-[10px] font-black uppercase tracking-widest text-gray-800">Chọn kích cỡ</p>
                   {selectedVariant && (
                     <p className={`text-[10px] font-bold uppercase ${selectedVariant.stock > 0 ? 'text-green-500' : 'text-red-500'}`}>
                       {selectedVariant.stock > 0 ? `Còn ${selectedVariant.stock} sản phẩm` : 'Hết hàng'}
                     </p>
                   )}
                </div>
                <div className="flex flex-wrap gap-3">
                  {product.variants.map((v) => (
                    <button
                      key={v.id}
                      onClick={() => {
                        setSelectedVariant(v);
                        if (quantity > v.stock) setQuantity(Math.max(1, v.stock));
                      }}
                      disabled={v.stock === 0}
                      className={`min-w-[60px] h-12 rounded-2xl text-xs font-black uppercase tracking-widest transition-all border-2 
                        ${v.stock === 0 ? "bg-gray-50 border-gray-100 text-gray-300 cursor-not-allowed" : 
                          selectedVariant?.id === v.id ? "bg-black border-black text-white shadow-lg shadow-gray-200" : "bg-white border-gray-100 text-gray-600 hover:border-black"}
                      `}
                    >
                      {v.size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* 3. Bộ chọn số lượng (Quantity Selector) */}
            <div className="space-y-4">
               <p className="text-[10px] font-black uppercase tracking-widest text-gray-800">Số lượng</p>
               <div className="flex items-center gap-4">
                  <div className="flex items-center border border-gray-200 rounded-full px-4 py-2">
                    <button 
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="text-xl font-light px-2"
                    >-</button>
                    <span className="w-12 text-center font-bold text-sm">{quantity}</span>
                    <button 
                      onClick={() => setQuantity(Math.min(selectedVariant?.stock || product.stock, quantity + 1))}
                      className="text-xl font-light px-2"
                    >+</button>
                  </div>
               </div>
            </div>

            {/* ACTION BUTTONS */}
            <div className="flex flex-col gap-4 pt-6">
              {isOwnProduct ? (
                <div className="bg-gray-50 border border-gray-100 p-6 rounded-[2rem] text-center">
                  <p className="text-xs font-black uppercase tracking-widest text-gray-400">Đây là sản phẩm của bạn</p>
                  <button 
                    onClick={() => router.push("/seller/products")}
                    className="mt-2 text-[10px] font-black uppercase tracking-widest text-cyan-600 border-b border-cyan-600"
                  >
                    Quản lý trong Kênh người bán
                  </button>
                </div>
              ) : (
                <button 
                  onClick={handleAddToCart}
                  disabled={isAdding || product.stock === 0}
                  className={`w-full text-white py-5 rounded-full text-[10px] font-black uppercase tracking-[0.3em] transition-all shadow-xl active:scale-[0.98] flex justify-center items-center gap-2
                    ${isAdding ? "bg-gray-400" : "bg-black hover:bg-cyan-500 shadow-gray-200"}`}
                >
                  {isAdding ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    `Thêm vào giỏ hàng — ₫${((selectedVariant?.price || product.price) * quantity).toLocaleString()}`
                  )}
                </button>
              )}
            </div>

            <div className="mb-10 bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h3 className="text-lg font-bold mb-4">Đánh giá sản phẩm</h3>

              {/*  Rating */}
              <div className="flex items-center gap-2 mb-4">
                {[1, 2, 3, 4, 5].map((r) => (
                  <button
                    key={r}
                    onClick={() => setRating(r)}
                    className={`text-2xl transition ${
                      r <= rating ? "text-yellow-400 scale-110" : "text-gray-300"
                    }`}
                  >
                    ★
                  </button>
                ))}
                <span className="ml-2 text-sm text-gray-500">{rating}/5</span>
              </div>

              {/* Textarea */}
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Chia sẻ cảm nhận của bạn về sản phẩm..."
                className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-black/80 mb-4"
                rows={4}
              />

              {/* Button */}
              <button
                onClick={handleSubmitReview}
                className="bg-black text-white px-6 py-2.5 rounded-xl text-sm font-semibold 
                           hover:bg-gray-800 transition"
              >
                Gửi đánh giá
              </button>
            </div>

            {/* REVIEW LIST */}
            <div className="space-y-4">
              {reviews.map((r) => (
                <div
                  key={r.id}
                  className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm"
                >
                  {/* User info */}
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-9 h-9 rounded-full bg-gray-200 flex items-center justify-center text-sm font-bold">
                      {r.user.name?.charAt(0)}
                    </div>
                    <div>
                      <p className="font-semibold text-sm">{r.user.name}</p>
                      <div className="flex text-yellow-400 text-sm">
                        {"★".repeat(r.rating)}
                        {"☆".repeat(5 - r.rating)}
                      </div>
                    </div>
                  </div>

                  {/* Comment */}
                  <p className="text-gray-600 text-sm leading-relaxed">
                    {r.comment}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}