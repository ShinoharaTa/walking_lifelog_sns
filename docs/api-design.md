# StepLog API設計

## 概要

本ドキュメントでは、StepLogアプリケーションのRESTful APIを定義します。  
Next.js API Routes で実装し、JSON形式でデータをやり取りします。

## 共通仕様

### ベースURL

```
http://localhost:3000/api
```

### 認証

認証が必要なエンドポイントでは、JWT トークンが Cookie に保存されます。  
ログイン時に `token` という名前の Cookie が設定され、以降のリクエストで自動的に送信されます。  
デモモードではログイン資格情報を検証せず、固定のデモユーザーを返します。

**Cookie設定:**
- 名前: `token`
- httpOnly: true
- secure: production 環境のみ
- sameSite: lax
- maxAge: 7日

### レスポンス形式

#### 成功時

```json
{
  "success": true,
  "data": { ... }
}
```

#### エラー時

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "エラーメッセージ"
  }
}
```

### HTTPステータスコード

| コード | 説明 |
|-------|------|
| 200 | 成功 |
| 201 | 作成成功 |
| 400 | リクエスト不正 |
| 401 | 認証エラー |
| 403 | 権限エラー |
| 404 | リソースが見つからない |
| 422 | バリデーションエラー |
| 500 | サーバーエラー |

## API エンドポイント一覧

### 認証関連

| メソッド | エンドポイント | 説明 | 認証 |
|---------|---------------|------|------|
| POST | /auth/signup | ユーザー登録 | 不要 |
| POST | /auth/login | ログイン | 不要 |
| POST | /auth/logout | ログアウト | 必要 |
| GET | /auth/me | 現在のユーザー情報取得 | 必要 |

### ユーザー関連

| メソッド | エンドポイント | 説明 | 認証 |
|---------|---------------|------|------|
| GET | /users/:username | ユーザー情報取得 | 不要 |

### 歩数関連

| メソッド | エンドポイント | 説明 | 認証 |
|---------|---------------|------|------|
| GET | /steps/today | 今日の歩数情報取得 | 必要 |
| POST | /steps/today | 今日の歩数を入力 | 必要 |
| PUT | /steps/today | 今日の歩数を更新 | 必要 |

### 投稿関連

| メソッド | エンドポイント | 説明 | 認証 |
|---------|---------------|------|------|
| GET | /posts | タイムライン取得 | 不要 |
| POST | /posts | 投稿作成 | 必要 |
| GET | /posts/:id | 投稿詳細取得 | 不要 |
| DELETE | /posts/:id | 投稿削除 | 必要 |

### リアクション関連

| メソッド | エンドポイント | 説明 | 認証 |
|---------|---------------|------|------|
| POST | /posts/:id/reactions | リアクション追加 | 必要 |
| DELETE | /posts/:id/reactions?type=xxx | リアクション削除 | 必要 |

---

## 認証API

### POST /auth/signup

ユーザー登録を行います。

**リクエスト:**

```json
{
  "username": "walker123",
  "displayName": "歩き人",
  "email": "walker@example.com",
  "password": "securepassword123"
}
```

**レスポンス (201):**

```json
{
  "success": true,
  "data": {
    "user": {
      "id": 1,
      "username": "walker123",
      "displayName": "歩き人",
      "email": "walker@example.com",
      "avatarUrl": null,
      "bio": null,
      "ratingTier": "walker",
      "createdAt": "2026-01-31T10:00:00Z"
    }
  }
}
```

### POST /auth/login

ログインしてJWTトークンをCookieに保存します。  
デモモードでは入力内容に関わらずデモユーザーが返ります。

**リクエスト:**

```json
{
  "email": "walker@example.com",
  "password": "securepassword123"
}
```

**レスポンス (200):**

```json
{
  "success": true,
  "data": {
    "user": {
      "id": 1,
      "username": "owner",
      "displayName": "Owner",
      "email": "owner@demo.local",
      "avatarUrl": null,
      "bio": "デモ用のメインユーザーです。歩いて、投稿して、楽しもう！🚶",
      "ratingTier": "adventurer",
      "createdAt": "2026-01-31T10:00:00Z"
    },
    "stats": {
      "totalSteps": 15000,
      "totalPosts": 0,
      "totalReactionsReceived": 0,
      "totalPoints": 8500,
      "ratingTier": "adventurer"
    }
  }
}
```

### GET /auth/me

現在ログイン中のユーザー情報を取得します。

**レスポンス (200):**

```json
{
  "success": true,
  "data": {
    "user": {
      "id": 1,
      "username": "owner",
      "displayName": "Owner",
      "email": "owner@demo.local",
      "avatarUrl": null,
      "bio": "デモ用のメインユーザーです。歩いて、投稿して、楽しもう！🚶",
      "ratingTier": "adventurer",
      "createdAt": "2026-01-31T10:00:00Z"
    },
    "stats": {
      "totalSteps": 15000,
      "totalPosts": 0,
      "totalReactionsReceived": 0,
      "totalPoints": 8500,
      "ratingTier": "adventurer"
    },
    "today": {
      "stepCount": 3500,
      "slotsAvailable": 3,
      "slotsUsed": 1,
      "slotsRemaining": 2
    }
  }
}
```

---

## 歩数API

### GET /steps/today

今日の歩数情報を取得します。

**レスポンス (200):**

```json
{
  "success": true,
  "data": {
    "stepDate": "2026-01-31",
    "stepCount": 3500,
    "slotsAvailable": 3,
    "slotsUsed": 1,
    "slotsRemaining": 2,
    "nextSlotAt": 4000,
    "stepsToNextSlot": 500
  }
}
```

### POST /steps/today

今日の歩数を入力します（PoC版：手入力）。

**リクエスト:**

```json
{
  "stepCount": 5000
}
```

**レスポンス (200):**

```json
{
  "success": true,
  "data": {
    "stepDate": "2026-01-31",
    "stepCount": 5000,
    "slotsAvailable": 5,
    "slotsUsed": 1,
    "slotsRemaining": 4,
    "pointsEarned": 500
  }
}
```

### PUT /steps/today

今日の歩数を更新します。

**リクエスト:**

```json
{
  "stepCount": 8000
}
```

**レスポンス (200):**

```json
{
  "success": true,
  "data": {
    "stepDate": "2026-01-31",
    "stepCount": 8000,
    "slotsAvailable": 8,
    "slotsUsed": 1,
    "slotsRemaining": 7,
    "pointsEarned": 800
  }
}
```

## 投稿API

### GET /posts

タイムラインを取得します。認証不要で誰でも閲覧可能です。

**クエリパラメータ:**

| パラメータ | 型 | 必須 | 説明 |
|-----------|------|------|------|
| limit | integer | No | 取得件数（デフォルト: 20） |
| cursor | string | No | ページネーションカーソル |
| user_id | integer | No | 特定ユーザーの投稿のみ |

**レスポンス (200):**

```json
{
  "success": true,
  "data": {
    "posts": [
      {
        "id": 100,
        "user": {
          "id": 1,
          "username": "walker123",
          "displayName": "歩き人",
          "avatarUrl": null,
          "ratingTier": "traveler"
        },
        "content": "今日は気持ちよく散歩できた！",
        "imageUrl": null,
        "stepCount": 5000,
        "slotUsed": 3,
        "reactions": {
          "like": 5,
          "cheer": 2
        },
        "myReactions": ["like"],
        "createdAt": "2026-01-31T14:30:00Z"
      }
    ],
    "nextCursor": "100",
    "hasMore": true
  }
}
```

### POST /posts

投稿を作成します。

**リクエスト:**

```json
{
  "content": "今日は気持ちよく散歩できた！",
  "imageUrl": null
}
```

**レスポンス (201):**

```json
{
  "success": true,
  "data": {
    "post": {
      "id": 101,
      "user": {
        "id": 1,
        "username": "walker123",
        "displayName": "歩き人",
        "avatarUrl": null,
        "ratingTier": "traveler"
      },
      "content": "今日は気持ちよく散歩できた！",
      "imageUrl": null,
      "stepCount": 5000,
      "slotUsed": 4,
      "reactions": {},
      "createdAt": "2026-01-31T15:00:00Z"
    },
    "slotsRemaining": 0,
    "pointsEarned": 50
  }
}
```

**エラー (422):**

```json
{
  "success": false,
  "error": {
    "code": "NO_SLOTS_AVAILABLE",
    "message": "投稿スロットがありません。もっと歩いてスロットを獲得してください。"
  }
}
```

### GET /posts/:id

投稿詳細を取得します。

**レスポンス (200):**

```json
{
  "success": true,
  "data": {
    "post": {
      "id": 100,
      "user": {
        "id": 1,
        "username": "walker123",
        "displayName": "歩き人",
        "avatarUrl": null,
        "ratingTier": "traveler"
      },
      "content": "今日は気持ちよく散歩できた！",
      "imageUrl": null,
      "stepCount": 5000,
      "slotUsed": 3,
      "reactions": {
        "like": 5,
        "cheer": 2
      },
      "myReactions": ["like"],
      "createdAt": "2026-01-31T14:30:00Z"
    }
  }
}
```

### DELETE /posts/:id

投稿を削除します（自分の投稿のみ）。

**レスポンス (200):**

```json
{
  "success": true,
  "data": {
    "message": "投稿を削除しました"
  }
}
```

---

## リアクションAPI

### POST /posts/:id/reactions

投稿にリアクションを追加します。

**リクエスト:**

```json
{
  "reactionType": "like"
}
```

**reactionType の種類:**

| タイプ | 説明 | UIアイコン |
|-------|------|-----------|
| like | いいね | ❤️ |
| cheer | 応援 | 🎉 |
| cool | かっこいい | 😎 |
| cute | かわいい | 🥰 |

**レスポンス (201):**

```json
{
  "success": true,
  "data": {
    "reactions": {
      "like": 6,
      "cheer": 2
    },
    "pointsEarned": 5
  }
}
```

### DELETE /posts/:id/reactions?type=xxx

リアクションを削除します。

**レスポンス (200):**

```json
{
  "success": true,
  "data": {
    "reactions": {
      "like": 5,
      "cheer": 2
    }
  }
}
```

---

## ユーザーAPI

### GET /users/:username

ユーザー情報を取得します。usernameベースで検索します。

**レスポンス (200):**

```json
{
  "success": true,
  "data": {
    "user": {
      "id": 1,
      "username": "walker123",
      "displayName": "歩き人",
      "avatarUrl": null,
      "bio": "毎日歩くことを楽しんでいます",
      "ratingTier": "traveler",
      "createdAt": "2026-01-01T00:00:00Z"
    },
    "stats": {
      "totalSteps": 150000,
      "totalPosts": 75,
      "totalReactionsReceived": 320,
      "totalPoints": 25000
    }
  }
}
```
※ユーザー投稿一覧は `/posts?user_id=...` を利用します。

## エラーコード一覧

| コード | 説明 |
|-------|------|
| INVALID_CREDENTIALS | 認証情報が不正 |
| TOKEN_EXPIRED | トークンの有効期限切れ |
| UNAUTHORIZED | 認証が必要 |
| FORBIDDEN | 権限がない |
| USER_NOT_FOUND | ユーザーが見つからない |
| POST_NOT_FOUND | 投稿が見つからない |
| NO_SLOTS_AVAILABLE | 投稿スロットがない |
| ALREADY_REACTED | 既にリアクション済み |
| VALIDATION_ERROR | バリデーションエラー |
| INTERNAL_ERROR | サーバー内部エラー |
