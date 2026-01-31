import { PrismaClient } from "@prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import { hash } from "bcryptjs";
import path from "path";

const dbPath = path.join(process.cwd(), "prisma", "dev.db");
const adapter = new PrismaLibSql({ url: `file:${dbPath}` });
const prisma = new PrismaClient({ adapter });

// 日本語の名前リスト
const firstNames = [
  "春樹", "ゆき", "太郎", "さくら", "健一", "美香", "悠斗", "えみ", "たけし", "あやか",
  "りょう", "ななみ", "こうた", "まい", "しん", "ひろき", "あおい", "れん", "みさき", "そうた",
  "はるか", "ゆうき", "りこ", "かいと", "のぞみ", "たくや", "みお", "しょうた", "ゆい", "けんた",
  "あかり", "だいき", "さき", "ゆうと", "ここな", "りくと", "ひなた", "あすか", "たいが", "もえ",
  "こはる", "しゅん", "えりか", "ひかる", "さな", "たいち", "みゆ", "かずき", "りさ", "ともや",
  "いちか", "はやと", "まゆ", "けいた", "あんな", "そら", "ゆな", "りゅうせい", "さやか", "かける",
  "めい", "ひびき", "あみ", "こうき", "ゆりな", "しんや", "なつみ", "れいと", "かなで", "まさと",
  "すず", "ゆうすけ", "あいり", "たつや", "みなみ", "しょうご", "まりな", "かずや", "さおり", "ひろと",
  "あゆみ", "なおき", "ちひろ", "けんじ", "ももか", "りゅうた", "さつき", "たける", "わかな", "こうへい",
  "ほのか", "ゆうた", "ことね", "しょうま", "ありさ", "だいすけ", "れいな", "まなと", "みずき", "ゆうま"
];

const bioTemplates = [
  "毎日歩くことが生きがい。目標は年間400万歩！",
  "毎朝5時起きで1時間の散歩が日課です☀️",
  "週末は山へハイキング。平日は街歩き。",
  "通勤で毎日7000歩。意識して歩くようにしています。",
  "マラソンの練習中。歩くのも好きです。",
  "散歩しながら写真を撮るのが趣味📷",
  "大学生。キャンパスを歩き回ってます。",
  "子育て中のママ。ベビーカー押しながら歩いてます👶",
  "定年退職後、健康のために歩き始めました。",
  "運動不足解消のためにはじめました！",
  "エンジニア。リモートワークの合間に散歩してリフレッシュ💻",
  "柴犬と毎日お散歩🐕",
  "音楽を聴きながらの散歩が最高🎧",
  "ヨガインストラクター。歩く瞑想を実践中🧘‍♀️",
  "自然の中を歩くのが大好き。季節の花を探しています🌸",
  "会社員。昼休みに近所を散策するのが日課",
  "ダイエット目的で歩き始めたら楽しくなってきた",
  "歴史が好き。史跡巡りしながら歩いてます🏯",
  "カフェ巡りしながら歩くのが趣味☕",
  "健康診断で運動不足を指摘されて...がんばってます",
];

const postTemplates = [
  "今日も{steps}歩達成！毎日続けることが大事ですね💪",
  "朝の空気が気持ちいい。今年も健康第一でいきます！",
  "累計{total}万歩突破！コツコツ続けてきた成果",
  "おはようございます☀️ 今朝も早起きで散歩してきました！",
  "朝焼けがとてもきれいでした。早起きは三文の徳🌅",
  "今日で連続{days}日達成！習慣って大切",
  "週末ハイキング最高！山頂からの景色に感動⛰️",
  "今日は近所の公園を散策。意外と発見がある",
  "今日は一駅歩いてみた。意外と近かった！",
  "帰り道、新しいカフェを発見☕ 歩くといいことあるね",
  "通勤で毎日歩く。塵も積もれば山となる",
  "ランニング後のクールダウンウォーク。足が軽い！",
  "今日は休足日。でもちょっとだけ歩いた",
  "今日の1枚📷 冬の公園、静かで落ち着く",
  "光の加減が最高だった。散歩しながらの写真撮影楽しい！",
  "夕暮れ時の街並み、思わず立ち止まった",
  "キャンパス広いから授業間の移動だけで結構歩く",
  "就活中だけど、移動で意外と歩いてる",
  "子どもと公園でお散歩👶 落ち葉を踏むのが楽しいみたい",
  "ベビーカー押しながらの散歩、いい運動になる！",
  "今日も無理せずマイペースで歩きました。継続が大事。",
  "孫と一緒に散歩。楽しい時間でした",
  "3日目！少しずつ歩数増やしていきたい",
  "目標達成できた！嬉しい",
  "リモートワークの休憩に15分散歩。頭がすっきり💻",
  "打ち合わせ前の散歩、いいアイデア浮かんだ",
  "愛犬とお散歩🐕 今日はいつもより長めのコース",
  "雨上がりの公園、空気が澄んでいて気持ちいい",
  "新しいアルバム聴きながら散歩🎧 最高のBGM",
  "お気に入りのプレイリストで2時間歩けた",
  "歩く瞑想実践中🧘‍♀️ 呼吸を意識しながら一歩一歩",
  "自然の中でのマインドフルウォーク、心が整う",
  "冬の森も美しい。枯れ木のシルエットがアート🌲",
  "野鳥を発見！自然観察しながらの散歩は楽しい",
  "季節の変わり目、新しい発見がたくさん",
  "今日は天気が良くて最高の散歩日和☀️",
  "雲一つない青空の下を歩くのは気持ちいい",
  "少し肌寒いけど、歩くと体が温まる",
  "桜がちらほら咲き始めた🌸 春が近い",
  "紅葉が美しい季節。歩くのが楽しい🍁",
  "今日は友達と一緒に散歩。おしゃべりしながら楽しかった",
  "一人で黙々と歩くのも好き。考え事がはかどる",
  "今日は新しいルートを開拓！いつもと違う景色",
  "お気に入りのコース、何度歩いても飽きない",
  "今日の目標クリア！自分にご褒美あげよう",
  "歩数計見るのが楽しみになってきた",
  "ライバルに負けないようにがんばる！",
  "みんなの投稿見てモチベーション上がった",
  "今日もがんばった自分を褒めてあげよう👏",
  "明日も歩くぞ！おやすみなさい🌙",
];

// レーティングティア分布
const ratingDistribution = [
  { tier: "walker", probability: 0.30, minPoints: 0, maxPoints: 999 },
  { tier: "traveler", probability: 0.40, minPoints: 1000, maxPoints: 4999 },
  { tier: "adventurer", probability: 0.20, minPoints: 5000, maxPoints: 19999 },
  { tier: "iron_legs", probability: 0.08, minPoints: 20000, maxPoints: 99999 },
  { tier: "legend", probability: 0.02, minPoints: 100000, maxPoints: 200000 },
];

// リアクションタイプ
const reactionTypes = ["like", "cheer", "cool", "cute"];

// 場所リスト（店舗、公園、スポットなど）
const locationList = [
  // 公園
  "代々木公園", "新宿御苑", "上野公園", "井の頭公園", "日比谷公園",
  "芝公園", "昭和記念公園", "小金井公園", "駒沢オリンピック公園", "光が丘公園",
  // カフェ
  "スターバックス渋谷店", "ブルーボトルコーヒー表参道店", "タリーズ新宿店",
  "ドトール恵比寿店", "コメダ珈琲池袋店", "猿田彦珈琲代官山店",
  // 観光スポット
  "東京タワー", "東京スカイツリー", "浅草寺", "明治神宮", "皇居外苑",
  "六本木ヒルズ", "表参道ヒルズ", "東京駅丸の内口", "お台場海浜公園", "レインボーブリッジ",
  // 街・エリア
  "渋谷スクランブル交差点", "原宿竹下通り", "銀座中央通り", "下北沢", "吉祥寺サンロード",
  "中目黒", "自由が丘", "二子玉川", "三軒茶屋", "高円寺",
  // 商業施設
  "SHIBUYA109", "渋谷ヒカリエ", "新宿ルミネ", "池袋サンシャイン", "東京ミッドタウン",
  "ららぽーと豊洲", "アクアシティお台場", "品川シーサイド", "有楽町マルイ", "銀座三越",
  // 飲食店
  "一蘭渋谷店", "つけ麺屋やすべえ", "松屋銀座", "サイゼリヤ", "餃子の王将",
  "モスバーガー", "マクドナルド", "CoCo壱番屋", "吉野家", "すき家",
  // 自然スポット
  "多摩川沿い", "荒川河川敷", "隅田川テラス", "目黒川", "神田川沿い",
  "等々力渓谷", "高尾山", "奥多摩", "鎌倉江ノ島", "湘南海岸",
];

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateUsername(name: string, index: number): string {
  const suffix = ["walker", "steps", "daily", "active", "fit", "walk", "go", "run", "move", "life"];
  return `${name.toLowerCase().replace(/[^a-z]/g, "")}${index}_${pickRandom(suffix)}`;
}

function selectRatingTier(): { tier: string; points: number; steps: number } {
  const rand = Math.random();
  let cumulative = 0;
  
  for (const dist of ratingDistribution) {
    cumulative += dist.probability;
    if (rand <= cumulative) {
      const points = randomInt(dist.minPoints, dist.maxPoints);
      const steps = Math.floor(points * 10); // ポイントから歩数を概算
      return { tier: dist.tier, points, steps };
    }
  }
  
  // デフォルト（walker）
  return { tier: "walker", points: randomInt(0, 999), steps: randomInt(0, 9999) };
}

async function seed() {
  console.log("🌱 デモ用シードデータを投入します（100人分）...");

  // 既存データをクリア
  await prisma.reaction.deleteMany();
  await prisma.post.deleteMany();
  await prisma.dailySteps.deleteMany();
  await prisma.userStats.deleteMany();
  await prisma.user.deleteMany();
  await prisma.appConfig.deleteMany();
  console.log("  ✓ 既存データをクリア");

  // 初期設定を投入
  await prisma.appConfig.createMany({
    data: [
      { configKey: "steps_per_slot", configValue: "1000", description: "1スロット獲得に必要な歩数" },
      { configKey: "max_slots_per_day", configValue: "20", description: "1日あたりの最大スロット数" },
      { configKey: "points_per_step", configValue: "0.1", description: "1歩あたりの基本ポイント" },
      { configKey: "points_per_post", configValue: "50", description: "1投稿あたりのポイント" },
      { configKey: "points_per_reaction_given", configValue: "5", description: "リアクション送信時のポイント" },
      { configKey: "points_per_reaction_received", configValue: "10", description: "リアクション受信時のポイント" },
      { configKey: "rating_tiers", configValue: '{"walker":0,"traveler":1000,"adventurer":5000,"iron_legs":20000,"legend":100000}', description: "レーティング閾値" },
    ],
  });
  console.log("  ✓ 初期設定を投入");

  // パスワードハッシュ生成
  const passwordHash = await hash("123456789qwertyuio", 12);
  const createdUsers: { id: number; username: string }[] = [];

  // Ownerユーザーを最初に作成（デモ用メインユーザー）
  const owner = await prisma.user.create({
    data: {
      username: "owner",
      displayName: "Owner",
      email: "owner@demo.local",
      passwordHash,
      bio: "デモ用のメインユーザーです。歩いて、投稿して、楽しもう！🚶",
      ratingTier: "adventurer",
      stats: {
        create: {
          totalSteps: 15000,
          totalPosts: 0,
          totalReactionsReceived: 0,
          totalPoints: 8500,
          ratingTier: "adventurer",
        },
      },
    },
  });
  createdUsers.push({ id: owner.id, username: owner.username });
  console.log("  ✓ Ownerユーザーを作成");

  // 100人のサンプルユーザーを生成
  for (let i = 0; i < 100; i++) {
    const name = firstNames[i % firstNames.length];
    const username = `user${i + 1}_${name.toLowerCase().replace(/[^a-z]/g, "")}`;
    const { tier, points, steps } = selectRatingTier();
    const bio = pickRandom(bioTemplates);

    const user = await prisma.user.create({
      data: {
        username,
        displayName: name,
        email: `user${i + 1}@demo.local`,
        passwordHash,
        bio,
        ratingTier: tier,
        stats: {
          create: {
            totalSteps: steps,
            totalPosts: 0,
            totalReactionsReceived: 0,
            totalPoints: points,
            ratingTier: tier,
          },
        },
      },
    });
    createdUsers.push({ id: user.id, username: user.username });
  }
  console.log(`  ✓ サンプルユーザー 100人を作成（合計 ${createdUsers.length}人）`);

  // 投稿を作成（過去30日分に分散）
  const now = new Date();
  const createdPosts: { id: number; userId: number }[] = [];
  const postsPerUser: Map<number, number> = new Map();

  // 各ユーザーに5-20件の投稿を生成
  for (const user of createdUsers) {
    const numPosts = randomInt(5, 20);
    postsPerUser.set(user.id, numPosts);

    for (let j = 0; j < numPosts; j++) {
      const daysAgo = randomInt(0, 30);
      // UTCで日時を生成（過去の日時を確実に生成）
      const createdAt = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);
      // UTC時刻で設定（JSTの6-22時をUTCの21時-13時に変換）
      const hourJST = randomInt(6, 22);
      const minute = randomInt(0, 59);
      // JSTからUTCに変換（JST = UTC + 9時間なので、UTC = JST - 9時間）
      const hourUTC = hourJST - 9;
      createdAt.setUTCHours(hourUTC < 0 ? hourUTC + 24 : hourUTC, minute, 0, 0);

      const stepCount = randomInt(2000, 15000);
      const slotUsed = randomInt(1, Math.min(Math.floor(stepCount / 1000), 20));
      
      // 投稿テンプレートを選択して変数を置換
      let content = pickRandom(postTemplates);
      content = content
        .replace("{steps}", stepCount.toLocaleString())
        .replace("{total}", String(randomInt(10, 50)))
        .replace("{days}", String(randomInt(10, 100)));

      // 70%の確率で場所情報を付与
      const location = Math.random() < 0.7 ? pickRandom(locationList) : null;

      const post = await prisma.post.create({
        data: {
          userId: user.id,
          content,
          location,
          stepCount,
          slotUsed,
          createdAt,
          updatedAt: createdAt,
        },
      });
      createdPosts.push({ id: post.id, userId: user.id });
    }
  }
  console.log(`  ✓ 投稿 ${createdPosts.length} 件を作成`);

  // ユーザーの投稿数を更新
  for (const [userId, count] of postsPerUser) {
    await prisma.userStats.update({
      where: { userId },
      data: { totalPosts: count },
    });
  }

  // リアクションを作成（各投稿に2-10個）
  let reactionCount = 0;
  for (const post of createdPosts) {
    const numReactions = randomInt(2, 10);
    const reactedUsers = new Set<number>();

    for (let i = 0; i < numReactions; i++) {
      // ランダムなユーザーを選択（投稿者以外、重複なし）
      let reactorId: number;
      let attempts = 0;
      do {
        reactorId = pickRandom(createdUsers).id;
        attempts++;
      } while ((reactorId === post.userId || reactedUsers.has(reactorId)) && attempts < 10);

      if (attempts >= 10) continue;
      reactedUsers.add(reactorId);

      const reactionType = pickRandom(reactionTypes);

      try {
        await prisma.reaction.create({
          data: {
            userId: reactorId,
            postId: post.id,
            reactionType,
          },
        });
        reactionCount++;
      } catch {
        // 重複リアクションはスキップ
      }
    }
  }
  console.log(`  ✓ リアクション ${reactionCount} 件を作成`);

  // 受け取ったリアクション数を更新
  for (const user of createdUsers) {
    const receivedCount = await prisma.reaction.count({
      where: {
        post: { userId: user.id },
      },
    });
    await prisma.userStats.update({
      where: { userId: user.id },
      data: { totalReactionsReceived: receivedCount },
    });
  }

  // 過去21日間（3週間）+ 今日の歩数データを作成（全ユーザー）
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let totalStepRecords = 0;

  for (const user of createdUsers) {
    // ユーザーごとの基準歩数（個人差を出すため）
    const baseSteps = randomInt(4000, 12000);
    const stepVariance = randomInt(1000, 3000);
    
    // ユーザーごとにトレンドを設定（上昇/下降/横ばい）
    const trendType = Math.random();
    const trend = trendType < 0.5 ? 1 : trendType < 0.8 ? -1 : 0; // 50%上昇、30%下降、20%横ばい

    for (let daysAgo = 21; daysAgo >= 0; daysAgo--) {
      const stepDate = new Date(today);
      stepDate.setDate(stepDate.getDate() - daysAgo);
      
      // 曜日を取得（0=日曜、6=土曜）
      const dayOfWeek = stepDate.getDay();
      const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
      
      // 週末は歩数が増える傾向
      const weekendBonus = isWeekend ? randomInt(1000, 3000) : 0;
      
      // トレンドによる調整（1日あたり50〜150歩増減）
      const trendAdjustment = trend * (21 - daysAgo) * randomInt(50, 150);
      
      // ランダムな変動
      const randomVariation = randomInt(-stepVariance, stepVariance);
      
      // 最終的な歩数を計算（最低1000歩、最大20000歩）
      const stepCount = Math.max(1000, Math.min(20000, 
        baseSteps + weekendBonus + trendAdjustment + randomVariation
      ));
      
      const slotsAvailable = Math.min(Math.floor(stepCount / 1000), 20);
      // 過去のデータはスロットを消費している
      const slotsUsed = daysAgo > 0 
        ? randomInt(0, slotsAvailable) 
        : randomInt(0, Math.floor(slotsAvailable * 0.5));

      await prisma.dailySteps.create({
        data: {
          userId: user.id,
          stepDate,
          stepCount,
          slotsAvailable,
          slotsUsed,
        },
      });
      totalStepRecords++;
    }
  }
  console.log(`  ✓ 歩数データ ${totalStepRecords} 件を作成（22日分 x ${createdUsers.length}人）`);

  console.log("");
  console.log("🎉 シード完了！");
  console.log("");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("📊 デモデータ統計:");
  console.log(`   ユーザー数: ${createdUsers.length}人`);
  console.log(`   投稿数: ${createdPosts.length}件`);
  console.log(`   リアクション数: ${reactionCount}件`);
  console.log("");
  console.log("🔑 デモモード:");
  console.log("   任意のメールアドレスとパスワードでログイン可能");
  console.log("   ログイン後は「Owner」ユーザーとして操作できます");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
}

seed()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
