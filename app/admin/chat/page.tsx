"use client";

import { useState, useEffect, useRef } from "react";
import axios from "axios";
import { API_URL, uploadUrl } from "@/lib/api";
import socket from "@/lib/socket";
import { useUser } from "@/app/context/Usercontext";
import { Send, User, Search, MessageSquare, MoreVertical, Image as ImageIcon, Loader2, X, Plus } from "lucide-react";

export default function AdminChatPage() {
  const { user } = useUser();
  const [contacts, setContacts] = useState<any[]>([]);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [previewImages, setPreviewImages] = useState<string[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (user && user.role === "admin") {
      fetchContacts();
      socket.emit("join_chat", user.id);
    }
  }, [user]);

  useEffect(() => {
    const handleMessage = (msg: any) => {
        if (selectedUser && (msg.senderId === selectedUser.id || msg.receiverId === selectedUser.id)) {
            setMessages((prev) => [...prev, msg]);
        }
        fetchContacts();
    };

    const handleNewMessageSignal = () => {
        fetchContacts();
    };

    socket.on("receive_message", handleMessage);
    socket.on("admin_new_message", handleNewMessageSignal);

    return () => {
      socket.off("receive_message", handleMessage);
      socket.off("admin_new_message", handleNewMessageSignal);
    };
  }, [selectedUser]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const fetchContacts = async () => {
    try {
      const res = await axios.get(`${API_URL}/chat/admin/contacts`, { withCredentials: true });
      setContacts(res.data);
    } catch (err) {
      console.error("Fetch contacts error:", err);
    }
  };

  const fetchMessages = async (otherUserId: number) => {
    try {
      const res = await axios.get(`${API_URL}/chat/${otherUserId}`, { withCredentials: true });
      setMessages(res.data);
    } catch (err) {
      console.error("Fetch messages error:", err);
    }
  };

  const selectContact = (contact: any) => {
    setSelectedUser(contact);
    setPreviewImages([]);
    fetchMessages(contact.id);
  };

  const sendMessage = () => {
    if ((!input.trim() && previewImages.length === 0) || !user || !selectedUser) return;

    const data = {
      senderId: user.id,
      receiverId: selectedUser.id,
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

  if (!user || user.role !== "admin") {
    return <div className="p-10 text-white">Access Denied</div>;
  }

  return (
    <div className="flex bg-white rounded-[2rem] shadow-2xl overflow-hidden border border-gray-100 h-[calc(100vh-180px)] animate-in fade-in zoom-in-95 duration-500">
      {/* SIDEBAR - CONTACTS */}
      <div className="w-[320px] bg-white flex flex-col border-r border-gray-50 shrink-0">
        <div className="p-6 border-b border-gray-50">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-xl font-black tracking-tight text-gray-900">Stella <span className="text-blue-600">Chat</span></h1>
            <MessageSquare size={18} className="text-blue-600" />
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
            <input 
                placeholder="Tìm khách hàng..." 
                className="w-full bg-gray-50 p-3 pl-10 rounded-xl text-xs outline-none focus:ring-2 ring-blue-500/10 transition-all border border-transparent"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-1 custom-scrollbar">
          {contacts.map((contact) => (
            <button
              key={contact.id}
              onClick={() => selectContact(contact)}
              className={`w-full flex items-center gap-3 p-3 rounded-2xl transition-all ${
                selectedUser?.id === contact.id 
                    ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20" 
                    : "hover:bg-gray-50"
              }`}
            >
              <div className="w-10 h-10 rounded-xl bg-gray-100 overflow-hidden shrink-0 border-2 border-white shadow-sm">
                {contact.avatarUrl ? (
                    <img 
                        src={contact.avatarUrl.startsWith("http") ? contact.avatarUrl : uploadUrl(contact.avatarUrl)} 
                        className="w-full h-full object-cover" 
                        onError={(e: any) => {
                            e.target.onerror = null;
                            e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(contact.name)}&background=random`;
                        }}
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gray-50">
                        <User size={16} className={selectedUser?.id === contact.id ? "text-blue-200" : "text-gray-400"} />
                    </div>
                )}
              </div>
              <div className="flex-1 text-left overflow-hidden">
                <p className={`font-bold text-xs truncate ${selectedUser?.id === contact.id ? "text-white" : "text-gray-900"}`}>{contact.name}</p>
                <p className={`text-[10px] truncate ${
                    selectedUser?.id === contact.id ? "text-blue-100" : "text-gray-500"
                }`}>
                    {contact.lastMessage || "Chưa có tin nhắn"}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* CHAT AREA */}
      <div className="flex-1 flex flex-col bg-gray-50/50 overflow-hidden">
        {selectedUser ? (
          <>
            {/* HEADER */}
            <div className="p-4 bg-white border-b border-gray-50 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white overflow-hidden shadow-md shadow-blue-600/20">
                    {selectedUser.avatarUrl ? (
                        <img 
                          src={selectedUser.avatarUrl.startsWith("http") ? selectedUser.avatarUrl : uploadUrl(selectedUser.avatarUrl)} 
                          className="w-full h-full object-cover" 
                          onError={(e: any) => {
                            e.target.onerror = null;
                            e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(selectedUser.name)}&background=random`;
                          }}
                        />
                    ) : (
                        <User size={20} />
                    )}
                </div>
                <div>
                    <h2 className="font-bold text-sm text-gray-900">{selectedUser.name}</h2>
                    <p className="text-[9px] text-green-500 font-bold uppercase tracking-wider">Đang trực tuyến</p>
                </div>
              </div>
              <MoreVertical size={18} className="text-gray-400 cursor-pointer" />
            </div>

            {/* MESSAGES */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
              {messages.map((msg, idx) => (
                <div key={idx} className={`flex ${msg.senderId === user.id ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[75%] group`}>
                    <div className={`p-4 px-5 rounded-2xl text-sm shadow-sm leading-relaxed ${
                        msg.senderId === user.id 
                            ? "bg-blue-600 text-white rounded-br-none" 
                            : "bg-white text-gray-800 rounded-bl-none border border-gray-100"
                    }`}>
                        {msg.imageUrl && msg.imageUrl.length > 0 && (
                            <div className={`grid gap-2 mb-3 ${msg.imageUrl.length > 1 ? "grid-cols-2" : "grid-cols-1"}`}>
                                {msg.imageUrl.map((img: string, i: number) => (
                                    <img 
                                        key={i}
                                        src={uploadUrl(img)} 
                                        className="w-full aspect-square object-cover rounded-xl cursor-pointer hover:opacity-90 transition shadow-sm border border-black/5"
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
                  <div className="flex justify-end">
                      <div className="bg-blue-50 p-3 rounded-2xl flex items-center gap-2 border border-blue-100">
                          <Loader2 size={14} className="animate-spin text-blue-600" />
                          <span className="text-[10px] text-blue-600 font-black uppercase tracking-widest">Đang tải ảnh...</span>
                      </div>
                  </div>
              )}
            </div>

            {/* INPUT AREA */}
            <div className="p-4 bg-white border-t border-gray-50 flex flex-col gap-4">
              {/* IMAGE PREVIEW GRID */}
              {previewImages.length > 0 && (
                  <div className="flex flex-wrap gap-3 p-2 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                      {previewImages.map((img, i) => (
                          <div key={i} className="relative group w-20 h-20">
                              <img 
                                src={uploadUrl(img)} 
                                className="w-full h-full object-cover rounded-xl border border-gray-200 shadow-sm" 
                              />
                              <button 
                                onClick={() => removePreview(i)}
                                className="absolute -top-1.5 -right-1.5 bg-red-500 text-white w-5 h-5 rounded-full flex items-center justify-center shadow-md hover:scale-110 transition active:scale-95"
                              >
                                  <X size={12} />
                              </button>
                          </div>
                      ))}
                      <label className="w-20 h-20 border-2 border-dashed border-gray-200 rounded-xl flex flex-col items-center justify-center text-gray-300 hover:text-blue-500 hover:border-blue-200 cursor-pointer transition-all">
                          <input 
                            type="file" 
                            className="hidden" 
                            accept="image/*" 
                            multiple
                            onChange={(e) => e.target.files && uploadImages(Array.from(e.target.files))}
                          />
                          <Plus size={20} />
                          <span className="text-[8px] font-bold mt-1 uppercase">Thêm</span>
                      </label>
                  </div>
              )}

              <div className="flex gap-3 items-center">
                <div className="flex-1 relative">
                    <input
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyPress={(e) => e.key === "Enter" && sendMessage()}
                        onPaste={handlePaste}
                        placeholder={previewImages.length > 0 ? `Gửi ${previewImages.length} ảnh kèm lời nhắn...` : "Nhập tin nhắn hoặc dán ảnh..."}
                        className="w-full bg-gray-100 p-4 rounded-xl text-sm font-medium text-gray-900 outline-none focus:bg-white focus:ring-2 ring-blue-500/10 transition-all border border-transparent placeholder:text-gray-400"
                    />
                    <div className="absolute right-4 top-1/2 -translate-y-1/2">
                        <label className="cursor-pointer text-gray-400 hover:text-blue-600 transition-colors">
                            <input 
                                type="file" 
                                className="hidden" 
                                accept="image/*" 
                                multiple
                                onChange={(e) => e.target.files && uploadImages(Array.from(e.target.files))}
                            />
                            <ImageIcon size={20} />
                        </label>
                    </div>
                </div>
                <button 
                    onClick={sendMessage}
                    disabled={isUploading}
                    className="bg-blue-600 text-white w-12 h-12 rounded-xl flex items-center justify-center hover:bg-blue-700 transition-all shadow-md shadow-blue-600/10 active:scale-90 shrink-0 disabled:opacity-50"
                >
                    <Send size={18} />
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-10">
            <div className="w-20 h-20 bg-white rounded-3xl shadow-xl flex items-center justify-center mb-4">
                <MessageSquare size={32} className="text-blue-600 opacity-20" />
            </div>
            <h2 className="text-lg font-black text-gray-900 mb-1">Tin nhắn Stella</h2>
            <p className="text-gray-400 text-[11px] max-w-[200px]">Chọn một khách hàng để bắt đầu trả lời tin nhắn.</p>
          </div>
        )}
      </div>

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #f1f1f1;
          border-radius: 10px;
        }
      `}</style>
    </div>
  );
}
