# StepLog 実装タスクリスト

## 概要

本ドキュメントでは、StepLog PoC版の実装タスクを段階的に整理します。  
**実装方針**: Next.js でフロントエンドとバックエンド（API Routes）を統合して構築します。

---

## Phase 1: プロジェクトセットアップ ✅

### 1.1 Next.js プロジェクト初期化 ✅
- [x] Next.js プロジェクト作成（App Router）
- [x] TypeScript + Tailwind CSS 設定
- [x] 追加パッケージインストール
  - Prisma + @prisma/client
  - bcryptjs + jose (JWT)
  - zod + react-hook-form
  - lucide-react
  - date-fns
- [x] 基本的なディレクトリ構造の作成
- [x] 動作確認（開発サーバー起動）

---

## Phase 2: データベース実装 ✅

### 2.1 Prisma + SQLite セットアップ ✅
- [x] Prisma 初期化
- [x] SQLite データソース設定
- [x] Prismaスキーマ定義（schema.prisma）
- [x] マイグレーション実行
- [x] Prisma Client 生成

### 2.2 データモデル定義 ✅
- [x] User モデル
- [x] Post モデル
- [x] Reaction モデル
- [x] DailySteps モデル
- [x] UserStats モデル
- [x] AppConfig モデル

---

## Phase 3: 設定管理システム実装 ✅

### 3.1 設定マネージャー ✅
- [x] `lib/config.ts` - 設定読み込み・キャッシュ
- [x] 初期設定値の定義
- [x] スロット計算ロジック
- [x] ポイント計算ロジック
- [x] レーティング計算ロジック

---

## Phase 4: API実装（Next.js API Routes） ✅

### 4.1 認証API ✅
- [x] `app/api/auth/signup/route.ts` - POST /auth/signup
- [x] `app/api/auth/login/route.ts` - POST /auth/login
- [x] `app/api/auth/logout/route.ts` - POST /auth/logout
- [x] `app/api/auth/me/route.ts` - GET /auth/me
- [x] `lib/auth.ts` - JWT生成・検証、Cookie管理
- [x] パスワードハッシュ化（bcryptjs）

### 4.2 歩数API ✅
- [x] `app/api/steps/today/route.ts`
  - [x] GET /steps/today
  - [x] POST /steps/today
  - [x] PUT /steps/today

### 4.3 投稿API ✅
- [x] `app/api/posts/route.ts` - GET /posts, POST /posts
- [x] `app/api/posts/[id]/route.ts` - GET /posts/:id, DELETE /posts/:id

### 4.4 リアクションAPI ✅
- [x] `app/api/posts/[id]/reactions/route.ts`
  - [x] POST /posts/:id/reactions
  - [x] DELETE /posts/:id/reactions?type=:type

### 4.5 ユーザーAPI ✅
- [x] `app/api/users/[username]/route.ts` - GET /users/:username

---

## Phase 5: フロントエンド実装 ✅

### 5.1 共通コンポーネント ✅
- [x] `components/ui/Button.tsx`
- [x] `components/ui/Input.tsx`
- [x] `components/ui/Card.tsx`
- [x] `components/ui/Avatar.tsx`
- [x] `components/ui/Badge.tsx`
- [x] `components/layout/Header.tsx`

### 5.2 認証機能 ✅
- [x] `app/(auth)/login/page.tsx` - ログイン画面
- [x] `app/(auth)/signup/page.tsx` - サインアップ画面
- [x] `contexts/AuthContext.tsx` - 認証状態管理
- [x] `lib/api.ts` - APIクライアント

### 5.3 メイン画面 ✅
- [x] `app/(main)/timeline/page.tsx` - タイムライン
- [x] `app/(main)/post/new/page.tsx` - 投稿作成
- [x] `components/features/posts/PostCard.tsx`
- [x] `components/features/steps/StepStatusCard.tsx`

### 5.4 歩数機能 ✅
- [x] `app/(main)/steps/page.tsx` - 歩数入力

### 5.5 プロフィール機能 ✅
- [x] `app/(main)/profile/[username]/page.tsx` - プロフィール

### 5.6 ランディングページ ✅
- [x] `app/page.tsx` - ランディング
- [x] Hero セクション
- [x] Feature セクション
- [x] Timeline プレビュー

---

## Phase 6: サンプルデータ投入 ✅

### 6.1 シードスクリプト ✅
- [x] `scripts/seed.ts` - シード実行スクリプト
- [x] 15名のユーザー作成
- [x] 36件の投稿作成
- [x] 164件のリアクション作成
- [x] 今日の歩数データ作成

### 6.2 シード実行 ✅
- [x] マイグレーション実行
- [x] シードデータ投入
- [x] 動作確認

---

## Phase 7: 統合テスト・調整 ✅

### 7.1 基本動作確認 ✅
- [x] ユーザー登録フロー
- [x] ログイン/ログアウト
- [x] 歩数入力 → 投稿作成
- [x] リアクション
- [x] プロフィール表示

### 7.2 ビルド確認 ✅
- [x] TypeScript コンパイル確認
- [x] 本番ビルド成功確認

---

## 完了条件 ✅

- [x] 全Phase完了
- [x] サンプルデータでのデモ動作確認
- [x] 主要フローの動作確認
  - 新規登録 → 歩数入力 → 投稿 → リアクション
- [x] ドキュメント最終確認

---

## 実装済み機能

### 認証
- ✅ ユーザー登録（username, displayName, email, password）
- ✅ ログイン（email + password）
- ✅ JWT Cookie認証
- ✅ ログアウト

### 歩数管理
- ✅ 今日の歩数入力（手入力）
- ✅ スロット自動計算（1,000歩 = 1スロット）
- ✅ ポイント自動計算

### 投稿
- ✅ 投稿作成（スロット消費）
- ✅ タイムライン表示（認証不要）
- ✅ 投稿削除（自分のみ）

### リアクション
- ✅ リアクション追加（like, cheer, cool, cute）
- ✅ リアクション削除
- ✅ ポイント付与

### プロフィール
- ✅ プロフィール表示（usernameベース）
- ✅ 統計情報表示

### その他
- ✅ レーティング自動計算
- ✅ サンプルデータ（15ユーザー、36投稿、164リアクション）

---

## 備考

- 各タスク完了時は必ずビルド・動作確認を行う
- エラーが発生した場合は1つずつ確実に修正する
- 設計ドキュメントと実装の乖離がないか確認する
- 不明点があれば設計ドキュメントを参照する
