"use client";

import { useState } from "react";
import ProductForm from "./ProductForm";
import ProductList from "./productList"; // Giả định bạn đã tạo file này

export default function AdminProductsPage() {
  // 'create' là mặc định, 'list' là danh sách
  const [activeTab, setActiveTab] = useState<"create" | "list">("list");

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white p-8">
      {/* 1. Header & Navigation Tab */}
      <div className="max-w-6xl mx-auto mb-10">
        <div className="flex items-center gap-8 border-b border-gray-800 pb-4">
     
          <button
            onClick={() => setActiveTab("list")}
            className={`text-xl font-medium transition-all ${
              activeTab === "list" 
              ? "text-blue-500 border-b-2 border-blue-500 pb-4 -mb-[18px]" 
              : "text-gray-500 hover:text-gray-300"
            }`}
          >
            Danh sách sản phẩm
          </button>

               <button
            onClick={() => setActiveTab("create")}
            className={`text-xl font-medium transition-all ${
              activeTab === "create" 
              ? "text-blue-500 border-b-2 border-blue-500 pb-4 -mb-[18px]" 
              : "text-gray-500 hover:text-gray-300"
            }`}
          >
            Tạo sản phẩm
          </button>
          
        </div>
      </div>

      {/* 2. Nội dung hiển thị thay đổi theo Tab */}
      <div className="max-w-6xl mx-auto">
        {activeTab === "create" ? (
          <div className="animate-in fade-in duration-500">
            <ProductForm />
          </div>
        ) : (
          <div className="animate-in fade-in duration-500">
            <ProductList onEditClick={() => setActiveTab("create")} />
          </div>
        )}
      </div>
    </div>
  );
}