"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { useUser } from "@/app/context/Usercontext";
import Header from "@/app/components/Header";
import { useRouter } from "next/navigation";

interface CartItem {
  id: number;
  quantity: number;
  product: {
    id: number;
    name: string;
    price: number;
    imageUrl: string[];
    stock: number;
  };
}

interface CartData {
  id: number;
  items: CartItem[];
}

export default function CartPage() {
  const { user, loading: userLoading } = useUser();
  const [cart, setCart] = useState<CartData | null>(null);
  const [loading, setLoading] = useState(true);

  // ✅ NEW
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [address, setAddress] = useState("");

  const router = useRouter();
  const API_URL = "http://localhost:3001/cart";

  //////////////////////////////////////
  // FETCH CART
  //////////////////////////////////////
  const fetchCart = async () => {
    try {
      const res = await axios.get(API_URL, { withCredentials: true });
      setCart(res.data);
    } catch (err) {
      console.error("Fetch cart error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) fetchCart();
    else if (!userLoading) setLoading(false);
  }, [user, userLoading]);

  //////////////////////////////////////
  // REMOVE ITEM
  //////////////////////////////////////
  const removeItem = async (itemId: number) => {
    try {
      await axios.delete(`${API_URL}/remove/${itemId}`, {
        withCredentials: true,
      });
      fetchCart();
    } catch (err) {
      alert("Lỗi khi xóa sản phẩm");
    }
  };

  //////////////////////////////////////
  // CLEAR CART
  //////////////////////////////////////
  const clearCart = async () => {
    if (!confirm("Bạn có chắc muốn xóa toàn bộ giỏ hàng?")) return;
    try {
      await axios.delete(`${API_URL}/clear`, {
        withCredentials: true,
      });
      setCart({ ...cart!, items: [] });
    } catch (err) {
      alert("Lỗi khi dọn dẹp giỏ hàng");
    }
  };

  //////////////////////////////////////
  // ✅ CHECKOUT
  //////////////////////////////////////
  const handleCheckout = async () => {
    if (!address.trim()) {
      return alert("Vui lòng nhập địa chỉ giao hàng");
    }

    try {
      setCheckoutLoading(true);

      await axios.post(
        "http://localhost:3001/orders",
        {
          address, // ✅ chỉ cần address
        },
        { withCredentials: true }
      );

      alert("Đặt hàng thành công 🎉");

      // clear UI
      setCart({ ...cart!, items: [] });

      // redirect sang order history
      router.push("/orders");
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      alert(err.response?.data?.message || "Checkout failed");
    } finally {
      setCheckoutLoading(false);
    }
  };

  //////////////////////////////////////
  // TOTAL
  //////////////////////////////////////
  const totalPrice =
    cart?.items.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    ) || 0;

  //////////////////////////////////////
  // LOADING
  //////////////////////////////////////
  if (loading || userLoading)
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="w-8 h-8 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );

  //////////////////////////////////////
  // NOT LOGIN
  //////////////////////////////////////
  if (!user)
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F9F9F9] gap-4">
        <p className="text-gray-400 italic">
          Vui lòng đăng nhập để xem giỏ hàng
        </p>
        <button
          onClick={() => router.push("/login")}
          className="bg-black text-white px-8 py-3 rounded-full text-[10px] font-black uppercase tracking-widest"
        >
          Login Now
        </button>
      </div>
    );

  //////////////////////////////////////
  // UI
  //////////////////////////////////////
  return (
    <div className="bg-[#F9F9F9] min-h-screen font-sans">
      <Header />

      <div className="max-w-7xl mx-auto pt-32 pb-20 px-6">
        <div className="mb-12 flex justify-between items-end">
          <div>
            <h1 className="text-4xl font-black italic tracking-tighter text-gray-900">
              Giỏ hàng của bạn
            </h1>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] mt-2">
              {cart?.items.length || 0} Items in your selection
            </p>
          </div>
          {cart?.items.length ? (
            <button
              onClick={clearCart}
              className="text-[10px] font-black uppercase tracking-widest text-red-400 hover:text-red-600 transition"
            >
              Clear All
            </button>
          ) : null}
        </div>

        {!cart || cart.items.length === 0 ? (
          <div className="bg-white rounded-[2.5rem] p-20 text-center border border-gray-100 shadow-sm">
            <p className="text-gray-400 font-medium mb-6 italic text-sm">
              Giỏ hàng của bạn đang trống.
            </p>
            <button
              onClick={() => router.push("/")}
              className="bg-black text-white px-10 py-4 rounded-full text-[10px] font-black uppercase tracking-[0.2em] hover:bg-cyan-500 transition shadow-lg"
            >
              Explore Collection
            </button>
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-12">
            {/* LEFT */}
            <div className="flex-1 space-y-4">
              {cart.items.map((item) => (
                <div
                  key={item.id}
                  className="bg-white p-6 rounded-3xl border border-gray-100 flex items-center gap-6 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="w-24 h-32 rounded-2xl overflow-hidden bg-gray-50">
                    <img
                      src={`http://localhost:3001/uploads/${item.product.imageUrl?.[0]}` || "/no-image.png"}
                      className="w-full h-full object-cover"
                      alt={item.product.name}
                    />
                  </div>

                  <div className="flex-1">
                    <h3 className="font-bold text-gray-900">
                      {item.product.name}
                    </h3>
                    <p className="text-xs text-gray-400">
                      ₫{item.product.price.toLocaleString()}
                    </p>
                    <p className="text-xs">Qty: {item.quantity}</p>
                  </div>

                  <div className="text-right">
                    <p className="text-sm font-bold">
                      ₫
                      {(item.product.price * item.quantity).toLocaleString()}
                    </p>
                    <button
                      onClick={() => removeItem(item.id)}
                      className="text-xs text-red-400"
                    >
                      Xóa khỏi giỏ hàng
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* RIGHT */}
            <div className="w-full lg:w-[400px]">
              <div className="bg-white p-10 rounded-[2.5rem] shadow-xl">
                <h2 className="text-xl font-black mb-6">Tóm tắt đơn hàng</h2>

                {/* ADDRESS */}
                <div className="mb-6">
                  <p className="text-xs mb-2">Địa chỉ bạn muốn nhận</p>
                  <input
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Nhập địa chỉ giao hàng..."
                    className="w-full border p-3 rounded-xl"
                  />
                </div>

                <div className="mb-6 flex justify-between">
                  <span>Tổng cộng</span>
                  <span className="font-bold">
                    ₫{totalPrice.toLocaleString()}
                  </span>
                </div>

                <button
                  onClick={handleCheckout}
                  disabled={checkoutLoading}
                  className="w-full bg-black text-white py-5 rounded-full disabled:opacity-50"
                >
                  {checkoutLoading ? "Đang xử lí..." : "Tiến hành thanh toán"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}