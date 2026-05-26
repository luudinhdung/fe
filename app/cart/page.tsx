"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { useUser } from "@/app/context/Usercontext";
import Header from "@/app/components/Header";
import { useRouter } from "next/navigation";
import { API_URL, uploadUrl } from "@/lib/api";
import { showSuccess, showError, showConfirm } from "@/lib/swal";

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
  variant?: {
    price?: number;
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
  const [vouchers, setVouchers] = useState<any[]>([]);
  const [selectedVoucher, setSelectedVoucher] = useState<any | null>(null);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [address, setAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedBank, setSelectedBank] = useState("");
  const [paymentTab, setPaymentTab] = useState<"bank" | "qr">("bank");
  const [localIp, setLocalIp] = useState(""); // User will enter their IP here if scanning from phone

  useEffect(() => {
    if (typeof window !== "undefined") {
      setLocalIp(window.location.hostname);
    }
  }, []);

  const router = useRouter();

  const banks = [
    { id: "vcb", name: "Vietcombank", logo: "https://api.vietqr.io/img/VCB.png", color: "#00a651" },
    { id: "tpb", name: "TPBank", logo: "https://api.vietqr.io/img/TPB.png", color: "#54208a" },
    { id: "mb", name: "MB Bank", logo: "https://api.vietqr.io/img/MB.png", color: "#1b365d" },
    { id: "vbi", name: "VietinBank", logo: "https://api.vietqr.io/img/ICB.png", color: "#00a7e1" },
    { id: "acb", name: "ACB", logo: "https://api.vietqr.io/img/ACB.png", color: "#005596" },
    { id: "vpb", name: "VPBank", logo: "https://api.vietqr.io/img/VPB.png", color: "#009a44" },
  ];

  const fetchVouchers = async () => {
    try {
      const res = await axios.get(`${API_URL}/vouchers/me`, { withCredentials: true });
      setVouchers(res.data);
    } catch (err) {
      console.error("Fetch vouchers error:", err);
    }
  };

  const fetchCart = async () => {
    try {
      const res = await axios.get(`${API_URL}/cart`, { withCredentials: true });
      setCart(res.data);
    } catch (err) {
      console.error("Fetch cart error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchCart();
      fetchVouchers();
    } else if (!userLoading) {
      setLoading(false);
    }
  }, [user, userLoading]);

  //////////////////////////////////////
  // REMOVE ITEM
  //////////////////////////////////////
  const removeItem = async (itemId: number) => {
    try {
      await axios.delete(`${API_URL}/cart/remove/${itemId}`, {
        withCredentials: true,
      });
      fetchCart();
    } catch (err) {
      showError("Lỗi", "Không thể xóa sản phẩm khỏi giỏ hàng.");
    }
  };

  //////////////////////////////////////
  // CLEAR CART
  //////////////////////////////////////
  const clearCart = async () => {
    const result = await showConfirm("Xóa giỏ hàng", "Bạn có chắc muốn xóa toàn bộ sản phẩm khỏi giỏ hàng?");
    if (!result.isConfirmed) return;
    try {
      await axios.delete(`${API_URL}/cart/clear`, {
        withCredentials: true,
      });
      setCart({ ...cart!, items: [] });
      showSuccess("Đã xóa", "Giỏ hàng đã được dọn dẹp.");
    } catch (err) {
      showError("Lỗi", "Không thể dọn dẹp giỏ hàng.");
    }
  };

  const [currentOrder, setCurrentOrder] = useState<any | null>(null);

  // Poll for order status
  useEffect(() => {
    let interval: any;
    if (showPaymentModal && currentOrder && paymentTab === "qr") {
      interval = setInterval(async () => {
        try {
          const res = await axios.get(`${API_URL}/orders/${currentOrder.id}`, { withCredentials: true });
          if (res.data.status === "PAID") {
            clearInterval(interval);
            showSuccess("Thành công", "Thanh toán thành công! Đơn hàng đã được đặt 🎉");
            setCart({ ...cart!, items: [] });
            setShowPaymentModal(false);
            router.push("/orders");
          }
        } catch (err) {
          console.error("Polling error:", err);
        }
      }, 2000);
    }
    return () => clearInterval(interval);
  }, [showPaymentModal, currentOrder, paymentTab]);

  const handleCheckout = async () => {
    if (!address.trim()) {
      return showError("Thiếu thông tin", "Vui lòng nhập địa chỉ giao hàng của bạn.");
    }

    if (paymentMethod === "VNPAY") {
      try {
        setCheckoutLoading(true);
        const res = await axios.post(
          `${API_URL}/orders`,
          { address, paymentMethod, voucherCode: selectedVoucher?.code || undefined },
          { withCredentials: true }
        );
        setCurrentOrder(res.data.order);
        setShowPaymentModal(true);
      } catch (err: any) {
        showError("Lỗi", err.response?.data?.message || "Không thể tạo đơn hàng.");
      } finally {
        setCheckoutLoading(false);
      }
      return;
    }

    processCheckout();
  };

  const handleBankPayment = async () => {
    if (!currentOrder) return;
    try {
      setCheckoutLoading(true);
      // Simulate bank verification delay
      await new Promise(resolve => setTimeout(resolve, 1500));

      // Hit the simulation endpoint (same as QR scan)
      await axios.get(`${API_URL}/orders/simulate-pay/${currentOrder.id}`);

      await showSuccess("Thành công", "Thanh toán qua thẻ thành công! 🎉");
      setCart({ ...cart!, items: [] });
      setShowPaymentModal(false);
      router.push("/orders");
    } catch (err: any) {
      showError("Lỗi thanh toán", "Không thể xác thực thẻ. Vui lòng thử lại.");
    } finally {
      setCheckoutLoading(false);
    }
  };

  const processCheckout = async () => {
    try {
      setCheckoutLoading(true);
      const res = await axios.post(
        `${API_URL}/orders`,
        {
          address,
          paymentMethod,
          voucherCode: selectedVoucher?.code || undefined,
        },
        { withCredentials: true }
      );

      await showSuccess("Thành công", "Đặt hàng thành công 🎉");
      setCart({ ...cart!, items: [] });
      router.push("/orders");
    } catch (err: any) {
      showError("Lỗi đặt hàng", err.response?.data?.message || "Không thể hoàn tất thanh toán.");
    } finally {
      setCheckoutLoading(false);
      setShowPaymentModal(false);
    }
  };

  //////////////////////////////////////
  // TOTAL
  //////////////////////////////////////
  const subtotal =
    cart?.items.reduce(
      (sum, item) => sum + ((item.variant?.price ?? item.product.price) * item.quantity),
      0
    ) || 0;

  const shippingFee = subtotal >= 2000000 ? 0 : 30000;

  let discount = 0;
  if (selectedVoucher) {
    if (subtotal >= selectedVoucher.minAmount) {
      discount = (subtotal * selectedVoucher.discountPercent) / 100;
      if (selectedVoucher.maxDiscount && discount > selectedVoucher.maxDiscount) {
        discount = selectedVoucher.maxDiscount;
      }
    }
  }

  const displayTotal = Math.max(0, subtotal + shippingFee - discount);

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
          Đăng nhập ngay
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
              {cart?.items.length || 0} sản phẩm đã chọn
            </p>
          </div>
          {cart?.items.length ? (
            <button
              onClick={clearCart}
              className="text-[10px] font-black uppercase tracking-widest text-red-400 hover:text-red-600 transition"
            >
              Xóa tất cả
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
              Khám phá bộ sưu tập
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
                      src={item.product.imageUrl?.[0] ? uploadUrl(item.product.imageUrl[0]) : "/no-image.png"}
                      className="w-full h-full object-cover"
                      alt={item.product.name}
                    />
                  </div>

                  <div className="flex-1">
                    <h3 className="font-bold text-gray-900">
                      {item.product.name}
                    </h3>
                    <p className="text-xs text-gray-400">
                      ₫{((item.variant?.price ?? item.product.price)).toLocaleString()}
                    </p>
                    <p className="text-xs">Số lượng: {item.quantity}</p>
                  </div>

                  <div className="text-right">
                    <p className="text-sm font-bold">
                      ₫
                      {(((item.variant?.price ?? item.product.price) * item.quantity)).toLocaleString()}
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

                <div className="mb-6">
                  <p className="text-xs mb-2 uppercase font-black tracking-widest text-gray-400">Chọn Voucher của bạn</p>
                  <select
                    className="w-full border p-3 rounded-xl bg-gray-50 text-sm outline-none focus:border-cyan-500 transition"
                    onChange={(e) => {
                      const v = vouchers.find(v => v.code === e.target.value);
                      setSelectedVoucher(v || null);
                    }}
                    value={selectedVoucher?.code || ""}
                  >
                    <option value="">Không sử dụng voucher</option>
                    {vouchers.map(v => (
                      <option key={v.id} value={v.code} disabled={subtotal < v.minAmount}>
                        {v.code} - Giảm {v.discountPercent}% (Đơn từ {v.minAmount.toLocaleString()}₫)
                      </option>
                    ))}
                  </select>
                  {selectedVoucher && subtotal < selectedVoucher.minAmount && (
                    <p className="text-[10px] text-red-500 mt-1">Đơn hàng chưa đủ điều kiện áp dụng voucher này.</p>
                  )}
                </div>

                <div className="space-y-4 mb-6 border-b pb-6 border-gray-100">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Tạm tính</span>
                    <span className="font-bold text-gray-900">
                      ₫{subtotal.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Phí ship</span>
                    <span className="font-bold text-gray-900">
                      ₫{shippingFee.toLocaleString()}
                    </span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-sm text-emerald-500">
                      <span>Giảm giá</span>
                      <span className="font-bold">
                        - ₫{discount.toLocaleString()}
                      </span>
                    </div>
                  )}
                </div>

                <div className="mb-8 flex justify-between items-end">
                  <span className="text-sm font-black uppercase tracking-widest text-gray-900">Tổng thanh toán</span>
                  <span className="text-2xl font-black italic tracking-tighter text-cyan-600">
                    ₫{displayTotal.toLocaleString()}
                  </span>
                </div>

                {/* PAYMENT METHOD */}
                <div className="mb-6">
                  <p className="text-xs mb-4 font-black uppercase tracking-widest text-gray-400">Phương thức thanh toán</p>
                  <div className="space-y-3">
                    <label className={`flex items-center p-4 rounded-2xl border cursor-pointer transition-all ${paymentMethod === "COD" ? "border-black bg-gray-50" : "border-gray-100 hover:border-gray-300"}`}>
                      <input
                        type="radio"
                        value="COD"
                        checked={paymentMethod === "COD"}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        className="mr-3 accent-black"
                      />
                      <div className="flex flex-col">
                        <span className="text-sm font-bold">Thanh toán khi nhận hàng (COD)</span>
                        <span className="text-[10px] text-gray-400 uppercase font-black tracking-widest mt-0.5">Tiền mặt tại nhà</span>
                      </div>
                    </label>

                    <label className={`flex items-center p-4 rounded-2xl border cursor-pointer transition-all ${paymentMethod === "VNPAY" ? "border-cyan-500 bg-cyan-50/30" : "border-gray-100 hover:border-gray-300"}`}>
                      <input
                        type="radio"
                        value="VNPAY"
                        checked={paymentMethod === "VNPAY"}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        className="mr-3 accent-cyan-500"
                      />
                      <div className="flex flex-col">
                        <span className="text-sm font-bold">Thanh toán trực tuyến (Demo)</span>
                        <span className="text-[10px] text-cyan-500 uppercase font-black tracking-widest mt-0.5">Thẻ hoặc quét mã QR</span>
                      </div>
                    </label>
                  </div>
                </div>

                <button
                  onClick={handleCheckout}
                  disabled={checkoutLoading}
                  className="w-full bg-black text-white py-5 rounded-full font-black uppercase tracking-widest text-[12px] hover:bg-cyan-600 transition-all shadow-xl shadow-black/10 disabled:opacity-50 active:scale-95"
                >
                  {checkoutLoading ? "Đang xử lí..." : "Tiến hành thanh toán"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* PAYMENT MODAL (DEMO) */}
      {showPaymentModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl scale-in-center overflow-hidden relative border border-white/20">
            {/* VNPAY Header Banner */}
            <div className="bg-[#005ba1] p-6 text-white relative">
              <div className="absolute top-0 right-0 p-4">
                <div className="bg-white/20 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest backdrop-blur-sm">Demo</div>
              </div>
              <h2 className="text-2xl font-black italic tracking-tighter mb-1">VNPAY<span className="text-orange-400 font-light not-italic ml-1">GATEWAY</span></h2>
              <p className="text-[8px] uppercase font-black tracking-[0.3em] opacity-60">Môi trường thanh toán thử nghiệm</p>
            </div>

            {/* TABS SELECTOR */}
            <div className="flex border-b border-gray-100">
              <button
                onClick={() => setPaymentTab("bank")}
                className={`flex-1 py-4 text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all ${paymentTab === "bank" ? "text-blue-600 border-b-2 border-blue-600 bg-blue-50/30" : "text-gray-400 hover:text-gray-600"}`}
              >
                <span className="w-5 h-5 rounded-full bg-blue-100 flex items-center justify-center">🏦</span>
                Thẻ nội địa
              </button>
              <button
                onClick={() => setPaymentTab("qr")}
                className={`flex-1 py-4 text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all ${paymentTab === "qr" ? "text-orange-600 border-b-2 border-orange-600 bg-orange-50/30" : "text-gray-400 hover:text-gray-600"}`}
              >
                <span className="w-5 h-5 rounded-full bg-orange-100 flex items-center justify-center">📷</span>
                Quét mã QR
              </button>
            </div>

            <div className="p-8 md:p-10 space-y-6">
              {paymentTab === "bank" ? (
                <>
                  {/* Bank Selection */}
                  <div>
                    <p className="text-[10px] font-black uppercase text-gray-400 tracking-[0.2em] mb-4 text-center">Chọn ngân hàng thanh toán</p>
                    <div className="grid grid-cols-3 gap-3">
                      {banks.map(bank => (
                        <button
                          key={bank.id}
                          onClick={() => setSelectedBank(bank.id)}
                          className={`group relative flex flex-col items-center justify-center p-3 rounded-xl border transition-all duration-300 h-24 ${selectedBank === bank.id
                              ? "border-blue-500 bg-blue-50/50 shadow-lg scale-[1.02]"
                              : "border-gray-100 hover:border-blue-200"
                            }`}
                        >
                          <img
                            src={bank.logo}
                            alt={bank.name}
                            className="max-w-[80%] max-h-[40px] object-contain mb-2"
                          />
                          <span className="text-[8px] font-black uppercase tracking-widest text-center text-gray-400">
                            {bank.name}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Card Inputs */}
                  <div className="space-y-3">
                    <input
                      type="text"
                      placeholder="Số thẻ / Số tài khoản"
                      className="w-full p-4 bg-gray-50 border border-gray-100 rounded-xl text-xs font-bold outline-none focus:border-blue-500 transition-all"
                    />
                    <input
                      type="text"
                      placeholder="Tên chủ thẻ (Không dấu)"
                      className="w-full p-4 bg-gray-50 border border-gray-100 rounded-xl text-xs font-bold uppercase outline-none focus:border-blue-500 transition-all"
                    />
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center text-center space-y-6 py-4 animate-in zoom-in-95 duration-300">

                  {/* IP Configuration (Crucial for Mobile Reachability) */}


                  <div className="relative group cursor-pointer" onClick={() => {
                    const simUrl = `http://${localIp}:3001/orders/simulate-pay/${currentOrder?.id}`;
                    window.open(simUrl, '_blank');
                  }}>
                    {/* QR MOCKUP */}
                    <div className="bg-white p-4 rounded-[2rem] border-4 border-emerald-500 shadow-2xl relative overflow-hidden">
                      <img
                        src={`https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(`http://${localIp}:3001/orders/simulate-pay/${currentOrder?.id}`)}`}
                        alt="QR Code"
                        className="w-64 h-64 object-contain"
                      />
                      {/* OVERLAY HOVER */}
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white p-8">
                        <p className="text-xs font-black uppercase tracking-widest mb-2">Giả lập quét mã</p>
                        <p className="text-[10px] opacity-70">Nhấn vào mã QR để giả lập quét thành công, hoặc dùng điện thoại quét mã trên</p>
                      </div>
                    </div>
                    {/* CORNER DECORATIONS */}
                    <div className="absolute -top-2 -left-2 w-8 h-8 border-t-4 border-l-4 border-emerald-500 rounded-tl-xl"></div>
                    <div className="absolute -top-2 -right-2 w-8 h-8 border-t-4 border-r-4 border-emerald-500 rounded-tr-xl"></div>
                    <div className="absolute -bottom-2 -left-2 w-8 h-8 border-b-4 border-l-4 border-emerald-500 rounded-bl-xl"></div>
                    <div className="absolute -bottom-2 -right-2 w-8 h-8 border-b-4 border-r-4 border-emerald-500 rounded-br-xl"></div>
                  </div>

                  <div className="space-y-2">
                    <p className="text-sm font-black text-gray-800 italic">Quét để thanh toán ngay</p>
                    <p className="text-[10px] text-gray-400 max-w-xs mx-auto leading-relaxed font-medium uppercase tracking-widest">
                      Dùng điện thoại quét mã trên. Web sẽ <span className="text-emerald-600 font-bold">tự động chuyển hướng</span> sau khi điện thoại xác nhận thành công.
                    </p>
                  </div>
                </div>
              )}

              {/* Amount Info */}
              <div className="bg-gray-50 rounded-2xl p-5 border border-gray-100 flex justify-between items-center">
                <div>
                  <p className="text-[9px] text-gray-400 uppercase font-black tracking-widest mb-1">Số tiền</p>
                  <p className="text-xl font-black text-blue-900">₫{displayTotal.toLocaleString()}</p>
                </div>
                <button
                  onClick={() => setShowPaymentModal(false)}
                  className="text-[9px] font-black uppercase tracking-widest text-gray-400 hover:text-red-500"
                >
                  Hủy bỏ
                </button>
              </div>

              {paymentTab === "bank" && (
                <button
                  onClick={handleBankPayment}
                  disabled={!selectedBank || checkoutLoading}
                  className="w-full bg-blue-600 text-white py-4 rounded-full text-[11px] font-black uppercase tracking-[0.2em] shadow-xl shadow-blue-500/20 transition-all disabled:opacity-50 active:scale-95"
                >
                  {checkoutLoading ? "Đang xử lý..." : "Xác nhận thanh toán"}
                </button>
              )}
            </div>

            {/* Bottom Decoration */}
            <div className="bg-gray-50 p-4 border-t border-gray-100 flex justify-center gap-6 opacity-40">
              <span className="text-[8px] font-black">VISA</span>
              <span className="text-[8px] font-black">MASTER</span>
              <span className="text-[8px] font-black">NAPAS</span>
              <span className="text-[8px] font-black italic">VNPAY</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
