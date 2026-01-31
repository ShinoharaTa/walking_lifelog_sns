# StepLog ビジネスロジック設計

## 概要

本ドキュメントでは、StepLogアプリケーションのコアとなるビジネスロジックを定義します。  
すべてのロジックは設定変更可能な設計とし、アプリ運用中に調整できるようにします。

## ビジネスロジックフロー図

```mermaid
flowchart TB
    subgraph input [入力]
        Steps[歩数入力]
        Post[投稿作成]
        Reaction[リアクション]
    end

    subgraph logic [ビジネスロジック]
        SlotCalc[スロット計算]
        PointCalc[ポイント計算]
        RatingCalc[レーティング計算]
        ConfigMgr[設定管理]
    end

    subgraph output [出力]
        Slots[利用可能スロット]
        Points[獲得ポイント]
        Rating[レーティングティア]
    end

    Steps --> SlotCalc
    SlotCalc --> Slots
    Post --> PointCalc
    Reaction --> PointCalc
    Steps --> PointCalc
    PointCalc --> Points
    Points --> RatingCalc
    RatingCalc --> Rating
    ConfigMgr --> SlotCalc
    ConfigMgr --> PointCalc
    ConfigMgr --> RatingCalc
```

---

## 1. スロット計算ロジック

### 概要

歩数に応じて投稿可能なスロット数を計算します。  
「もっと投稿したいから歩く」という動機付けを生み出す核心的なロジックです。

### 計算式

```
利用可能スロット = min(floor(歩数 / steps_per_slot), max_slots_per_day)
```

### デフォルト設定

| 設定キー | デフォルト値 | 説明 |
|---------|-------------|------|
| `steps_per_slot` | 1000 | 1スロット獲得に必要な歩数 |
| `max_slots_per_day` | 20 | 1日あたりの最大スロット数 |

### 計算例

| 歩数 | 計算式 | 利用可能スロット |
|------|--------|-----------------|
| 500 | floor(500/1000) = 0 | 0 |
| 1000 | floor(1000/1000) = 1 | 1 |
| 3500 | floor(3500/1000) = 3 | 3 |
| 10000 | floor(10000/1000) = 10 | 10 |
| 25000 | min(25, 20) = 20 | 20（上限） |

### 残りスロット計算

```
残りスロット = 利用可能スロット - 使用済みスロット
```

### 次のスロット獲得までの歩数

```
次のスロット獲得歩数 = (現在のスロット数 + 1) * steps_per_slot
次のスロットまでの歩数 = 次のスロット獲得歩数 - 現在の歩数
```

### Rustコード例

```rust
pub struct SlotConfig {
    pub steps_per_slot: u32,
    pub max_slots_per_day: u32,
}

pub fn calculate_available_slots(step_count: u32, config: &SlotConfig) -> u32 {
    let calculated = step_count / config.steps_per_slot;
    std::cmp::min(calculated, config.max_slots_per_day)
}

pub fn calculate_steps_to_next_slot(step_count: u32, config: &SlotConfig) -> Option<u32> {
    let current_slots = calculate_available_slots(step_count, config);
    if current_slots >= config.max_slots_per_day {
        return None; // 既に上限に達している
    }
    let next_slot_steps = (current_slots + 1) * config.steps_per_slot;
    Some(next_slot_steps - step_count)
}
```

---

## 2. ポイント計算ロジック

### 概要

ユーザーの活動に応じてポイントを付与します。  
ポイントはレーティング計算の基礎となり、ユーザーのモチベーションを高めます。

### ポイント獲得アクション

| アクション | 設定キー | デフォルト値 | 説明 |
|-----------|---------|-------------|------|
| 歩数 | `points_per_step` | 0.1 | 1歩あたりのポイント |
| 投稿作成 | `points_per_post` | 50 | 1投稿あたりのポイント |
| リアクション送信 | `points_per_reaction_given` | 5 | リアクション送信時 |
| リアクション受信 | `points_per_reaction_received` | 10 | リアクション受信時 |

### 計算式

#### 日次歩数ポイント

```
歩数ポイント = floor(歩数 * points_per_step)
```

#### 投稿ポイント

```
投稿ポイント = points_per_post（固定）
```

#### リアクションポイント

```
送信者ポイント = points_per_reaction_given
受信者ポイント = points_per_reaction_received
```

### 累計ポイント計算

```
累計ポイント = 歩数ポイント合計 + 投稿ポイント合計 + リアクションポイント合計
```

### ポイント計算フロー

```mermaid
flowchart LR
    subgraph daily [日次処理]
        StepInput[歩数入力]
        StepPoints[歩数ポイント計算]
    end

    subgraph action [アクション]
        PostCreate[投稿作成]
        PostPoints[投稿ポイント]
        ReactionGive[リアクション送信]
        GivePoints[送信ポイント]
        ReactionReceive[リアクション受信]
        ReceivePoints[受信ポイント]
    end

    subgraph total [集計]
        TotalPoints[累計ポイント]
        UserStats[user_stats更新]
    end

    StepInput --> StepPoints
    StepPoints --> TotalPoints
    PostCreate --> PostPoints
    PostPoints --> TotalPoints
    ReactionGive --> GivePoints
    GivePoints --> TotalPoints
    ReactionReceive --> ReceivePoints
    ReceivePoints --> TotalPoints
    TotalPoints --> UserStats
```

### Rustコード例

```rust
pub struct PointConfig {
    pub points_per_step: f64,
    pub points_per_post: u32,
    pub points_per_reaction_given: u32,
    pub points_per_reaction_received: u32,
}

pub fn calculate_step_points(step_count: u32, config: &PointConfig) -> u32 {
    (step_count as f64 * config.points_per_step).floor() as u32
}

pub fn calculate_post_points(config: &PointConfig) -> u32 {
    config.points_per_post
}

pub fn calculate_reaction_points(is_sender: bool, config: &PointConfig) -> u32 {
    if is_sender {
        config.points_per_reaction_given
    } else {
        config.points_per_reaction_received
    }
}
```

---

## 3. レーティング計算ロジック

### 概要

累計ポイントに基づいてユーザーのレーティングティアを決定します。  
ティアが上がるとプロフィールにバッジが表示され、社会的証明になります。

### レーティングティア

| ティア名 | 日本語名 | 必要ポイント | アイコン |
|---------|---------|-------------|---------|
| walker | 散歩人 | 0 | 🚶 |
| traveler | 旅人 | 1,000 | 🧳 |
| adventurer | 冒険家 | 5,000 | ⛰️ |
| iron_legs | 鉄脚の聖者 | 20,000 | 🦿 |
| legend | レジェンド | 100,000 | 👑 |

### 設定形式

`rating_tiers` は JSON 形式で保存されます：

```json
{
  "walker": 0,
  "traveler": 1000,
  "adventurer": 5000,
  "iron_legs": 20000,
  "legend": 100000
}
```

### 計算ロジック

累計ポイントに基づいて、閾値を超えた最高のティアを返します。

```rust
use std::collections::HashMap;

pub fn calculate_rating_tier(total_points: u32, tiers: &HashMap<String, u32>) -> String {
    let mut sorted_tiers: Vec<(&String, &u32)> = tiers.iter().collect();
    sorted_tiers.sort_by(|a, b| b.1.cmp(a.1)); // 降順でソート

    for (tier_name, threshold) in sorted_tiers {
        if total_points >= *threshold {
            return tier_name.clone();
        }
    }
    
    "walker".to_string() // デフォルト
}
```

### レーティング更新タイミング

以下のタイミングでレーティングを再計算します：

1. 日次歩数の更新時
2. 投稿作成時
3. リアクション受信時

```mermaid
flowchart TD
    Event[ポイント変動イベント]
    Calc[累計ポイント取得]
    Rating[レーティング計算]
    Check{ティア変更あり?}
    Update[user_stats更新]
    Notify[通知送信]
    Done[完了]

    Event --> Calc
    Calc --> Rating
    Rating --> Check
    Check -->|Yes| Update
    Check -->|No| Done
    Update --> Notify
    Notify --> Done
```

---

## 4. 設定管理

### 設定の読み込み

設定は `app_config` テーブルから読み込み、メモリにキャッシュします。

```rust
use std::sync::RwLock;
use std::collections::HashMap;

pub struct AppConfigManager {
    cache: RwLock<HashMap<String, String>>,
}

impl AppConfigManager {
    pub fn new() -> Self {
        Self {
            cache: RwLock::new(HashMap::new()),
        }
    }

    pub fn load_from_db(&self, db: &Database) -> Result<(), Error> {
        let configs = db.query_all_configs()?;
        let mut cache = self.cache.write().unwrap();
        cache.clear();
        for config in configs {
            cache.insert(config.key, config.value);
        }
        Ok(())
    }

    pub fn get(&self, key: &str) -> Option<String> {
        let cache = self.cache.read().unwrap();
        cache.get(key).cloned()
    }

    pub fn get_as_u32(&self, key: &str) -> Option<u32> {
        self.get(key).and_then(|v| v.parse().ok())
    }

    pub fn get_as_f64(&self, key: &str) -> Option<f64> {
        self.get(key).and_then(|v| v.parse().ok())
    }

    pub fn update(&self, key: &str, value: &str, db: &Database) -> Result<(), Error> {
        db.update_config(key, value)?;
        let mut cache = self.cache.write().unwrap();
        cache.insert(key.to_string(), value.to_string());
        Ok(())
    }
}
```

### 設定変更の影響範囲

| 設定 | 影響範囲 | 備考 |
|-----|---------|------|
| `steps_per_slot` | 新規歩数入力から適用 | 過去のスロット計算には影響しない |
| `max_slots_per_day` | 新規歩数入力から適用 | 過去のスロット計算には影響しない |
| `points_per_step` | 新規歩数入力から適用 | 過去のポイントは再計算しない |
| `points_per_post` | 新規投稿から適用 | 過去の投稿ポイントは変更しない |
| `rating_tiers` | 即時適用 | 全ユーザーのティアを再計算可能 |

---

## 5. 投稿作成フロー

### 前提条件チェック

投稿作成時には以下のチェックを行います：

1. ユーザー認証済みか
2. 今日の歩数データが存在するか
3. 残りスロットがあるか
4. 投稿内容が有効か（文字数制限等）

### 投稿作成処理

```mermaid
flowchart TD
    Start[投稿リクエスト]
    Auth{認証チェック}
    GetSteps[今日の歩数取得]
    CheckSlots{スロット残あり?}
    Validate{バリデーション}
    CreatePost[投稿作成]
    UpdateSlots[スロット使用数更新]
    AddPoints[ポイント付与]
    UpdateRating[レーティング更新]
    Response[レスポンス]
    Error[エラーレスポンス]

    Start --> Auth
    Auth -->|NG| Error
    Auth -->|OK| GetSteps
    GetSteps --> CheckSlots
    CheckSlots -->|No| Error
    CheckSlots -->|Yes| Validate
    Validate -->|NG| Error
    Validate -->|OK| CreatePost
    CreatePost --> UpdateSlots
    UpdateSlots --> AddPoints
    AddPoints --> UpdateRating
    UpdateRating --> Response
```

### トランザクション処理

投稿作成は以下の操作を1つのトランザクションで行います：

```rust
pub async fn create_post(
    db: &Database,
    user_id: u32,
    content: &str,
    image_url: Option<&str>,
) -> Result<Post, Error> {
    db.transaction(|tx| {
        // 1. 今日の歩数データ取得
        let daily_steps = tx.get_daily_steps(user_id, today())?;
        
        // 2. スロットチェック
        let slots_remaining = daily_steps.slots_available - daily_steps.slots_used;
        if slots_remaining == 0 {
            return Err(Error::NoSlotsAvailable);
        }
        
        // 3. 投稿作成
        let slot_used = daily_steps.slots_used + 1;
        let post = tx.insert_post(user_id, content, image_url, daily_steps.step_count, slot_used)?;
        
        // 4. スロット使用数更新
        tx.update_slots_used(daily_steps.id, slot_used)?;
        
        // 5. ポイント付与
        let config = get_config();
        let points = config.points_per_post;
        tx.add_user_points(user_id, points)?;
        
        // 6. 統計更新
        tx.increment_user_stats(user_id, |stats| {
            stats.total_posts += 1;
            stats.total_points += points;
        })?;
        
        Ok(post)
    }).await
}
```

---

## 6. デフォルト設定値一覧

| 設定キー | デフォルト値 | 型 | 説明 |
|---------|-------------|------|------|
| `steps_per_slot` | 1000 | number | 1スロット獲得に必要な歩数 |
| `max_slots_per_day` | 20 | number | 1日あたりの最大スロット数 |
| `points_per_step` | 0.1 | number | 1歩あたりの基本ポイント |
| `points_per_post` | 50 | number | 1投稿あたりのポイント |
| `points_per_reaction_given` | 5 | number | リアクション送信時のポイント |
| `points_per_reaction_received` | 10 | number | リアクション受信時のポイント |
| `rating_tiers` | `{"walker":0,"traveler":1000,"adventurer":5000,"iron_legs":20000,"legend":100000}` | JSON | レーティング閾値 |
| `max_content_length` | 280 | number | 投稿の最大文字数 |

---

## 7. 将来の拡張ポイント

### 歩数自動取得対応

現在は手入力ですが、将来的にはHealthKit/Google Fit連携を想定：

```rust
pub trait StepProvider {
    async fn get_today_steps(&self, user_id: u32) -> Result<u32, Error>;
}

pub struct ManualStepProvider;
pub struct HealthKitStepProvider;
pub struct GoogleFitStepProvider;
```

### ボーナスポイントシステム

連続ログインや目標達成時のボーナス：

```rust
pub struct BonusConfig {
    pub consecutive_days_bonus: Vec<(u32, u32)>, // (日数, ボーナスポイント)
    pub step_milestone_bonus: Vec<(u32, u32)>,   // (歩数, ボーナスポイント)
}
```

### Nostr統合

投稿をNostrイベントとして発行：

```rust
pub trait PostPublisher {
    async fn publish(&self, post: &Post) -> Result<(), Error>;
}

pub struct LocalPublisher;
pub struct NostrPublisher {
    relay_urls: Vec<String>,
}
```
