"use client";

import { useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import { useUser } from "../context/Usercontext";
import Link from "next/link";
import { showSuccess, showError } from "@/lib/swal";

export default function LoginPage() {
  const [form, setForm] = useState({
    email: "",
    password: "",
  });
  const { setUser } = useUser();
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/auth/login`,
        form,
        { withCredentials: true }
      );
      
      if (setUser) setUser(res.data.user);
      
      // Điều hướng dựa trên role
      if (res.data.user?.role === "admin") {
        router.push("/admin/products");
      } else {
        router.push("/");
      }
      
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        const data = error.response?.data;
        showError("Lỗi đăng nhập", data?.message || "Vui lòng kiểm tra lại thông tin.");
      } else {
        showError("Lỗi kết nối", "Có lỗi xảy ra kết nối với hệ thống.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F9F9F9] px-4 font-sans">
      <div className="bg-white p-10 md:p-14 rounded-[2.5rem] border border-gray-100 shadow-xl shadow-gray-200/50 w-full max-w-md">
        
        {/* BRAND LOGO & TITLE */}
        <div className="text-center mb-12">
          <h1 
            onClick={() => router.push("/")}
            className="text-4xl font-black italic tracking-tighter mb-2 cursor-pointer text-gray-900"
          >
            STELLA.
          </h1>
          <h2 className="text-lg font-black uppercase tracking-tighter text-gray-800">
            Welcome Back
          </h2>
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] mt-2">
            Sign in to continue your journey
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-7">
          {/* Email */}
          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase tracking-widest text-gray-800 ml-1">
              Email Address
            </label>
            <input
              type="email"
              name="email"
              required
              value={form.email}
              onChange={handleChange}
              className="w-full px-5 py-4 rounded-2xl bg-gray-50 border border-transparent text-sm font-medium
              focus:bg-white focus:border-cyan-500/30 focus:ring-4 focus:ring-cyan-500/5 transition-all outline-none"
              placeholder="name@example.com"
            />
          </div>

          {/* Password */}
          <div className="space-y-1">
            <div className="flex justify-between items-center ml-1">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-800">
                Password
              </label>
              <Link href="#" className="text-[9px] font-bold text-gray-400 uppercase tracking-tighter hover:text-cyan-500 transition">
                Forgot?
              </Link>
            </div>
            <input
              type="password"
              name="password"
              required
              value={form.password}
              onChange={handleChange}
              className="w-full px-5 py-4 rounded-2xl bg-gray-50 border border-transparent text-sm font-medium
              focus:bg-white focus:border-cyan-500/30 focus:ring-4 focus:ring-cyan-500/5 transition-all outline-none"
              placeholder="••••••••"
            />
          </div>

          {/* Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-black text-white py-4 rounded-full text-[10px] font-black uppercase tracking-[0.3em] 
            hover:bg-cyan-500 transition-all shadow-xl shadow-gray-200 active:scale-[0.98] disabled:opacity-50 mt-4"
          >
            {loading ? "Authenticating..." : "Sign In"}
          </button>
        </form>

        {/* FOOTER */}
        <div className="mt-12 pt-8 border-t border-gray-50 text-center">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">
            New to Stella?{" "}
            <Link href="/register" className="text-cyan-500 hover:text-black transition ml-1 underline underline-offset-4">
              Join Now
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}