"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, Settings, User, Trophy, Home, PenSquare, Footprints } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { useState } from "react";
import { cn } from "@/lib/utils";

export function Header() {
  const { user, isAuthenticated, logout } = useAuth();
  const router = useRouter();
  const [showMenu, setShowMenu] = useState(false);

  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  return (
    <header className="sticky top-0 z-50 glass border-b border-gray-200/50 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* ロゴ */}
        <Link
          href={isAuthenticated ? "/timeline" : "/"}
          className="flex items-center gap-2.5 group"
        >
          <div className="w-9 h-9 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-xl flex items-center justify-center shadow-md group-hover:shadow-lg group-hover:scale-105 transition-all">
            <Footprints className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-xl text-gray-900 hidden sm:block">
            Step<span className="text-gradient-primary">Log</span>
          </span>
        </Link>

        {/* ナビゲーション */}
        {isAuthenticated ? (
          <div className="flex items-center gap-1 sm:gap-2">
            {/* デスクトップナビ */}
            <nav className="hidden sm:flex items-center gap-1">
              <NavLink href="/timeline" icon={Home}>
                タイムライン
              </NavLink>
              <NavLink href="/ranking" icon={Trophy}>
                ランキング
              </NavLink>
            </nav>

            {/* 投稿ボタン */}
            <Link href="/post/new">
              <Button className="gap-2 hidden sm:flex">
                <PenSquare className="w-4 h-4" />
                投稿する
              </Button>
              {/* モバイル用 FAB風ボタン */}
              <div className="sm:hidden w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-xl flex items-center justify-center shadow-lg">
                <PenSquare className="w-5 h-5 text-white" />
              </div>
            </Link>

            {/* ユーザーメニュー */}
            <div className="relative ml-2">
              <button
                onClick={() => setShowMenu(!showMenu)}
                className={cn(
                  "flex items-center gap-2 p-1.5 rounded-full transition-all",
                  showMenu ? "bg-gray-100 ring-2 ring-emerald-400" : "hover:bg-gray-100"
                )}
              >
                <Avatar
                  src={user?.avatarUrl}
                  alt={user?.displayName}
                  size="sm"
                />
              </button>

              {showMenu && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setShowMenu(false)}
                  />
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 z-50 overflow-hidden">
                    {/* ユーザー情報 */}
                    <div className="px-4 py-3 border-b border-gray-100">
                      <p className="font-semibold text-gray-900 truncate">{user?.displayName}</p>
                      <p className="text-sm text-gray-500 truncate">@{user?.username}</p>
                    </div>

                    {/* モバイル用ナビ */}
                    <div className="sm:hidden py-1 border-b border-gray-100">
                      <MenuLink
                        href="/timeline"
                        icon={Home}
                        onClick={() => setShowMenu(false)}
                      >
                        タイムライン
                      </MenuLink>
                      <MenuLink
                        href="/ranking"
                        icon={Trophy}
                        onClick={() => setShowMenu(false)}
                      >
                        ランキング
                      </MenuLink>
                    </div>

                    <div className="py-1">
                      <MenuLink
                        href={`/profile/${user?.username}`}
                        icon={User}
                        onClick={() => setShowMenu(false)}
                      >
                        プロフィール
                      </MenuLink>
                      <MenuLink
                        href="/steps"
                        icon={Footprints}
                        onClick={() => setShowMenu(false)}
                      >
                        歩数を入力
                      </MenuLink>
                      <MenuLink
                        href="/settings"
                        icon={Settings}
                        onClick={() => setShowMenu(false)}
                      >
                        設定
                      </MenuLink>
                    </div>

                    <div className="border-t border-gray-100 pt-1 mt-1">
                      <button
                        onClick={handleLogout}
                        className="flex items-center gap-3 px-4 py-2.5 text-red-600 hover:bg-red-50 w-full text-left transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        <span className="font-medium">ログアウト</span>
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Link href="/login">
              <Button variant="ghost">ログイン</Button>
            </Link>
            <Link href="/signup">
              <Button>新規登録</Button>
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}

function NavLink({
  href,
  icon: Icon,
  children,
}: {
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-2 px-4 py-2 rounded-xl text-gray-600 hover:text-gray-900 hover:bg-gray-100 font-medium transition-all"
    >
      <Icon className="w-4 h-4" />
      <span>{children}</span>
    </Link>
  );
}

function MenuLink({
  href,
  icon: Icon,
  onClick,
  children,
}: {
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  onClick?: () => void;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 px-4 py-2.5 text-gray-700 hover:bg-gray-50 transition-colors"
      onClick={onClick}
    >
      <Icon className="w-4 h-4 text-gray-500" />
      <span className="font-medium">{children}</span>
    </Link>
  );
}
