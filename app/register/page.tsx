"use client";

import { useState } from "react";
import axios from "axios";
import Link from "next/link";
import { useRouter } from "next/navigation";

// ✅ Define type
type FormType = {
  email: string;
  password: string;
  name: string;
  address: string;
  telephone: string;
  avatarUrl: string;
};

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState<FormType>({
    email: "",
    password: "",
    name: "",
    address: "",
    telephone: "",
    avatarUrl: "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const key = e.target.name as keyof FormType;
    setForm({ ...form, [key]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/auth/register`,
        form
      );
      alert("Đăng ký thành công! Hãy đăng nhập nhé.");
      router.push("/login");
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        const data = error.response?.data;
        if (data?.errors) {
          const messages = Object.values(data.errors).join("\n");
          alert(messages);
        } else {
          alert(data?.message || "Đăng ký thất bại");
        }
      } else {
        alert("Có lỗi xảy ra");
      }
    } finally {
      setLoading(false);
    }
  };

  const fields: {
    name: keyof FormType;
    label: string;
    placeholder: string;
    type: string;
  }[] = [
    { name: "name", label: "Full Name", placeholder: "Enter your name", type: "text" },
    { name: "email", label: "Email Address", placeholder: "name@example.com", type: "email" },
    { name: "password", label: "Password", placeholder: "Min 6 characters", type: "password" },
    { name: "address", label: "Address", placeholder: "City, Country", type: "text" },
    { name: "telephone", label: "Telephone", placeholder: "+84 ...", type: "text" },
    { name: "avatarUrl", label: "Avatar URL", placeholder: "https://...", type: "text" },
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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
            {fields.map((item) => (
              <div key={item.name} className={`space-y-1 ${item.name === 'avatarUrl' || item.name === 'address' ? 'md:col-span-2' : ''}`}>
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