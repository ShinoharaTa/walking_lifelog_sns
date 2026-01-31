"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

// デモモード: サインアップ画面はログイン画面にリダイレクト
export default function SignupPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/login");
  }, [router]);

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <span className="text-4xl mb-4 block animate-bounce">🚶</span>
        <p className="text-gray-600">ログイン画面に移動中...</p>
      </div>
    </div>
  );
}
