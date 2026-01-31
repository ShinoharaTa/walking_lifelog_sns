"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { Header } from "@/components/layout/Header";
import { useAuth } from "@/contexts/AuthContext";

const loginSchema = z.object({
  email: z.string().email("有効なメールアドレスを入力してください"),
  password: z.string().min(1, "パスワードを入力してください"),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "demo@example.com",
      password: "123456789qwertyuio",
    },
  });

  const onSubmit = async (data: LoginForm) => {
    setError("");
    setIsLoading(true);

    try {
      const result = await login(data.email, data.password);
      if (result.success) {
        router.push("/timeline");
      } else {
        setError(result.error || "ログインに失敗しました");
      }
    } catch {
      setError("エラーが発生しました");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="max-w-md mx-auto px-4 py-12">
        {/* デモモード通知 */}
        <div className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white p-4 rounded-xl mb-6 shadow-lg">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🎮</span>
            <div>
              <p className="font-bold">デモモード</p>
              <p className="text-sm opacity-90">
                任意のメールアドレスとパスワードでログインできます
              </p>
            </div>
          </div>
        </div>

        <Card className="p-8">
          <div className="text-center mb-8">
            <span className="text-4xl mb-4 block">🚶</span>
            <h1 className="text-2xl font-bold text-gray-900">StepLog</h1>
            <p className="text-gray-600 mt-2">歩いた分だけ、記録が残る</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {error && (
              <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            <Input
              id="email"
              type="email"
              label="メールアドレス"
              placeholder="mail@example.com"
              error={errors.email?.message}
              {...register("email")}
            />

            <Input
              id="password"
              type="password"
              label="パスワード"
              placeholder="••••••••"
              error={errors.password?.message}
              {...register("password")}
            />

            <Button
              type="submit"
              className="w-full"
              isLoading={isLoading}
            >
              ログイン
            </Button>
          </form>

          <div className="mt-6 pt-6 border-t border-gray-200">
            <p className="text-center text-gray-500 text-sm">
              💡 入力内容に関係なく、デモユーザーとしてログインします
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}
