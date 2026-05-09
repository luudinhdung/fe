"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { useParams, useRouter } from "next/navigation";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
// Import toast nếu bạn có thư viện thông báo (vd: react-hot-toast)
// import { toast } from "react-hot-toast";

type Product = {
  id: number;
  name: string;
  price: number;
  stock: number;
  description?: string;
  imageUrl: string[];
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
  const params = useParams();
  const router = useRouter();
  const id = params.id;

  const [product, setProduct] = useState<Product | null>(null);
  const [mainImage, setMainImage] = useState<string>("");
  const [loading, setLoading] = useState(true);
  
  // 1. Thêm State để quản lý số lượng và trạng thái nút bấm
  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

const handleSubmitReview = async () => {
  try {
    await axios.post(
      "http://localhost:3001/reviews",
      {
        productId: product?.id,
        rating,
        comment,
      },
      {
        withCredentials: true,
      }
    );

    alert("Đã gửi đánh giá");

    // reload lại review
   const res = await axios.get(
  `http://localhost:3001/reviews/product/${product?.id}`
);
setReviews(res.data);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (err: any) {
    alert(err.response?.data?.message || "Lỗi");
  }
};
useEffect(() => {
  if (!id) return;

  axios
    .get(`http://localhost:3001/reviews/product/${id}`)
    .then((res) => setReviews(res.data))
    .catch(console.error);

}, [id]);

  useEffect(() => {
    if (id) {
      setLoading(true);
      axios
        .get(`http://localhost:3001/products/products/${id}`)
        .then((res) => {
          setProduct(res.data);
          if (res.data.imageUrl?.length) {
            setMainImage(res.data.imageUrl[0]);
          }
          setLoading(false);
        })
        .catch((err) => {
          console.error(err);
          setLoading(false);
        });
    }
  }, [id]);

  // 2. Hàm xử lý Add To Cart
    const handleAddToCart = async () => {
      if (!product) return;
      
      setIsAdding(true);
      try {

        const response = await axios.post(
          "http://localhost:3001/cart/add", // Thay đổi URL cho đúng router của bạn
          {
            productId: product.id,
            quantity: quantity,
          },{
            withCredentials: true,
          }
        );

        if (response.status === 200) {
          alert("Đã thêm vào giỏ hàng thành công!");
          // Nếu muốn sang trang giỏ hàng ngay:
          // router.push("/cart");
        }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } catch (error: any) {
        const message = error.response?.data?.message || "Có lỗi xảy ra";
        alert(`Lỗi: ${message}`);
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
        <img src={`http://localhost:3001/uploads/${img}`} className="w-full h-full object-contain" alt={`thumb-${index}`} />
      </div>
    ))}
  </div>

  <div className="flex-1 aspect-[3/4] relative overflow-hidden rounded-3xl bg-gray-50 border border-gray-100">
    <img
      src={mainImage ? `http://localhost:3001/uploads/${mainImage}` : "/no-image.png"}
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
                  ₫{product.price.toLocaleString()}
                </span>
                <span className="text-[10px] font-bold text-red-500 bg-red-50 px-2 py-1 rounded uppercase tracking-tighter">
                  {product.stock <= 5 ? `Chỉ còn ${product.stock} sản phẩm!` : 'Còn hàng'}
                </span>
              </div>
            </div>

            <div className="h-[1px] bg-gray-100 w-full"></div>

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
                      onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                      className="text-xl font-light px-2"
                    >+</button>
                  </div>
               </div>
            </div>

            {/* ACTION BUTTONS */}
            <div className="flex flex-col gap-4 pt-6">
              <button 
                onClick={handleAddToCart}
                disabled={isAdding || product.stock === 0}
                className={`w-full text-white py-5 rounded-full text-[10px] font-black uppercase tracking-[0.3em] transition-all shadow-xl active:scale-[0.98] flex justify-center items-center gap-2
                  ${isAdding ? "bg-gray-400" : "bg-black hover:bg-cyan-500 shadow-gray-200"}`}
              >
                {isAdding ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  `Thêm vào giỏ hàng — ₫${(product.price * quantity).toLocaleString()}`
                )}
              </button>
 
            </div>
<div className="max-w-7xl mx-auto px-6 pb-20">
  <h2 className="text-2xl font-bold mb-6">Đánh giá sản phẩm</h2>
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
        <Footer />
      </div>
    </div>
  );
}