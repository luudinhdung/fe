"use client";

import { useState, useEffect, useRef } from "react";
import { MessageCircle, X, Send, User, Headset, Image as ImageIcon, Loader2, Plus } from "lucide-react";
import socket from "@/lib/socket";
import axios from "axios";
import { API_URL, uploadUrl } from "@/lib/api";
import { useUser } from "@/app/context/Usercontext";

export default function ChatWidget() {
  const { user } = useUser();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [previewImages, setPreviewImages] = useState<string[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  const ADMIN_ID = 2; // Admin ID thực tế là 2

  useEffect(() => {
    if (isOpen && user) {
      fetchMessages();
      socket.emit("join_chat", user.id);
    }
  }, [isOpen, user]);

  useEffect(() => {
    const handleMessage = (msg: any) => {
      setMessages((prev) => [...prev, msg]);
    };

    socket.on("receive_message", handleMessage);
    return () => {
      socket.off("receive_message", handleMessage);
    };
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const fetchMessages = async () => {
    try {
      const res = await axios.get(`${API_URL}/chat/${ADMIN_ID}`, { withCredentials: true });
      setMessages(res.data);
    } catch (err) {
      console.error("Fetch messages error:", err);
    }
  };

  const sendMessage = () => {
    if ((!input.trim() && previewImages.length === 0) || !user) return;

    const data = {
      senderId: user.id,
      receiverId: ADMIN_ID,
      content: input,
      imageUrl: previewImages,
    };

    socket.emit("send_message", data);
    setInput("");
    setPreviewImages([]);
  };

  const handlePaste = async (e: React.ClipboardEvent) => {
    const items = e.clipboardData.items;
    const files: File[] = [];
    for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf("image") !== -1) {
            const file = items[i].getAsFile();
            if (file) files.push(file);
        }
    }
    if (files.length > 0) {
        uploadImages(files);
    }
  };

  const uploadImages = async (files: File[]) => {
    try {
      setIsUploading(true);
      const formData = new FormData();
      files.forEach(file => formData.append("images", file));

      const res = await axios.post(`${API_URL}/chat/upload`, formData, {
        withCredentials: true,
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (res.data.imageUrls) {
        setPreviewImages(prev => [...prev, ...res.data.imageUrls]);
      }
    } catch (err) {
      console.error("Upload error:", err);
    } finally {
      setIsUploading(false);
    }
  };

  const removePreview = (index: number) => {
    setPreviewImages(prev => prev.filter((_, i) => i !== index));
  };

  if (!user || user.role === "admin") return null;

  return (
    <div className="fixed bottom-6 right-6 z-[9999] flex flex-col items-end font-sans">
      {/* CHAT WINDOW */}
      {isOpen && (
        <div className="bg-white w-[380px] h-[600px] rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.15)] flex flex-col overflow-hidden border border-gray-100 mb-6 animate-in slide-in-from-bottom-10 duration-500">
          {/* HEADER */}
          <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-8 text-white relative overflow-hidden shrink-0">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl"></div>
            <div className="relative z-10 flex justify-between items-start">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/30">
                    <Headset size={28} className="text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-black tracking-tight leading-none mb-1">Stella Support</h3>
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
                        <p className="text-[10px] uppercase font-bold tracking-widest text-blue-100">Đang trực tuyến</p>
                    </div>
                  </div>
                </div>
                <button 
                    onClick={() => setIsOpen(false)} 
                    className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-xl flex items-center justify-center transition-all active:scale-90"
                >
                  <X size={20} />
                </button>
            </div>
          </div>

          {/* MESSAGES */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#F8F9FB] custom-scrollbar">
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.senderId === user.id ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[85%] group`}>
                    <div className={`p-4 rounded-2xl text-sm shadow-sm transition-all hover:shadow-md ${
                      msg.senderId === user.id 
                        ? "bg-blue-600 text-white rounded-br-none" 
                        : "bg-white text-gray-800 border border-gray-100 rounded-bl-none"
                    }`}>
                      {msg.imageUrl && msg.imageUrl.length > 0 && (
                          <div className={`grid gap-2 mb-3 ${msg.imageUrl.length > 1 ? "grid-cols-2" : "grid-cols-1"}`}>
                              {msg.imageUrl.map((img: string, i: number) => (
                                  <img 
                                    key={i}
                                    src={uploadUrl(img)} 
                                    className="w-full aspect-square object-cover rounded-xl cursor-pointer"
                                    onClick={() => window.open(uploadUrl(img), "_blank")}
                                />
                              ))}
                          </div>
                      )}
                      {msg.content}
                    </div>
                </div>
              </div>
            ))}
            {isUploading && (
                <div className="flex justify-start">
                    <div className="bg-white border border-gray-100 p-3 rounded-2xl flex items-center gap-2 shadow-sm">
                        <Loader2 size={14} className="animate-spin text-blue-600" />
                        <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Đang tải...</span>
                    </div>
                </div>
            )}
          </div>

          {/* INPUT AREA */}
          <div className="p-6 bg-white border-t border-gray-100 shrink-0">
            {/* PREVIEW GRID */}
            {previewImages.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4 p-2 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                    {previewImages.map((img, i) => (
                        <div key={i} className="relative w-14 h-14">
                            <img src={uploadUrl(img)} className="w-full h-full object-cover rounded-lg" />
                            <button 
                                onClick={() => removePreview(i)}
                                className="absolute -top-1.5 -right-1.5 bg-red-500 text-white w-4 h-4 rounded-full flex items-center justify-center shadow-md"
                            >
                                <X size={10} />
                            </button>
                        </div>
                    ))}
                    <label className="w-14 h-14 border-2 border-dashed border-gray-200 rounded-lg flex items-center justify-center text-gray-300 hover:text-blue-500 hover:border-blue-200 cursor-pointer transition-all">
                        <input 
                            type="file" 
                            className="hidden" 
                            accept="image/*" 
                            multiple
                            onChange={(e) => e.target.files && uploadImages(Array.from(e.target.files))}
                        />
                        <Plus size={16} />
                    </label>
                </div>
            )}

            <div className="flex gap-3 bg-gray-50 p-2 rounded-2xl border border-transparent focus-within:border-blue-500/20 focus-within:bg-white focus-within:ring-4 ring-blue-500/5 transition-all relative">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && sendMessage()}
                  onPaste={handlePaste}
                  placeholder={previewImages.length > 0 ? "Thêm lời nhắn..." : "Viết tin nhắn..."}
                  className="flex-1 bg-transparent p-3 text-sm outline-none placeholder:text-gray-400 pr-10"
                />
                <label className="absolute right-16 top-1/2 -translate-y-1/2 cursor-pointer text-gray-400 hover:text-blue-600 transition-colors">
                    <input 
                        type="file" 
                        className="hidden" 
                        accept="image/*" 
                        multiple
                        onChange={(e) => e.target.files && uploadImages(Array.from(e.target.files))}
                    />
                    <ImageIcon size={18} />
                </label>
                <button 
                    onClick={sendMessage}
                    disabled={isUploading}
                    className="bg-blue-600 text-white w-12 h-12 rounded-xl flex items-center justify-center hover:bg-indigo-600 transition-all shadow-lg shadow-blue-500/20 active:scale-90 disabled:opacity-50"
                >
                  <Send size={18} />
                </button>
            </div>
          </div>
        </div>
      )}

      {/* FLOATING BUTTON */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`w-16 h-16 rounded-[1.5rem] flex items-center justify-center shadow-[0_15px_30px_rgba(37,99,235,0.3)] transition-all duration-500 hover:scale-110 active:scale-90 group relative ${
            isOpen ? "bg-white text-gray-900 rotate-90" : "bg-blue-600 text-white"
        }`}
      >
        {isOpen ? <X size={28} /> : <MessageCircle size={28} />}
      </button>

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #E5E7EB;
          border-radius: 10px;
        }
      `}</style>
    </div>
  );
}
