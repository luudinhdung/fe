// context/UserContext.tsx
import { createContext, useContext, useState, ReactNode, useEffect } from "react";
import axios from "axios";
import { API_URL } from "@/lib/api";

type User = {
  id: number;
  email: string;
  name: string;
  role: "user" | "admin";
  avatarUrl?: string;
  address?: string;
  telephone?: string;
} | null;

type UserContextType = {
  user: User;
  setUser: (user: User) => void;
  loading: boolean;
};

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User>(null);
  const [loading, setLoading] = useState(true);

  // ✅ lấy user
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await axios.get(`${API_URL}/users/me`, {
          withCredentials: true,
        });
        setUser(res.data);
      } catch (err) {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, []);

  // ✅ TRACK VIEW (chỉ user)
useEffect(() => {
  if (loading) return;

  if (user?.role === "admin") return;

  // ✅ còn lại đều tính (guest + user)
  fetch(`${API_URL}/analytics/view`, {
    method: "POST",
    credentials: "include",
  });
}, [user, loading]);

  return (
    <UserContext.Provider value={{ user, setUser, loading }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) throw new Error("useUser must be used inside UserProvider");
  return context;
};