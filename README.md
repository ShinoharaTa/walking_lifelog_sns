# StepLog

**「歩いた分だけ、記録が残る」** - 歩数連動型ライフログSNS

## 概要

StepLogは、歩数に応じて投稿できる回数が変わるユニークなSNSアプリケーションです。  
「もっと記録を残したいから歩く」という動機付けにより、健康的な生活習慣をサポートします。

## 主な機能

### 🚶 歩数連動の投稿システム
- 歩数に応じて「スロット」を獲得
- 1,000歩ごとに1つの投稿枠が解放
- 1日最大20スロットまで獲得可能

### 📝 ライフログ
- テキストで日々の記録を残す
- 投稿時の歩数が記録される
- プロフィールで投稿履歴を確認

### 🏆 ポイント & レーティング
- 歩数、投稿、リアクションでポイント獲得
- ポイントに応じてレーティングが上昇
- 「散歩人」→「旅人」→「冒険家」→「鉄脚の聖者」→「レジェンド」

### ❤️ リアクション
- 他のユーザーの投稿に「いいね」「応援」などのリアクション
- リアクションでもポイント獲得

## 技術スタック

| 領域 | 技術 |
|------|------|
| フレームワーク | Next.js 16 (App Router) |
| 言語 | TypeScript |
| スタイリング | Tailwind CSS 4 |
| ORM | Prisma 7 |
| データベース | SQLite (LibSQL) |
| 認証 | JWT (jose) |
| バリデーション | Zod 4 |

## プロジェクト構成

```
vibecoding/
├── docs/                    # 設計ドキュメント
│   ├── architecture.md      # アーキテクチャ設計
│   ├── data-model.md        # データモデル設計
│   ├── api-design.md        # API設計
│   ├── business-logic.md    # ビジネスロジック設計
│   ├── ui-design.md         # UI/UX設計
│   └── sample-data.md       # サンプルデータ設計
├── prisma/
│   ├── schema.prisma        # Prismaスキーマ
│   ├── migrations/          # マイグレーション
│   └── dev.db               # SQLiteデータベース
├── scripts/
│   └── seed.ts              # シードスクリプト
├── src/
│   ├── app/                 # Next.js App Router
│   │   ├── (auth)/          # 認証ページ
│   │   ├── (main)/          # メインページ
│   │   └── api/             # API Routes
│   ├── components/          # Reactコンポーネント
│   ├── contexts/            # Reactコンテキスト
│   └── lib/                 # ユーティリティ
├── todos.md                 # 実装タスクリスト
└── README.md
```

## セットアップ

### 前提条件

- Node.js 20+
- pnpm

### インストール

```bash
# 依存関係のインストール
pnpm install

# データベースのマイグレーション
npx prisma migrate dev

# サンプルデータの投入
pnpm tsx scripts/seed.ts
```

### 開発サーバーの起動

```bash
pnpm dev
```

http://localhost:3000 でアプリケーションにアクセスできます。

## テスト用アカウント

サンプルデータを投入すると、以下のテストアカウントでログインできます：

| メールアドレス | パスワード | レーティング |
|---------------|-----------|-------------|
| haruki@example.com | password123 | レジェンド 👑 |
| yuki@example.com | password123 | 鉄脚の聖者 🦿 |
| taro@example.com | password123 | 冒険家 ⛰️ |
| sakura@example.com | password123 | 冒険家 ⛰️ |

## 設計ドキュメント

詳細な設計情報は `docs/` ディレクトリを参照してください：

- [アーキテクチャ設計](docs/architecture.md)
- [データモデル設計](docs/data-model.md)
- [API設計](docs/api-design.md)
- [ビジネスロジック設計](docs/business-logic.md)
- [UI/UX設計](docs/ui-design.md)
- [サンプルデータ設計](docs/sample-data.md)

## 設定変更

歩数制限やポイント計算式は、データベースの `app_config` テーブルで管理されており、運用中に変更可能です。

| 設定キー | デフォルト値 | 説明 |
|---------|-------------|------|
| `steps_per_slot` | 1000 | 1スロット獲得に必要な歩数 |
| `max_slots_per_day` | 20 | 1日あたりの最大スロット数 |
| `points_per_step` | 0.1 | 1歩あたりの基本ポイント |
| `points_per_post` | 50 | 1投稿あたりのポイント |

## 画面構成

| パス | 画面 | 説明 |
|------|------|------|
| `/` | ランディング | サービス紹介 |
| `/login` | ログイン | ログインフォーム |
| `/signup` | サインアップ | 新規登録フォーム |
| `/timeline` | タイムライン | 投稿一覧（メイン画面） |
| `/steps` | 歩数入力 | 今日の歩数を入力 |
| `/post/new` | 投稿作成 | 新規投稿フォーム |
| `/profile/[username]` | プロフィール | ユーザープロフィール |

## 将来の拡張予定

- [ ] モバイルアプリ（React Native）
- [ ] 歩数自動取得（HealthKit / Google Fit連携）
- [ ] Nostrプロトコル統合（分散型SNS対応）
- [ ] 連続ログインボーナス
- [ ] 歩数チャレンジ機能
- [ ] 画像投稿機能

## ライセンス

MIT License

## 作者

StepLog Team
