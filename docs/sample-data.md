# StepLog サンプルデータ設計

## 概要

本ドキュメントでは、PoC版StepLogの動作確認用サンプルデータを定義します。  
実際の利用シーンを想定した多様なユーザーと投稿を用意します。

**デモ実装メモ:**
- デモではログイン時に `owner` ユーザーが自動作成される
- 本サンプルデータは将来のシード投入用（現状は任意）

## サンプルユーザー（15名）

### ユーザー一覧

| ID | username | display_name | rating_tier | 総歩数 | 総投稿数 | ポイント | 特徴 |
|----|----------|-------------|-------------|--------|---------|---------|------|
| 1 | haruki_walker | 春樹 | legend | 520,000 | 250 | 105,000 | ヘビーユーザー、毎日1万歩以上 |
| 2 | yuki_morning | 朝散歩ゆき | iron_legs | 280,000 | 120 | 45,000 | 早朝ウォーカー |
| 3 | taro_adventure | 太郎 | adventurer | 85,000 | 45 | 12,500 | 週末ハイカー |
| 4 | sakura_daily | さくら | adventurer | 72,000 | 38 | 9,800 | 通勤で歩く会社員 |
| 5 | kenichi_run | 健一 | traveler | 45,000 | 22 | 6,200 | ランナー兼ウォーカー |
| 6 | mika_photo | 美香 | traveler | 38,000 | 25 | 5,500 | 写真好き散歩家 |
| 7 | yuto_student | 悠斗 | traveler | 32,000 | 18 | 4,200 | 大学生 |
| 8 | emi_mama | えみママ | traveler | 28,000 | 15 | 3,800 | 子育て中のママ |
| 9 | takeshi_senior | たけし | walker | 15,000 | 8 | 2,100 | シニア世代 |
| 10 | ayaka_beginner | あやか | walker | 8,000 | 5 | 1,200 | 始めたばかり |
| 11 | ryo_tech | りょう | adventurer | 68,000 | 35 | 9,200 | IT系エンジニア |
| 12 | nanami_dog | ななみ | traveler | 42,000 | 28 | 6,800 | 犬の散歩が日課 |
| 13 | kota_music | こうた | walker | 18,000 | 10 | 2,500 | 音楽を聴きながら散歩 |
| 14 | mai_yoga | まい | traveler | 35,000 | 20 | 4,800 | ヨガ＆ウォーキング |
| 15 | shin_nature | しん | adventurer | 95,000 | 55 | 14,500 | 自然大好き |

### ユーザー詳細データ

```json
[
  {
    "id": 1,
    "username": "haruki_walker",
    "display_name": "春樹",
    "email": "haruki@example.com",
    "password_hash": "$2b$12$...",
    "avatar_url": null,
    "bio": "毎日歩くことが生きがい。目標は年間400万歩！",
    "rating_tier": "legend"
  },
  {
    "id": 2,
    "username": "yuki_morning",
    "display_name": "朝散歩ゆき",
    "email": "yuki@example.com",
    "password_hash": "$2b$12$...",
    "avatar_url": null,
    "bio": "毎朝5時起きで1時間の散歩が日課です☀️",
    "rating_tier": "iron_legs"
  },
  {
    "id": 3,
    "username": "taro_adventure",
    "display_name": "太郎",
    "email": "taro@example.com",
    "password_hash": "$2b$12$...",
    "avatar_url": null,
    "bio": "週末は山へハイキング。平日は街歩き。",
    "rating_tier": "adventurer"
  },
  {
    "id": 4,
    "username": "sakura_daily",
    "display_name": "さくら",
    "email": "sakura@example.com",
    "password_hash": "$2b$12$...",
    "avatar_url": null,
    "bio": "通勤で毎日7000歩。意識して歩くようにしています。",
    "rating_tier": "adventurer"
  },
  {
    "id": 5,
    "username": "kenichi_run",
    "display_name": "健一",
    "email": "kenichi@example.com",
    "password_hash": "$2b$12$...",
    "avatar_url": null,
    "bio": "マラソンの練習中。歩くのも好きです。",
    "rating_tier": "traveler"
  },
  {
    "id": 6,
    "username": "mika_photo",
    "display_name": "美香",
    "email": "mika@example.com",
    "password_hash": "$2b$12$...",
    "avatar_url": null,
    "bio": "散歩しながら写真を撮るのが趣味📷",
    "rating_tier": "traveler"
  },
  {
    "id": 7,
    "username": "yuto_student",
    "display_name": "悠斗",
    "email": "yuto@example.com",
    "password_hash": "$2b$12$...",
    "avatar_url": null,
    "bio": "大学4年生。キャンパスを歩き回ってます。",
    "rating_tier": "traveler"
  },
  {
    "id": 8,
    "username": "emi_mama",
    "display_name": "えみママ",
    "email": "emi@example.com",
    "password_hash": "$2b$12$...",
    "avatar_url": null,
    "bio": "2歳児のママ。ベビーカー押しながら歩いてます👶",
    "rating_tier": "traveler"
  },
  {
    "id": 9,
    "username": "takeshi_senior",
    "display_name": "たけし",
    "email": "takeshi@example.com",
    "password_hash": "$2b$12$...",
    "avatar_url": null,
    "bio": "定年退職後、健康のために歩き始めました。",
    "rating_tier": "walker"
  },
  {
    "id": 10,
    "username": "ayaka_beginner",
    "display_name": "あやか",
    "email": "ayaka@example.com",
    "password_hash": "$2b$12$...",
    "avatar_url": null,
    "bio": "運動不足解消のためにはじめました！",
    "rating_tier": "walker"
  },
  {
    "id": 11,
    "username": "ryo_tech",
    "display_name": "りょう",
    "email": "ryo@example.com",
    "password_hash": "$2b$12$...",
    "avatar_url": null,
    "bio": "エンジニア。リモートワークの合間に散歩してリフレッシュ💻",
    "rating_tier": "adventurer"
  },
  {
    "id": 12,
    "username": "nanami_dog",
    "display_name": "ななみ",
    "email": "nanami@example.com",
    "password_hash": "$2b$12$...",
    "avatar_url": null,
    "bio": "柴犬のモモと毎日お散歩🐕",
    "rating_tier": "traveler"
  },
  {
    "id": 13,
    "username": "kota_music",
    "display_name": "こうた",
    "email": "kota@example.com",
    "password_hash": "$2b$12$...",
    "avatar_url": null,
    "bio": "音楽を聴きながらの散歩が最高🎧",
    "rating_tier": "walker"
  },
  {
    "id": 14,
    "username": "mai_yoga",
    "display_name": "まい",
    "email": "mai@example.com",
    "password_hash": "$2b$12$...",
    "avatar_url": null,
    "bio": "ヨガインストラクター。歩く瞑想を実践中🧘‍♀️",
    "rating_tier": "traveler"
  },
  {
    "id": 15,
    "username": "shin_nature",
    "display_name": "しん",
    "email": "shin@example.com",
    "password_hash": "$2b$12$...",
    "avatar_url": null,
    "bio": "自然の中を歩くのが大好き。季節の花を探しています🌸",
    "rating_tier": "adventurer"
  }
]
```

---

## サンプル投稿（100件以上）

### 投稿カテゴリと内容パターン

| カテゴリ | 内容例 | 投稿者傾向 |
|---------|--------|-----------|
| 達成報告 | 「1万歩達成！」「今週の目標クリア」 | 全ユーザー |
| 景色・発見 | 「きれいな夕焼け」「珍しい花を発見」 | mika_photo, shin_nature |
| 日常 | 「通勤途中」「買い物ついでに」 | sakura_daily, emi_mama |
| 運動 | 「ランニング後のクールダウン」 | kenichi_run, mai_yoga |
| ペット | 「モモとお散歩」 | nanami_dog |
| 季節・天気 | 「いい天気」「紅葉がきれい」 | 全ユーザー |

### サンプル投稿データ（抜粋）

```json
[
  {
    "id": 1,
    "user_id": 1,
    "content": "今日も1万歩達成！毎日続けることが大事ですね💪",
    "image_url": null,
    "step_count": 12500,
    "slot_used": 10,
    "created_at": "2026-01-31T08:30:00Z"
  },
  {
    "id": 2,
    "user_id": 1,
    "content": "朝の空気が気持ちいい。今年も健康第一でいきます！",
    "image_url": null,
    "step_count": 10200,
    "slot_used": 8,
    "created_at": "2026-01-31T06:15:00Z"
  },
  {
    "id": 3,
    "user_id": 2,
    "content": "おはようございます☀️ 今朝も5時起きで散歩してきました！",
    "image_url": null,
    "step_count": 8500,
    "slot_used": 6,
    "created_at": "2026-01-31T06:00:00Z"
  },
  {
    "id": 4,
    "user_id": 2,
    "content": "朝焼けがとてもきれいでした。早起きは三文の徳🌅",
    "image_url": null,
    "step_count": 7200,
    "slot_used": 5,
    "created_at": "2026-01-30T06:30:00Z"
  },
  {
    "id": 5,
    "user_id": 3,
    "content": "週末ハイキング最高！山頂からの景色に感動⛰️",
    "image_url": null,
    "step_count": 18000,
    "slot_used": 15,
    "created_at": "2026-01-26T14:00:00Z"
  },
  {
    "id": 6,
    "user_id": 4,
    "content": "今日は一駅歩いてみた。意外と近かった！",
    "image_url": null,
    "step_count": 7500,
    "slot_used": 5,
    "created_at": "2026-01-31T09:00:00Z"
  },
  {
    "id": 7,
    "user_id": 4,
    "content": "帰り道、新しいカフェを発見☕ 歩くといいことあるね",
    "image_url": null,
    "step_count": 8200,
    "slot_used": 6,
    "created_at": "2026-01-30T18:30:00Z"
  },
  {
    "id": 8,
    "user_id": 5,
    "content": "ランニング後のクールダウンウォーク。足が軽い！",
    "image_url": null,
    "step_count": 9800,
    "slot_used": 7,
    "created_at": "2026-01-31T07:00:00Z"
  },
  {
    "id": 9,
    "user_id": 6,
    "content": "今日の1枚📷 冬の公園、静かで落ち着く",
    "image_url": null,
    "step_count": 5500,
    "slot_used": 4,
    "created_at": "2026-01-31T15:00:00Z"
  },
  {
    "id": 10,
    "user_id": 6,
    "content": "光の加減が最高だった。散歩しながらの写真撮影楽しい！",
    "image_url": null,
    "step_count": 6200,
    "slot_used": 5,
    "created_at": "2026-01-30T16:00:00Z"
  },
  {
    "id": 11,
    "user_id": 7,
    "content": "キャンパス広いから授業間の移動だけで結構歩く",
    "image_url": null,
    "step_count": 4500,
    "slot_used": 3,
    "created_at": "2026-01-31T12:00:00Z"
  },
  {
    "id": 12,
    "user_id": 8,
    "content": "子どもと公園でお散歩👶 落ち葉を踏むのが楽しいみたい",
    "image_url": null,
    "step_count": 3800,
    "slot_used": 3,
    "created_at": "2026-01-31T10:30:00Z"
  },
  {
    "id": 13,
    "user_id": 9,
    "content": "今日も無理せずマイペースで歩きました。継続が大事。",
    "image_url": null,
    "step_count": 3200,
    "slot_used": 2,
    "created_at": "2026-01-31T11:00:00Z"
  },
  {
    "id": 14,
    "user_id": 10,
    "content": "3日目！少しずつ歩数増やしていきたい",
    "image_url": null,
    "step_count": 2500,
    "slot_used": 2,
    "created_at": "2026-01-31T19:00:00Z"
  },
  {
    "id": 15,
    "user_id": 11,
    "content": "リモートワークの休憩に15分散歩。頭がすっきり💻",
    "image_url": null,
    "step_count": 4200,
    "slot_used": 3,
    "created_at": "2026-01-31T14:00:00Z"
  },
  {
    "id": 16,
    "user_id": 12,
    "content": "モモとお散歩🐕 今日はいつもより長めのコース",
    "image_url": null,
    "step_count": 5800,
    "slot_used": 4,
    "created_at": "2026-01-31T17:00:00Z"
  },
  {
    "id": 17,
    "user_id": 12,
    "content": "モモが嬉しそうに走り回ってた。犬の散歩は最高の運動！",
    "image_url": null,
    "step_count": 6500,
    "slot_used": 5,
    "created_at": "2026-01-30T17:30:00Z"
  },
  {
    "id": 18,
    "user_id": 13,
    "content": "新しいアルバム聴きながら散歩🎧 最高のBGM",
    "image_url": null,
    "step_count": 3500,
    "slot_used": 3,
    "created_at": "2026-01-31T20:00:00Z"
  },
  {
    "id": 19,
    "user_id": 14,
    "content": "歩く瞑想実践中🧘‍♀️ 呼吸を意識しながら一歩一歩",
    "image_url": null,
    "step_count": 4800,
    "slot_used": 4,
    "created_at": "2026-01-31T07:30:00Z"
  },
  {
    "id": 20,
    "user_id": 15,
    "content": "冬の森も美しい。枯れ木のシルエットがアート🌲",
    "image_url": null,
    "step_count": 8800,
    "slot_used": 7,
    "created_at": "2026-01-31T13:00:00Z"
  }
]
```

### 追加投稿（日付をずらして80件以上）

上記パターンを基に、過去30日分の投稿を生成します：

- haruki_walker: 30件（毎日1-2投稿）
- yuki_morning: 20件（朝の投稿中心）
- taro_adventure: 8件（週末中心）
- sakura_daily: 12件（平日中心）
- kenichi_run: 8件
- mika_photo: 10件
- その他のユーザー: 各2-5件

---

## サンプルリアクション

### リアクション分布

| 投稿ID | like | cheer | cool | cute | 合計 |
|--------|------|-------|------|------|------|
| 1 | 15 | 8 | 5 | 2 | 30 |
| 2 | 12 | 6 | 3 | 1 | 22 |
| 3 | 10 | 5 | 2 | 3 | 20 |
| 4 | 8 | 4 | 6 | 2 | 20 |
| 5 | 20 | 12 | 8 | 5 | 45 |
| ... | ... | ... | ... | ... | ... |

### リアクションデータ例

```json
[
  {"id": 1, "user_id": 2, "post_id": 1, "reaction_type": "like"},
  {"id": 2, "user_id": 3, "post_id": 1, "reaction_type": "like"},
  {"id": 3, "user_id": 4, "post_id": 1, "reaction_type": "cheer"},
  {"id": 4, "user_id": 5, "post_id": 1, "reaction_type": "like"},
  {"id": 5, "user_id": 6, "post_id": 1, "reaction_type": "cool"},
  {"id": 6, "user_id": 1, "post_id": 3, "reaction_type": "like"},
  {"id": 7, "user_id": 1, "post_id": 5, "reaction_type": "cheer"},
  {"id": 8, "user_id": 2, "post_id": 5, "reaction_type": "like"}
]
```

---

## サンプル歩数データ

### 過去7日間の歩数データ例（user_id: 1 haruki_walker）

| step_date | step_count | slots_available | slots_used |
|-----------|------------|-----------------|------------|
| 2026-01-31 | 12500 | 12 | 10 |
| 2026-01-30 | 11200 | 11 | 8 |
| 2026-01-29 | 10800 | 10 | 7 |
| 2026-01-28 | 13500 | 13 | 10 |
| 2026-01-27 | 9800 | 9 | 6 |
| 2026-01-26 | 14200 | 14 | 12 |
| 2026-01-25 | 11000 | 11 | 8 |

### 歩数パターン

| ユーザータイプ | 平均歩数 | 変動幅 |
|--------------|---------|--------|
| ヘビーウォーカー | 10,000-15,000 | ±3,000 |
| レギュラーウォーカー | 5,000-8,000 | ±2,000 |
| ライトウォーカー | 2,000-4,000 | ±1,000 |
| 週末ウォーカー | 平日:3,000 / 週末:15,000 | - |

---

## データ投入スクリプト仕様

### ディレクトリ構成

```
backend/seeds/
├── seed.rs              # メインシードスクリプト
├── users.json           # ユーザーデータ
├── posts.json           # 投稿データ
├── reactions.json       # リアクションデータ
└── daily_steps.json     # 歩数データ
```

### 実行コマンド

```bash
# 開発環境
cargo run --bin seed

# または
cargo run -- seed
```

### シード処理フロー

```mermaid
flowchart TD
    Start[シード開始]
    CleanDB[既存データ削除]
    InsertUsers[ユーザー投入]
    InsertSteps[歩数データ投入]
    InsertPosts[投稿投入]
    InsertReactions[リアクション投入]
    UpdateStats[統計更新]
    Done[完了]

    Start --> CleanDB
    CleanDB --> InsertUsers
    InsertUsers --> InsertSteps
    InsertSteps --> InsertPosts
    InsertPosts --> InsertReactions
    InsertReactions --> UpdateStats
    UpdateStats --> Done
```

### Rustシードコード例

```rust
use serde::Deserialize;
use std::fs;

#[derive(Deserialize)]
struct SeedUser {
    id: i32,
    username: String,
    display_name: String,
    email: String,
    bio: Option<String>,
    rating_tier: String,
}

pub async fn run_seed(db: &Database) -> Result<(), Error> {
    println!("🌱 シードデータを投入します...");
    
    // 1. 既存データをクリア（開発環境のみ）
    db.execute("DELETE FROM reactions").await?;
    db.execute("DELETE FROM posts").await?;
    db.execute("DELETE FROM daily_steps").await?;
    db.execute("DELETE FROM user_stats").await?;
    db.execute("DELETE FROM users").await?;
    
    // 2. ユーザーを投入
    let users_json = fs::read_to_string("seeds/users.json")?;
    let users: Vec<SeedUser> = serde_json::from_str(&users_json)?;
    for user in users {
        db.insert_user(&user).await?;
        db.insert_user_stats(user.id).await?;
    }
    println!("  ✓ ユーザー {} 件投入", users.len());
    
    // 3. 歩数データを投入
    let steps = generate_step_data(&users);
    for step in &steps {
        db.insert_daily_steps(step).await?;
    }
    println!("  ✓ 歩数データ {} 件投入", steps.len());
    
    // 4. 投稿を投入
    let posts_json = fs::read_to_string("seeds/posts.json")?;
    let posts: Vec<SeedPost> = serde_json::from_str(&posts_json)?;
    for post in &posts {
        db.insert_post(post).await?;
    }
    println!("  ✓ 投稿 {} 件投入", posts.len());
    
    // 5. リアクションを投入
    let reactions = generate_reactions(&posts, &users);
    for reaction in &reactions {
        db.insert_reaction(reaction).await?;
    }
    println!("  ✓ リアクション {} 件投入", reactions.len());
    
    // 6. 統計を更新
    for user in &users {
        db.recalculate_user_stats(user.id).await?;
    }
    println!("  ✓ ユーザー統計を更新");
    
    println!("🎉 シード完了！");
    Ok(())
}
```

---

## テスト用アカウント

開発・テスト用に以下のアカウントを用意します：

| 用途 | username | email | password | 備考 |
|------|----------|-------|----------|------|
| 管理者 | admin | admin@example.com | admin123 | 設定変更可能 |
| テスト1 | testuser1 | test1@example.com | test1234 | 一般ユーザー |
| テスト2 | testuser2 | test2@example.com | test1234 | 一般ユーザー |
| 新規 | newbie | newbie@example.com | newbie123 | 投稿0件 |

**注意:** 本番環境ではこれらのテストアカウントは使用しないでください。
