"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { PostCard } from "@/components/features/posts/PostCard";
import { Header } from "@/components/layout/Header";
import { useAuth } from "@/contexts/AuthContext";
import { Post, postsApi } from "@/lib/api";
import { Footprints, Trophy, Users } from "lucide-react";

export default function LandingPage() {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const [samplePosts, setSamplePosts] = useState<Post[]>([]);

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.push("/timeline");
    }
  }, [isAuthenticated, isLoading, router]);

  useEffect(() => {
    // サンプル投稿を取得
    postsApi.getTimeline({ limit: 3 }).then((res) => {
      if (res.success && res.data) {
        setSamplePosts(res.data.posts);
      }
    });
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Header />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-50 via-white to-emerald-50">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiMxMGI5ODEiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-50" />
        <div className="max-w-4xl mx-auto px-4 py-20 md:py-32 relative">
          <div className="text-center">
            <span className="text-6xl md:text-8xl mb-6 block">🚶</span>
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
              歩いた分だけ、
              <br />
              <span className="text-emerald-600">記録が残る</span>
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
              StepLogは、歩数に応じて投稿できる新しいライフログSNS。
              <br />
              歩くほど、あなたの物語は彩られます。
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/signup">
                <Button size="lg" className="w-full sm:w-auto">
                  今すぐはじめる
                </Button>
              </Link>
              <Link href="/login">
                <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                  ログイン
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
            StepLogの特徴
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center p-6">
              <div className="w-16 h-16 mx-auto mb-4 bg-emerald-100 rounded-2xl flex items-center justify-center">
                <Footprints className="w-8 h-8 text-emerald-600" />
              </div>
              <h3 className="text-xl font-bold mb-2">歩数で投稿権を獲得</h3>
              <p className="text-gray-600">
                1,000歩ごとに1つの投稿スロットが解放。歩くほど、たくさん記録を残せます。
              </p>
            </div>
            <div className="text-center p-6">
              <div className="w-16 h-16 mx-auto mb-4 bg-blue-100 rounded-2xl flex items-center justify-center">
                <Trophy className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-bold mb-2">ポイント&レーティング</h3>
              <p className="text-gray-600">
                歩数と投稿でポイントを獲得。レーティングが上がると特別なバッジがもらえます。
              </p>
            </div>
            <div className="text-center p-6">
              <div className="w-16 h-16 mx-auto mb-4 bg-purple-100 rounded-2xl flex items-center justify-center">
                <Users className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="text-xl font-bold mb-2">仲間と励まし合う</h3>
              <p className="text-gray-600">
                他のユーザーの投稿にリアクション。応援し合いながら、健康的な習慣を続けましょう。
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Sample Timeline Section */}
      {samplePosts.length > 0 && (
        <section className="py-20 bg-gray-50">
          <div className="max-w-2xl mx-auto px-4">
            <h2 className="text-3xl font-bold text-center text-gray-900 mb-4">
              みんなの歩み
            </h2>
            <p className="text-center text-gray-600 mb-8">
              StepLogで記録されているライフログをご覧ください
            </p>
            <div className="space-y-4">
              {samplePosts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
            <div className="text-center mt-8">
              <Link href="/signup">
                <Button size="lg">あなたも参加する</Button>
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-8">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <p className="flex items-center justify-center gap-2 text-white font-bold mb-2">
            <span>🚶</span> StepLog
          </p>
          <p className="text-sm">歩いた分だけ、記録が残る</p>
        </div>
      </footer>
    </div>
  );
}
