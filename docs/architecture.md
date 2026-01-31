# StepLog アーキテクチャ設計（デモ版）

## 概要

StepLogは、歩数に応じて投稿制限が変動するライフログSNSアプリケーションです。  
本ドキュメントでは、システム全体のアーキテクチャを定義します。

## 技術スタック（デモ版）

| レイヤー | 技術 | 説明 |
|---------|------|------|
| フレームワーク | Next.js 16 (App Router) | React ベースの Web アプリケーション |
| API | Next.js API Routes | Route Handlers による REST API |
| ORM | Prisma 7 | 型安全なデータベースアクセス |
| データベース | SQLite (LibSQL) | 軽量で組み込み可能な RDB |
| 認証 | JWT (jose) | Cookie ベースの JWT 認証 |
| デモモード | DEMO_MODE | ログインはデモユーザーを返す |

## システムアーキテクチャ図

```mermaid
flowchart TB
    subgraph client [クライアント層]
        Browser[Webブラウザ]
    end

    subgraph app [Next.js アプリケーション]
        NextJS[Next.js App Router]
        Components[Reactコンポーネント]
        Hooks[カスタムフック]
        APIClient[APIクライアント]
        APIRoutes[API Routes]
        Handlers[Route Handlers]
        Services[ビジネスロジック]
        ConfigManager[設定管理]
    end

    subgraph data [データ層]
        SQLite[(SQLite DB)]
        Prisma[Prisma ORM]
        Migrations[マイグレーション]
        Seeds[シードデータ]
    end

    Browser --> NextJS
    NextJS --> Components
    Components --> Hooks
    Hooks --> APIClient
    APIClient -->|HTTP/JSON| APIRoutes
    APIRoutes --> Handlers
    Handlers --> Services
    Services --> ConfigManager
    Services --> Prisma
    Prisma --> SQLite
    Migrations --> SQLite
    Seeds --> SQLite
```

## レイヤードアーキテクチャ

### 1. プレゼンテーション層（Frontend）

フロントエンドは Next.js の App Router を使用し、以下の責務を持ちます：

- **ページレンダリング**: Server Components と Client Components の適切な使い分け
- **状態管理**: React Hooks を使用したローカル状態管理
- **API通信**: Fetch API を使用したバックエンドとの通信
- **UI/UX**: レスポンシブデザインとアクセシビリティ

### 2. API層（API Routes）

Next.js API Routes は以下の責務を持ちます：

- **リクエスト検証**: 入力データのバリデーション（Zod）
- **認証・認可**: JWT トークンの検証とアクセス制御（Cookie から取得）
- **レスポンス整形**: JSON レスポンスの構築

### 3. ビジネスロジック層（Services）

ビジネスロジックは以下の責務を持ちます：

- **歩数制限ロジック**: 歩数に応じた投稿権限の計算
- **ポイント計算**: ユーザーのポイント計算
- **レーティング計算**: ユーザーのレーティング更新
- **設定読み込み**: 動的な設定値の適用

### 4. データアクセス層（Prisma）

Prisma ORM は以下の責務を持ちます：

- **データ永続化**: SQLite へのデータ保存・取得
- **型安全性**: TypeScript との統合
- **マイグレーション**: スキーマの変更管理

## API通信フロー

```mermaid
sequenceDiagram
    participant Browser as ブラウザ
    participant NextJS as Next.js App Router
    participant APIRoute as API Route
    participant Service as Service層
    participant Prisma as Prisma ORM
    participant DB as SQLite

    Browser->>NextJS: ページリクエスト
    NextJS->>Browser: HTML/JS レスポンス

    Browser->>APIRoute: API リクエスト (Cookie)
    APIRoute->>APIRoute: JWT 検証 (デモは簡易)
    APIRoute->>Service: ビジネスロジック呼び出し
    Service->>Prisma: データ取得/更新
    Prisma->>DB: SQL 実行
    DB-->>Prisma: データ
    Prisma-->>Service: データ
    Service-->>APIRoute: 処理結果
    APIRoute-->>Browser: JSON レスポンス
```

## 設定管理の仕組み

歩数制限ロジックやポイント計算式は、設定として変更可能な設計にします。

```mermaid
flowchart LR
    subgraph config [設定管理]
        AppConfig[app_config テーブル]
        ConfigCache[メモリキャッシュ]
    end

    subgraph services [サービス層]
        StepLogic[歩数制限ロジック]
        PointCalc[ポイント計算]
        RatingCalc[レーティング計算]
    end

    AppConfig -->|起動時/更新時| ConfigCache
    ConfigCache --> StepLogic
    ConfigCache --> PointCalc
    ConfigCache --> RatingCalc
```

### 設定の種類

| 設定キー | 説明 | デフォルト値 |
|---------|------|-------------|
| `steps_per_slot` | 1スロット獲得に必要な歩数 | 1000 |
| `max_slots_per_day` | 1日あたりの最大スロット数 | 20 |
| `points_per_step` | 1歩あたりの基本ポイント | 0.1 |
| `points_per_post` | 1投稿あたりのポイント | 50 |
| `points_per_reaction_given` | リアクション送信時のポイント | 5 |
| `points_per_reaction_received` | リアクション受信時のポイント | 10 |
| `rating_tiers` | レーティング昇格閾値（JSON） | `{"walker":0,"traveler":1000,"adventurer":5000,"iron_legs":20000,"legend":100000}` |
| `max_content_length` | 投稿の最大文字数 | 280 |

## ディレクトリ構成（実装準拠）

```
vibecoding/
├── docs/                    # 設計ドキュメント
├── prisma/                  # Prisma設定
│   ├── schema.prisma        # スキーマ定義
│   ├── migrations/          # DBマイグレーション
│   └── dev.db               # SQLiteデータベース
├── scripts/                 # スクリプト
│   └── seed.ts              # サンプルデータ投入
├── src/
│   ├── app/                 # Next.js App Router
│   │   ├── (auth)/          # 認証関連ページ
│   │   │   ├── login/
│   │   │   └── signup/
│   │   ├── (main)/          # メインアプリページ
│   │   │   ├── timeline/
│   │   │   ├── post/new/
│   │   │   ├── steps/
│   │   │   └── profile/[username]/
│   │   ├── api/             # API Routes
│   │   │   ├── auth/
│   │   │   ├── posts/
│   │   │   ├── steps/
│   │   │   └── users/
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/           # Reactコンポーネント
│   │   ├── ui/              # 基礎UIコンポーネント
│   │   ├── features/        # 機能コンポーネント
│   │   └── layout/          # レイアウトコンポーネント
│   ├── contexts/            # Reactコンテキスト
│   │   └── AuthContext.tsx
│   └── lib/                 # ユーティリティ
│       ├── prisma.ts        # Prismaクライアント
│       ├── auth.ts          # 認証ユーティリティ
│       ├── config.ts        # 設定管理
│       ├── constants.ts     # 定数
│       ├── api.ts           # APIクライアント
│       └── utils.ts         # 汎用ユーティリティ
├── todos.md
└── README.md
```

## デモモードの前提

- `DEMO_MODE` 有効時は、ログインで固定のデモユーザー（owner）を返す
- Cookieに `token` がある場合のみ「ログイン済み」と扱う
- サインアップ画面はログインにリダイレクト（デモ簡略化）

## 拡張性への考慮

### Nostr 統合への対応

将来的な Nostr プロトコル統合を見据え、以下の設計を採用します：

1. **ユーザー識別子の抽象化**: ユーザーIDは内部IDとは別に公開鍵（npub相当）を保持できる設計
2. **イベント形式の互換性**: 投稿データはNostr Event形式に変換可能な構造
3. **認証の切り替え可能性**: JWT認証からNostr署名認証への移行パスを確保

### モバイル対応への拡張

1. **API設計の汎用性**: モバイルアプリからも利用可能なRESTful API
2. **歩数取得の抽象化**: 現在は手入力、将来的にHealthKit/Google Fit連携

## セキュリティ考慮事項

1. **認証**: JWT トークンを Cookie に保存（httpOnly, secure, sameSite）
2. **認可**: ユーザー自身のリソースのみ編集可能
3. **入力検証**: Zod によるすべての入力データのバリデーション
4. **パスワード**: bcrypt によるハッシュ化（コスト12）
5. **SQLインジェクション対策**: Prisma ORM によるパラメータ化クエリ
6. **レートリミット**: API呼び出し頻度の制限（将来実装）
