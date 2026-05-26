"use client";

import { useState } from "react";
import axios from "axios";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { showSuccess, showError } from "@/lib/swal";

import { API_URL } from "@/lib/api";

// ✅ Define type
type FormType = {
  email: string;
  password: string;
  name: string;
  address: string;
  telephone: string;
};

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState<FormType>({
    email: "",
    password: "",
    name: "",
    address: "",
    telephone: "",
  });
  const [avatar, setAvatar] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name as keyof FormType]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const data = new FormData();
      Object.keys(form).forEach((key) => data.append(key, form[key as keyof FormType]));
      if (avatar) data.append("avatar", avatar);

      await axios.post(
        `${API_URL}/auth/register`,
        data,
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      await showSuccess("Thành công", "Đăng ký tài khoản thành công! Hãy đăng nhập nhé.");
      router.push("/login");
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        const data = error.response?.data;
        showError("Đăng ký thất bại", data?.message || "Vui lòng kiểm tra lại thông tin.");
      } else {
        showError("Lỗi hệ thống", "Có lỗi xảy ra trong quá trình đăng ký.");
      }
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    { name: "name", label: "Full Name", placeholder: "Enter your name", type: "text" },
    { name: "email", label: "Email Address", placeholder: "name@example.com", type: "email" },
    { name: "password", label: "Password", placeholder: "Min 6 characters", type: "password" },
    { name: "address", label: "Address", placeholder: "City, Country", type: "text" },
    { name: "telephone", label: "Telephone", placeholder: "+84 ...", type: "text" },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F9F9F9] px-4 font-sans pt-10 pb-10">
      <div className="w-full max-w-lg bg-white rounded-[2.5rem] border border-gray-100 shadow-xl shadow-gray-200/50 p-10 md:p-14">
        
        {/* LOGO & TITLE */}
        <div className="text-center mb-10">
          <h1 
            onClick={() => router.push("/")}
            className="text-3xl font-black italic tracking-tighter mb-2 cursor-pointer"
          >
            STELLA.
          </h1>
          <h2 className="text-xl font-black text-gray-900 uppercase tracking-tighter">
            Create Account
          </h2>
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] mt-2">
            Experience the new era of fashion 🚀
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Avatar Upload */}
          <div className="flex justify-center mb-8">
            <div className="relative group">
              <div className="w-20 h-20 rounded-full bg-gray-50 flex items-center justify-center border-2 border-dashed border-gray-200 overflow-hidden shadow-inner">
                {avatar ? (
                  <img src={URL.createObjectURL(avatar)} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-gray-300 text-2xl">👤</span>
                )}
              </div>
              <label className="absolute inset-0 flex items-center justify-center bg-black/40 text-white text-[8px] font-black uppercase opacity-0 group-hover:opacity-100 transition-opacity rounded-full cursor-pointer">
                Photo
                <input type="file" hidden accept="image/*" onChange={e => e.target.files && setAvatar(e.target.files[0])} />
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
            {fields.map((item) => (
              <div key={item.name} className={`space-y-1 ${item.name === 'address' ? 'md:col-span-2' : ''}`}>
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-800 ml-1">
                  {item.label}
                </label>
                <input
                  type={item.type}
                  name={item.name}
                  placeholder={item.placeholder}
                  value={form[item.name]}
                  onChange={handleChange}
                  required
                  className="w-full px-5 py-3 rounded-2xl bg-gray-50 border border-transparent text-sm font-medium
                  focus:bg-white focus:border-cyan-500/30 focus:ring-4 focus:ring-cyan-500/5 transition-all outline-none"
                />
              </div>
            ))}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 mt-4 rounded-full font-black text-[10px] uppercase tracking-[0.3em] text-white 
            bg-black hover:bg-cyan-500 shadow-lg shadow-gray-200 transition-all active:scale-[0.98] disabled:opacity-50"
          >
            {loading ? "Creating..." : "Join Stella"}
          </button>
        </form>

        <div className="mt-10 pt-8 border-t border-gray-50 text-center">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">
            Already a member?{" "}
            <Link href="/login" className="text-cyan-500 hover:text-black transition ml-1 underline underline-offset-4">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}