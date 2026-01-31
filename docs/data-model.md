# StepLog データモデル設計

## 概要

本ドキュメントでは、StepLogアプリケーションで使用するデータモデルを定義します。  
データベースにはSQLiteを使用し、シンプルかつ拡張可能な設計を目指します。

## ER図

```mermaid
erDiagram
    users ||--o{ posts : creates
    users ||--o{ reactions : gives
    users ||--o{ daily_steps : records
    users ||--|| user_stats : has
    posts ||--o{ reactions : receives

    users {
        integer id PK
        text username UK
        text display_name
        text email UK
        text password_hash
        text avatar_url
        text bio
        text rating_tier
        datetime created_at
        datetime updated_at
    }

    posts {
        integer id PK
        integer user_id FK
        text content
        text image_url
        integer step_count
        integer slot_used
        datetime created_at
        datetime updated_at
    }

    reactions {
        integer id PK
        integer user_id FK
        integer post_id FK
        text reaction_type
        datetime created_at
    }

    daily_steps {
        integer id PK
        integer user_id FK
        datetime step_date
        integer step_count
        integer slots_available
        integer slots_used
        datetime created_at
        datetime updated_at
    }

    user_stats {
        integer id PK
        integer user_id FK
        integer total_steps
        integer total_posts
        integer total_reactions_received
        integer total_points
        text rating_tier
        datetime updated_at
    }

    app_config {
        integer id PK
        text config_key UK
        text config_value
        text description
        datetime created_at
        datetime updated_at
    }
```

## テーブル定義

### 1. users（ユーザー）

ユーザーの基本情報を管理するテーブル。

| カラム名 | 型 | 制約 | 説明 |
|---------|------|------|------|
| id | INTEGER | PRIMARY KEY | 内部ID |
| username | TEXT | UNIQUE, NOT NULL | ユーザー名（ログインID） |
| display_name | TEXT | NOT NULL | 表示名 |
| email | TEXT | UNIQUE, NOT NULL | メールアドレス |
| password_hash | TEXT | NOT NULL | パスワードハッシュ（bcrypt） |
| avatar_url | TEXT | NULL | アバター画像URL |
| bio | TEXT | NULL | 自己紹介文 |
| rating_tier | TEXT | DEFAULT 'walker' | 現在のレーティング |
| created_at | DATETIME | NOT NULL | 作成日時 |
| updated_at | DATETIME | NOT NULL | 更新日時 |

**インデックス:**
- `idx_users_username` ON username
- `idx_users_email` ON email

### 2. posts（投稿）

ユーザーの投稿を管理するテーブル。

| カラム名 | 型 | 制約 | 説明 |
|---------|------|------|------|
| id | INTEGER | PRIMARY KEY | 投稿ID |
| user_id | INTEGER | FOREIGN KEY | 投稿者のユーザーID |
| content | TEXT | NOT NULL | 投稿内容（最大280文字） |
| image_url | TEXT | NULL | 添付画像URL |
| step_count | INTEGER | NOT NULL | 投稿時の当日歩数 |
| slot_used | INTEGER | NOT NULL | 使用したスロット番号 |
| created_at | DATETIME | NOT NULL | 作成日時 |
| updated_at | DATETIME | NOT NULL | 更新日時 |

**インデックス:**
- `idx_posts_user_id` ON user_id
- `idx_posts_created_at` ON created_at DESC

### 3. reactions（リアクション）

投稿へのリアクション（いいね等）を管理するテーブル。

| カラム名 | 型 | 制約 | 説明 |
|---------|------|------|------|
| id | INTEGER | PRIMARY KEY | リアクションID |
| user_id | INTEGER | FOREIGN KEY | リアクションしたユーザーID |
| post_id | INTEGER | FOREIGN KEY | リアクション対象の投稿ID |
| reaction_type | TEXT | NOT NULL | リアクション種別（like, cheer, etc.） |
| created_at | DATETIME | NOT NULL | 作成日時 |

**制約:**
- UNIQUE(user_id, post_id, reaction_type) - 同一ユーザーは同一投稿に同じリアクションを1回のみ

**インデックス:**
- `idx_reactions_post_id` ON post_id
- `idx_reactions_user_id` ON user_id

### 4. daily_steps（日別歩数）

ユーザーの日別歩数とスロット状況を管理するテーブル。

| カラム名 | 型 | 制約 | 説明 |
|---------|------|------|------|
| id | INTEGER | PRIMARY KEY | レコードID |
| user_id | INTEGER | FOREIGN KEY | ユーザーID |
| step_date | DATETIME | NOT NULL | 日付（日単位で使用） |
| step_count | INTEGER | NOT NULL | その日の歩数 |
| slots_available | INTEGER | NOT NULL | 利用可能スロット数 |
| slots_used | INTEGER | DEFAULT 0 | 使用済みスロット数 |
| created_at | DATETIME | NOT NULL | 作成日時 |
| updated_at | DATETIME | NOT NULL | 更新日時 |

**制約:**
- UNIQUE(user_id, step_date) - 1ユーザー1日1レコード

**インデックス:**
- `idx_daily_steps_user_date` ON (user_id, step_date)

### 5. user_stats（ユーザー統計）

ユーザーの累計統計情報を管理するテーブル。

| カラム名 | 型 | 制約 | 説明 |
|---------|------|------|------|
| id | INTEGER | PRIMARY KEY | レコードID |
| user_id | INTEGER | FOREIGN KEY, UNIQUE | ユーザーID |
| total_steps | INTEGER | DEFAULT 0 | 累計歩数 |
| total_posts | INTEGER | DEFAULT 0 | 累計投稿数 |
| total_reactions_received | INTEGER | DEFAULT 0 | 累計受け取りリアクション数 |
| total_points | INTEGER | DEFAULT 0 | 累計ポイント |
| rating_tier | TEXT | DEFAULT 'walker' | レーティングティア |
| updated_at | DATETIME | NOT NULL | 更新日時 |

**インデックス:**
- `idx_user_stats_user_id` ON user_id
- `idx_user_stats_total_points` ON total_points DESC

### 6. app_config（アプリ設定）

アプリケーション全体の設定を管理するテーブル。

| カラム名 | 型 | 制約 | 説明 |
|---------|------|------|------|
| id | INTEGER | PRIMARY KEY | 設定ID |
| config_key | TEXT | UNIQUE, NOT NULL | 設定キー |
| config_value | TEXT | NOT NULL | 設定値（JSON対応） |
| description | TEXT | NULL | 設定の説明 |
| created_at | DATETIME | NOT NULL | 作成日時 |
| updated_at | DATETIME | NOT NULL | 更新日時 |

## リレーションシップ

```mermaid
flowchart LR
    subgraph user_data [ユーザー関連データ]
        U[users]
        DS[daily_steps]
        US[user_stats]
    end

    subgraph content [コンテンツ]
        P[posts]
        R[reactions]
    end

    subgraph system [システム]
        AC[app_config]
    end

    U -->|1:N| DS
    U -->|1:1| US
    U -->|1:N| P
    U -->|1:N| R
    P -->|1:N| R
```

### 関連の説明

1. **users → daily_steps (1:N)**
   - 1ユーザーは複数日の歩数記録を持つ
   - 1日1レコード

2. **users → user_stats (1:1)**
   - 1ユーザーにつき1つの統計レコード
   - ユーザー作成時に同時に作成

3. **users → posts (1:N)**
   - 1ユーザーは複数の投稿を作成可能

4. **users → reactions (1:N)**
   - 1ユーザーは複数のリアクションを送信可能

5. **posts → reactions (1:N)**
   - 1投稿は複数のリアクションを受け取り可能

## デフォルト設定値

`app_config` テーブルの初期データ：

| config_key | config_value | description |
|------------|--------------|-------------|
| steps_per_slot | 1000 | 1スロット獲得に必要な歩数 |
| max_slots_per_day | 20 | 1日あたりの最大スロット数 |
| points_per_step | 0.1 | 1歩あたりの基本ポイント |
| points_per_post | 50 | 1投稿あたりのポイント |
| points_per_reaction_given | 5 | リアクション送信時のポイント |
| points_per_reaction_received | 10 | リアクション受信時のポイント |
| rating_tiers | {"walker":0,"traveler":1000,"adventurer":5000,"iron_legs":20000,"legend":100000} | レーティング閾値 |
| max_content_length | 280 | 投稿の最大文字数 |

## レーティングティア

| ティア名 | 日本語名 | 必要ポイント |
|---------|---------|-------------|
| walker | 散歩人 | 0 |
| traveler | 旅人 | 1,000 |
| adventurer | 冒険家 | 5,000 |
| iron_legs | 鉄脚の聖者 | 20,000 |
| legend | レジェンド | 100,000 |

## SQLマイグレーション

### 001_create_users.sql

```sql
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    display_name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    avatar_url TEXT,
    bio TEXT,
    rating_tier TEXT DEFAULT 'walker',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_email ON users(email);
```

### 002_create_posts.sql

```sql
CREATE TABLE IF NOT EXISTS posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    content TEXT NOT NULL,
    image_url TEXT,
    step_count INTEGER NOT NULL,
    slot_used INTEGER NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX idx_posts_user_id ON posts(user_id);
CREATE INDEX idx_posts_created_at ON posts(created_at DESC);
```

### 003_create_reactions.sql

```sql
CREATE TABLE IF NOT EXISTS reactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    post_id INTEGER NOT NULL,
    reaction_type TEXT NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
    UNIQUE(user_id, post_id, reaction_type)
);

CREATE INDEX idx_reactions_post_id ON reactions(post_id);
CREATE INDEX idx_reactions_user_id ON reactions(user_id);
```

### 004_create_daily_steps.sql

```sql
CREATE TABLE IF NOT EXISTS daily_steps (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    step_date DATETIME NOT NULL,
    step_count INTEGER NOT NULL DEFAULT 0,
    slots_available INTEGER NOT NULL DEFAULT 0,
    slots_used INTEGER NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE(user_id, step_date)
);

CREATE INDEX idx_daily_steps_user_date ON daily_steps(user_id, step_date);
```

### 005_create_user_stats.sql

```sql
CREATE TABLE IF NOT EXISTS user_stats (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER UNIQUE NOT NULL,
    total_steps INTEGER DEFAULT 0,
    total_posts INTEGER DEFAULT 0,
    total_reactions_received INTEGER DEFAULT 0,
    total_points INTEGER DEFAULT 0,
    rating_tier TEXT DEFAULT 'walker',
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX idx_user_stats_user_id ON user_stats(user_id);
CREATE INDEX idx_user_stats_total_points ON user_stats(total_points DESC);
```

### 006_create_app_config.sql

```sql
CREATE TABLE IF NOT EXISTS app_config (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    config_key TEXT UNIQUE NOT NULL,
    config_value TEXT NOT NULL,
    description TEXT,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 初期設定の投入
INSERT INTO app_config (config_key, config_value, description) VALUES
    ('steps_per_slot', '1000', '1スロット獲得に必要な歩数'),
    ('max_slots_per_day', '20', '1日あたりの最大スロット数'),
    ('points_per_step', '0.1', '1歩あたりの基本ポイント'),
    ('points_per_post', '50', '1投稿あたりのポイント'),
    ('points_per_reaction_given', '5', 'リアクション送信時のポイント'),
    ('points_per_reaction_received', '10', 'リアクション受信時のポイント'),
    ('rating_tiers', '{"walker":0,"traveler":1000,"adventurer":5000,"iron_legs":20000,"legend":100000}', 'レーティング閾値');
```
