"use client";
import "./globals.css";
import { UserProvider } from "./context/Usercontext";
import ChatWidget from "./components/ChatWidget";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <UserProvider>
          {children}
          <ChatWidget />
        </UserProvider>
      </body>
    </html>
  );
}