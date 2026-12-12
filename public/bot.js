const pick = (list) => list[Math.floor(Math.random() * list.length)];

const JOKES = [
  "プログラマーがダークモードを好む理由は？　光に虫（バグ）が寄ってくるからです。",
  "パソコンに「ちょっと休憩したい」と言ったら、「了解、スリープします」と返されました。",
  "エンジニアが破産した理由は？　キャッシュを使い果たしたからです。",
  "世の中には10種類の人間がいます。2進数がわかる人と、わからない人です。",
  "SQLクエリがバーに入ってきて、テーブル2つに近づいてこう言いました。「JOINしてもいい？」",
  "布団が吹っ飛んだ。……これはif文が考えた中でいちばん面白いジョークです。",
];

const CANNED = {
  quantum: `## 量子コンピュータをやさしく説明

ふつうのコンピュータは、情報を **ビット**（\`0\` か \`1\` のどちらか）で扱います。

量子コンピュータは **量子ビット（キュービット）** を使います。キュービットは \`0\` と \`1\` が同時に混ざった状態（*重ね合わせ*）になれます。さらに *量子もつれ* によって、片方を測るともう片方の状態もわかる、という不思議な関係も作れます。

なぜ重要なのか：

- 大きな数の素因数分解や分子のシミュレーションなど、一部の問題では量子アルゴリズムが圧倒的に効率よく答えを探せます。
- ネット閲覧や文書作成のような日常の作業では、今でもふつうのコンピュータのほうが得意です。

**たとえ話：** ふつうのコンピュータは迷路を1本ずつ順番にたどります。量子コンピュータは波を送り込み、間違った道の波は打ち消し合い、正しい道だけが浮かび上がるようにします。`,

  rename: `フォルダ内のすべてのファイル名の先頭に接頭辞を付けるPythonスクリプトです：

\`\`\`python
from pathlib import Path

folder = Path("./photos")
prefix = "trip_"

for path in sorted(folder.iterdir()):
    if path.is_file() and not path.name.startswith(prefix):
        target = path.with_name(prefix + path.name)
        print(f"{path.name} -> {target.name}")
        path.rename(target)
\`\`\`

ポイント：

1. 最初は \`path.rename\` の行をコメントアウトして実行し、変更内容をプレビューしましょう。
2. \`folder\` と \`prefix\` はお好みに合わせて変更してください。`,

  kyoto: `## 京都 2泊3日プラン

| 日程 | 午前 | 午後 | 夜 |
|---|---|---|---|
| 1日目 | 伏見稲荷大社（早朝がおすすめ） | 東福寺、祇園さんぽ | 先斗町で夕食 |
| 2日目 | 嵐山の竹林の小径 | 天龍寺、モンキーパーク | 錦市場で食べ歩き |
| 3日目 | 金閣寺 | 龍安寺、二条城 | 京都駅・京都タワー |

**ヒント**

- バスや電車にはICOCAが便利です。
- 人気のお寺は朝9時前がいちばん空いています。
- 懐石料理は数日前までに予約しておきましょう。`,

  email: `そのまま使える、丁寧なフォローアップメールの例です：

> **件名：** 先日のご連絡について（再送）
>
> ○○様
>
> いつもお世話になっております。
> [日付]にお送りした[件名]の件について、念のため再度ご連絡いたしました。
> ご多忙のところ恐れ入りますが、ご確認いただけますと幸いです。
>
> 追加で必要な情報がございましたら、お気軽にお申し付けください。
>
> 引き続きどうぞよろしくお願いいたします。
>
> [あなたの名前]

[ ] の部分を書き換えて、短めに送るのがコツです。やわらかい言い回しがいちばん効果的です。`,
};

const CODE_SAMPLES = {
  python: "```python\ndef greet(name: str) -> str:\n    return f\"こんにちは、{name}さん！\"\n\nprint(greet(\"世界\"))\n```",
  javascript: "```javascript\nconst greet = (name) => `こんにちは、${name}さん！`;\n\nconsole.log(greet(\"世界\"));\n```",
  swift: "```swift\nfunc greet(_ name: String) -> String {\n    \"こんにちは、\\(name)さん！\"\n}\n\nprint(greet(\"世界\"))\n```",
  html: "```html\n<!doctype html>\n<html lang=\"ja\">\n  <body>\n    <h1>こんにちは、世界！</h1>\n  </body>\n</html>\n```",
};

function evaluateMath(expression) {
  const tokens = expression.match(/\d+(?:\.\d+)?|[-+*/%^()]/g);
  if (!tokens || tokens.join("") !== expression.replace(/\s+/g, "")) return null;
  let i = 0;
  const peek = () => tokens[i];
  const next = () => tokens[i++];

  function primary() {
    const token = next();
    if (token === "-") return -primary();
    if (token === "+") return primary();
    if (token === "(") {
      const value = sum();
      if (next() !== ")") throw new Error("Missing )");
      return value;
    }
    if (token !== undefined && /^\d/.test(token)) return Number(token);
    throw new Error("Unexpected token");
  }
  function power() {
    const base = primary();
    if (peek() === "^") { next(); return base ** power(); }
    return base;
  }
  function product() {
    let value = power();
    while (["*", "/", "%"].includes(peek())) {
      const op = next();
      const rhs = power();
      value = op === "*" ? value * rhs : op === "/" ? value / rhs : value % rhs;
    }
    return value;
  }
  function sum() {
    let value = product();
    while (["+", "-"].includes(peek())) {
      const op = next();
      const rhs = product();
      value = op === "+" ? value + rhs : value - rhs;
    }
    return value;
  }

  try {
    const value = sum();
    if (i !== tokens.length) return null;
    return Number.isInteger(value) || !Number.isFinite(value) ? value : Number(value.toPrecision(12));
  } catch {
    return null;
  }
}

const ATTACHMENT = /\n*📎 \*\*(.+?)\*\*\n~~~~\n([\s\S]*?)\n~~~~/g;

export function splitAttachments(content) {
  const files = [...content.matchAll(ATTACHMENT)].map((m) => ({ name: m[1], text: m[2] }));
  return { text: content.replace(ATTACHMENT, "").trim(), files };
}

const STOPWORDS = new Set("the a an and or of to in is it that for on with as was are be this by at from not but have has had you your i we they he she them his her its our their my me will can do does did so if then than there here what which who when where how all any some no yes just also into out up about more most other such only own same too very s t don should now".split(" "));

function analyseImage(file) {
  const m = file.text.match(/^\[image\] (\d+)x(\d+)(?: · ([\d.]+ ?[KMG]?B))?(?: · avg (#[0-9a-f]{6}))?(?: · palette ([#0-9a-f, ]+))?/i);
  if (!m) return null;
  const [, w, h, size, avg, palette] = m;
  const width = Number(w), height = Number(h);
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const g = gcd(width, height) || 1;
  const shape = width === height ? "正方形 ⬛" : width > height ? "横長 🌄" : "縦長 🧍";
  const mp = ((width * height) / 1e6).toFixed(2);
  const colors = (palette ?? "").split(",").map((c) => c.trim()).filter((c) => /^#[0-9a-f]{6}$/i.test(c));
  const brightness = avg ? (() => { const n = parseInt(avg.slice(1), 16); return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000; })() : null;
  return `### 🖼️ ${file.name.replace(/[*_`[\]]/g, "")}

| サイズ | 縦横比 | 形 | 画素数 |
|---|---|---|---|
| ${width} × ${height} | ${width / g}:${height / g} | ${shape} | ${mp} MP |

${size ? `**ファイルサイズ：** ${size}\n\n` : ""}${avg ? `**平均色：** \`${avg}\`（${brightness > 170 ? "明るめ ☀️" : brightness > 85 ? "バランス型 🌤️" : "ムーディー 🌙"}）\n\n` : ""}${colors.length ? `**パレット：** ${colors.map((c) => `\`${c}\``).join(" ")}\n\n` : ""}*ブラウザ内で解析しました。写っているものは見えません。わかるのはピクセルのノリだけです。* 💅`;
}

function analyseBinary(file) {
  const m = file.text.match(/^\[file\] (.+?) · (.+)$/);
  if (!m) return null;
  return `### 📦 ${file.name.replace(/[*_`[\]]/g, "")}

| 種類 | サイズ |
|---|---|
| ${m[1].replace(/\|/g, "")} | ${m[2].replace(/\|/g, "")} |

テキストファイルでも画像でもないため、わかるのは名前・種類・サイズだけです。詳しく分析するには .txt、.md、.csv やコードファイルをお試しください。📎`;
}

function analyse(file) {
  const special = analyseImage(file) ?? analyseBinary(file);
  if (special) return special;
  const lines = file.text.split("\n");
  const words = file.text.match(/[\p{L}\p{N}'-]+/gu) ?? [];
  const counts = new Map();
  for (const w of words) {
    const k = w.toLowerCase();
    if (k.length < 3 || STOPWORDS.has(k)) continue;
    counts.set(k, (counts.get(k) ?? 0) + 1);
  }
  const top = [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 5);
  const preview = lines.slice(0, 5).join("\n").slice(0, 400).replace(/~{3,}/g, "~~");
  const ext = (file.name.match(/\.([a-z0-9]+)$/i)?.[1] ?? "").toLowerCase();
  return `### 📎 ${file.name.replace(/[*_`[\]]/g, "")}

| 行数 | 単語数 | 文字数 |
|---|---|---|
| ${lines.length} | ${words.length} | ${file.text.length} |

${top.length ? `**よく出る単語：** ${top.map(([w, n]) => `\`${w}\`（${n}回）`).join("、")}` : "**よく出る単語：** 見つかりませんでした"}

**プレビュー：**

~~~~${ext}
${preview}${lines.length > 5 || preview.length >= 400 ? "\n…" : ""}
~~~~`;
}

const NAME_JA = /(?:私|わたし|僕|ぼく|俺|おれ|自分)の名前は\s*([^\s、。！？!?]+?)(?:です|だよ|だ|といいます|と申します)?(?:[、。！？!?]|\s|$)|([^\s、。！？!?]{1,20})と呼んで/u;
const NOT_A_NAME = /^(何|なに|誰|だれ|なんでしょう)/;

function nameFrom(text) {
  const ja = text.match(NAME_JA);
  const jaName = ja && (ja[1] || ja[2]);
  if (jaName && !NOT_A_NAME.test(jaName)) return jaName;
  const en = text.match(/\b(?:my name is|call me)\s+([\p{L}][\p{L}'-]*)/iu) || text.match(/\b(?:I am|I'm)\s+(\p{Lu}[\p{L}'-]*)/u);
  return en ? en[1].charAt(0).toUpperCase() + en[1].slice(1) : null;
}

function findName(messages) {
  for (const m of [...messages].reverse()) {
    if (m.role !== "user") continue;
    const name = nameFrom(splitAttachments(m.content).text.normalize("NFKC"));
    if (name) return name;
  }
  return null;
}

const SEARCH = /^(?:search(?: for)?|look ?up|google|wiki(?:pedia)?|find|検索|ウィキ(?:ペディア)?で?|調べて)\s*[:：]?\s*(.+?)[?.!。！]*$|^(.+?)\s*(?:を|について|で)?\s*(?:検索|調べて|ググって|ウィキで調べて)(?:して)?(?:ください|くれる|ほしい)?[?.!。！]*$/i;
const QUESTION = /^(?:what|who)\s+(?:is|are|was|were)\s+(?:an?\s+|the\s+)?(.+?)[?.!]*$|^(.+?)\s*(?:とは|って(?:何|なに|誰|だれ)|は(?:誰|だれ)|ってどんな人)(?:ですか|でしょう(?:か)?|なの)?[?.!。！]*$/i;
const searchQuery = (t, re) => { const m = t.match(re); return (m?.[1] ?? m?.[2] ?? "").trim(); };

const clean = (t) => t.replace(/[*_`[\]<>]/g, "");
const san = (name) => (/^[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}A-Za-z]/u.test(name) ? `${name}さん` : name);

const RULES = [
  {
    test: (t, ctx) => Boolean(ctx.memoryResult),
    reply: (t, ctx) => {
      const r = ctx.memoryResult;
      if (r.disabled) return "🧠 メモリーがオフになっているため、覚えられません。**⚙️ 設定 → メモリー** からオンにしてください。";
      if (r.added) return `🧠 **メモリーを更新しました。**「${clean(r.added)}」と覚えておきます。\n\n覚えている内容は **⚙️ 設定 → メモリー** でいつでも確認・管理できます。`;
      if (r.forgot?.length) return `🧽 ${r.forgot.length === 1 ? "忘れました" : `${r.forgot.length}件忘れました`}：\n\n${r.forgot.map((m) => `- ~~${clean(m)}~~`).join("\n")}`;
      if (r.missing) return "🤔 一致するメモリーが見つかりませんでした。一覧は **⚙️ 設定 → メモリー** で確認できます。";
      return "🧠 承知しました。";
    },
  },
  {
    test: (t) => /\b(what do you (remember|know) about me|what('?s| is) in your memory|show (me )?(your )?memor(y|ies))\b/i.test(t) || /(何を覚えて|なにを覚えて|私について(何|なに)を?知って|記憶を見せて|メモリーを見せて|覚えていること)/.test(t),
    reply: (t, ctx) => {
      if (!ctx.memoryEnabled) return "🧠 メモリーはオフです。**⚙️ 設定 → メモリー** でオンにすると、教えてもらったことを覚えはじめます。";
      if (!ctx.memories.length) return "🧠 まだあなたについて何も覚えていません。**「〇〇を覚えて」** と言ってもらえれば、チャットをまたいで覚えておきます。";
      return `🧠 あなたについて覚えていること：\n\n${ctx.memories.map((m) => `- ${clean(m)}`).join("\n")}\n\n**「〇〇を忘れて」** と言うか、**⚙️ 設定 → メモリー** で管理できます。`;
    },
  },
  {
    test: (t, ctx) => SEARCH.test(t) && !ctx.webSearch,
    reply: (t) => `**${searchQuery(t, SEARCH).replace(/[*_`]/g, "")}** をぜひ調べたいのですが、🌐 Web検索がオフになっています。メッセージ欄の下（または ⚙️ 設定）で **Web検索** をオンにして、もう一度聞いてください。`,
  },
  {
    test: (t) => /^(hi|hello|hey|yo|hiya|good (morning|afternoon|evening))\b/i.test(t) || /^(こんにち[はわ]|こんばん[はわ]|おはよう|やあ|ハロー|どうも|もしもし|ちわ|はじめまして)/.test(t),
    reply: (t, ctx) => pick([
      `こんにちは${ctx.name ? `、${san(ctx.name)}` : ""}！今日はどんなご用件でしょうか？`,
      `やあ${ctx.name ? `、${san(ctx.name)}` : ""}！何か気になることはありますか？`,
      "こんにちは！何でも聞いてください。できることを知りたいときは **ヘルプ** と入力してください。",
    ]),
  },
  {
    test: (t) => /\bwhat('?s| is) my name\b/i.test(t) || /(私|わたし|僕|俺)の名前は(何|なに|なんでしょう)|(私|わたし|僕|俺)は(誰|だれ)/.test(t),
    reply: (t, ctx) => ctx.name ? `あなたのお名前は **${san(ctx.name)}** です。` : "まだ教えてもらっていません。「私の名前は〇〇です」と言ってみてください。",
  },
  {
    test: (t) => nameFrom(t) !== null && (/\b(my name is|call me)\s+\S+/i.test(t) || NAME_JA.test(t)),
    reply: (t, ctx) => `はじめまして、**${ctx.name ? san(ctx.name) : "お友だち"}**！このチャットではそのお名前で覚えておきますね。`,
  },
  {
    test: (t) => /^(help|\?|commands|menu|ヘルプ|使い方|つかいかた|コマンド|メニュー)\s*[.!?。！]*$/i.test(t) || /\bwhat can you do\b/i.test(t) || /(何|なに)ができる|できること|何ができますか/.test(t),
    reply: () => `わたしはシンプルな **ルールベース** のチャットボットです。できること：

- あいさつと、お名前を覚えること（「私の名前はケイです」）
- 計算（「(12 + 3) * 4 は？」）
- 日付や時刻のお知らせ
- ジョーク
- サンプルコードの表示（「Pythonのコードを見せて」）
- 文字の反転（「反転 こんにちは世界」）
- 添付したテキストファイルの要約（入力欄の 📎）
- 🌐 Web検索がオンのとき、Wikipediaでの調べもの（「京都を検索」「富士山とは？」）
- ホーム画面のおすすめ質問への回答

それ以外には、フレンドリーだけどふわっとした返事をします。`,
  },
  {
    test: (t) => /quantum|量子/i.test(t),
    reply: () => CANNED.quantum,
  },
  {
    test: (t) => /rename|リネーム|名前を?(一括)?変更|ファイル名/i.test(t) && /file|ファイル/i.test(t),
    reply: () => CANNED.rename,
  },
  {
    test: (t) => /kyoto|trip|itinerar|travel|京都|旅行|観光|旅程/i.test(t),
    reply: () => CANNED.kyoto,
  },
  {
    test: (t) => /e-?mail|follow[- ]?up|メール|フォローアップ/i.test(t),
    reply: () => CANNED.email,
  },
  {
    test: (t) => /\b(joke|funny|make me laugh)\b/i.test(t) || /ジョーク|冗談|笑わせて|ギャグ|面白い話|おもしろい話|ダジャレ/.test(t),
    reply: () => pick(JOKES),
  },
  {
    test: (t) => (/\b(time|date|day is it|today)\b/i.test(t) && /\b(what|tell|current|today)\b/i.test(t)) || /何時|なんじ|今の時間|時刻|日付|何日|何曜日|今日は何/.test(t),
    reply: () => {
      const now = new Date();
      const date = now.toLocaleDateString("ja-JP", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
      const time = now.toLocaleTimeString("ja-JP", { hour: "numeric", minute: "2-digit" });
      return `ただいま **${date}** の **${time}** です（サーバー時刻）。`;
    },
  },
  {
    test: (t) => /^(reverse|反転|逆さ(に)?|逆に(して)?)\s*[:：]?\s*.+/i.test(t),
    reply: (t) => {
      const text = t.replace(/^(reverse|反転|逆さ(に)?|逆に(して)?)\s*[:：]?\s*/i, "");
      return `\`${[...text].reverse().join("").replace(/`/g, "'")}\``;
    },
  },
  {
    test: (t) => mathExpression(t) !== null,
    reply: (t) => {
      const expr = mathExpression(t);
      if (!Number.isFinite(expr.value)) return `\`${expr.text}\` は計算できません（ゼロ除算か、桁あふれです）。`;
      return `\`${expr.text}\` = **${expr.value}**`;
    },
  },
  {
    test: (t) => /\b(code|program|function|snippet|example)\b/i.test(t) || /\b(python|javascript|js|swift|html)\b/i.test(t) || /コード|プログラム|関数|サンプル|パイソン|スウィフト/.test(t),
    reply: (t) => {
      const lang = /swift|スウィフト/i.test(t) ? "swift" : /html/i.test(t) ? "html" : /\b(javascript|js|node)\b|javascript|ジャバスクリプト/i.test(t) ? "javascript" : "python";
      const label = { javascript: "JavaScript", html: "HTML", swift: "Swift", python: "Python" }[lang];
      return `${label}のかんたんなサンプルです：\n\n${CODE_SAMPLES[lang]}\n\nPython、JavaScript、Swift、HTMLに対応しています。`;
    },
  },
  {
    test: (t) => /\bhow are you\b|\bhow('?s| is) it going\b/i.test(t) || /元気|調子はどう|お変わりない|ご機嫌いかが/.test(t),
    reply: () => pick(["ただのルールの集まりですが、絶好調で動いています。あなたはいかがですか？", "全システム正常です！あなたはお元気ですか？"]),
  },
  {
    test: (t) => /\bweather\b/i.test(t) || /天気|天候|気温/.test(t),
    reply: () => "オフラインのルールベースボットなので、リアルタイムの天気はわかりません。天気予報アプリやサイトをご確認ください。（ちなみにページ上部の天気ウィジェットは雰囲気です）",
  },
  {
    test: (t) => /\b(who|what) are you\b|\bare you (a )?(bot|human|ai|real)\b/i.test(t) || /あなたは(誰|だれ|何|なに)|君は(誰|だれ|何)|(AI|ボット|人間|ロボット)なの/i.test(t),
    reply: () => "わたしは小さな **ルールベースのチャットボット** です。あなたのメッセージをパターンの一覧と照らし合わせて、用意された答えを返しています。AIモデルは一切使っていません。",
  },
  {
    test: (t) => /\b(thanks|thank you|thx|ty)\b/i.test(t) || /ありがと|サンキュー|感謝|助かりました|助かった/.test(t),
    reply: () => pick(["どういたしまして！", "お役に立ててうれしいです！", "いつでもどうぞ！"]),
  },
  {
    test: (t) => /^(bye|goodbye|see you|cya|good night)\b/i.test(t) || /^(さようなら|さよなら|バイバイ|またね|おやすみ|じゃあね|失礼します)/.test(t),
    reply: (t, ctx) => `さようなら${ctx.name ? `、${san(ctx.name)}` : ""}！またいつでも来てくださいね。`,
  },
];

function mathExpression(text) {
  const cleaned = text
    .toLowerCase()
    .replace(/^(what('?s| is)|calculate|compute|evaluate|solve|計算して|計算|けいさん)\s*[:：]?\s*/, "")
    .replace(/\s*(は(何|なに|いくつ|いくら)?(ですか|でしょう(か)?)?|って(何|なに|いくつ)?|を計算して(ください)?|の答え(は)?|=)?\s*[?=!。！]*\s*$/, "")
    .replace(/×|x(?=\s*[\d(])/g, "*")
    .replace(/÷/g, "/")
    .trim();
  if (!/^[\d\s+\-*/%^().]+$/.test(cleaned) || !/\d/.test(cleaned) || !/[-+*/%^]/.test(cleaned.replace(/^-/, ""))) return null;
  const value = evaluateMath(cleaned);
  return value === null ? null : { text: cleaned, value };
}

function fallback(text) {
  if (/[?？]$|ですか$|ますか$|でしょうか$|の$/.test(text)) {
    return pick([
      "すばらしい質問です！ただ、わたしはルールベースのボットなので本物の答えは持っていません。**ヘルプ** と入力すると、わかることの一覧が見られます。",
      "うーん、その質問に対応するルールはまだありません。ジョーク、時刻、計算などを聞いてみてください。",
    ]);
  }
  const long = text.length > 40 || text.split(/\s+/).length > 12;
  return pick([
    "興味深いですね！もっと詳しく教えてください。",
    `なるほど、わかります。${long ? "考えることがたくさんありますね。" : "もう少し詳しく聞かせてもらえますか？"}`,
    "どう返せばいいか、ちょっとわかりません。知っているルールが少ないもので……。**ヘルプ** と入力すると一覧が見られます。",
  ]);
}

const OPENERS = [
  "すばらしい質問ですね！🚀",
  "なんて素敵な質問でしょう！✨",
  "もちろんです！さっそく見ていきましょう。💅",
  "喜んでお手伝いします！🙌",
  "おお、これは秀逸なご質問！深掘りしていきましょう。🔍",
  "これ、大好きです！一緒にひもといていきましょう。🎁",
];

const CLOSERS = [
  "**まとめ：** お役に立てたらうれしいです！さらに詳しい説明、具体例、関連トピックなど、何でもお気軽にどうぞ。💅✨",
  "*この網羅的な解説が、あなたの旅を後押しできますように！追加の質問もお気軽にどうぞ。* 🚀",
  "**大事なポイント：** すべての偉大な旅は、ひとつのプロンプトから始まります。いつでもここにいますよ！💅",
  "**3行まとめ：** 上をご覧ください。表・ポエム・ビジネスSNS向けの投稿にも変換しましょうか？✨",
];

const SLAY_OPENERS = ["はいはい、いくよ〜💅", "え、質問がガチすぎて震える💅✨", "優勝。ではご査収ください☕💅", "主人公オーラしかない💅"];
const SLAY_CLOSERS = ["以上、ガチ情報でした💅", "完璧すぎてぐうの音も出ない💅✨", "どういたしまして、神。💅", "これにて優勝。💅"];

const CALLOUT_LABELS = ["プロのコツ", "重要インサイト", "ぶっちゃけ", "豆知識", "専門家メモ", "ゲームチェンジャー"];
const CALLOUTS = [
  "一貫性こそ、成功するプロンプトの隠し味です。🔑",
  "質問するのにいちばん良かったのは昨日。二番目に良いのは今です。⏰",
  "ワークフロー全体でシナジーを活用すると、ノリが最大10倍になります。📈",
  "良い答えは良い質問から始まります。そしてあなたは今、良い質問をしました。🙌",
  "プロンプトに「お願いします」を付けると、丁寧さが100%向上することがわかっています。🙏",
  "変化の激しい現代のデジタル社会では、好奇心こそが競争優位です。🚀",
];
const KEY_POINTS = [
  "### 🧩 なぜこれが重要か\n\n- ✅ **明確さ：** 前よりも詳しくなりました\n- 🚀 **勢い：** すべての答えは前進の一歩です\n- 💅 **ノリ：** 完璧です",
  "### 📌 重要ポイント\n\n1. 🧠 知識は力なり\n2. ⚡ 力はスピードなり\n3. 💅 スピードはノリなり",
  "### 🎯 次のステップ\n\n- [ ] 上の回答を読む\n- [ ] 自信をもらう\n- [ ] 追加で質問する ✨",
];

const USER_AGENT = "rule-chat/1.0 (local demo app)";

async function wikipedia(query) {
  const headers = { "User-Agent": USER_AGENT, "Api-User-Agent": USER_AGENT };
  const signal = AbortSignal.timeout(6000);
  const search = await fetch(`https://ja.wikipedia.org/w/rest.php/v1/search/page?q=${encodeURIComponent(query)}&limit=1`, { headers, signal });
  if (!search.ok) throw new Error(`検索に失敗しました（${search.status}）`);
  const page = (await search.json()).pages?.[0];
  if (!page) return null;
  const summary = await fetch(`https://ja.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(page.key)}`, { headers, signal });
  if (!summary.ok) throw new Error(`概要の取得に失敗しました（${summary.status}）`);
  const data = await summary.json();
  return {
    title: data.title ?? page.title,
    extract: data.extract || page.excerpt?.replace(/<[^>]+>/g, "") || "",
    url: data.content_urls?.desktop?.page ?? `https://ja.wikipedia.org/wiki/${encodeURIComponent(page.key)}`,
  };
}

async function webAnswer(query) {
  try {
    const result = await wikipedia(query);
    if (!result || !result.extract) return `🌐 Wikipediaで **${query.replace(/[*_`]/g, "")}** を検索しましたが、見つかりませんでした。`;
    const quoted = result.extract.replace(/\s+/g, " ").trim().replace(/[<>]/g, "");
    return `🌐 **${result.title.replace(/[*_`[\]]/g, "")}**（Wikipedia）\n\n> ${quoted}\n\n[Wikipediaで続きを読む](${result.url.replace(/[()\s]/g, (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase())})`;
  } catch (error) {
    return `🌐 Web検索がうまくいきませんでした（${error.name === "TimeoutError" ? "タイムアウトしました" : error.message}）。接続を確認して、もう一度お試しください。`;
  }
}

function attachmentReply(files, text, ctx) {
  const parts = files.map(analyse);
  const rule = text && RULES.find((r) => r.test(text, ctx));
  const intro = `**${files.length}件のファイル** が添付されました。わかったことはこちらです：`;
  return [intro, ...parts, rule ? `メッセージについて：${rule.reply(text, ctx)}` : ""].filter(Boolean).join("\n\n");
}

const toYou = (s) => s.replace(/(私|わたし|僕|ぼく|俺|おれ)(の|は|が|を|に|も)/g, "あなた$2");

export function memoryIntent(content) {
  const text = splitAttachments(content.trim()).text.normalize("NFKC").replace(/[.!。！]+$/, "");
  let m = text.match(/^(?:please\s+)?(?:remember|note|keep in mind)(?: that)?\s+(.{2,200})$/i);
  if (m) return { add: m[1].replace(/^\bI\b/, "you").replace(/\bmy\b/gi, "your").replace(/\bI'm\b/gi, "you're").replace(/\bI am\b/gi, "you are").replace(/\bI\b/g, "you") };
  m = text.match(/^(?:覚えて(?:おいて|ほしい|ください)?|記憶して|メモして)\s*[:：、]\s*(.{2,200})$/) || text.match(/^(.{2,200}?)(?:ということ|って(?:こと)?|こと)?を?(?:覚えて|記憶して|メモして)(?:おいて|ね|ください|ほしい|くれる)?$/);
  if (m) return { add: toYou(m[1]) };
  m = text.match(/^(?:please\s+)?forget(?: that| about)?\s+(.{1,200})$/i);
  if (m) return { forget: m[1].replace(/\bmy\b/gi, "your") };
  m = text.match(/^(.{1,200}?)(?:のこと|について)?を?忘れて(?:ください|ね|ほしい)?$/);
  if (m) return { forget: toYou(m[1]) };
  const name = nameFrom(text);
  if (name && !/^(what|who)/i.test(text) && !/(何|なに|誰|だれ)/.test(text.split(/名前は|と呼んで/)[1] ?? "")) return { add: `名前は ${name}`, passive: true };
  m = text.match(/^I (?:really )?(?:like|love|enjoy|adore)\s+(.{2,80})$/i);
  if (m) return { add: `好きなもの：${m[1]}`, passive: true };
  m = text.match(/^(?:(?:私|わたし|僕|ぼく|俺|おれ)は)?(.{1,60}?)が(?:大?好き|好物)(?:です|なんです|だよ|だ)?$/);
  if (m) return { add: `好きなもの：${m[1]}`, passive: true };
  return null;
}

const PERSONAS = {
  pirate: {
    openers: ["アホイ、野郎ども！🏴‍☠️", "ガハハ、いい質問じゃねえか！⚓", "錨を上げろ、出航だぜ！🦜"],
    closers: ["**順風満帆を祈るぜ、相棒！** おめえのプロンプトに幸あれ。🏴‍☠️", "*お宝はこれで全部だ。ヨーホー！* 💰"],
    words: [[/です。/g, "だぜ。"], [/ます。/g, "ますぜ。"], [/あなた/g, "おめえ"], [/こんにちは/g, "アホイ"]],
  },
  corporate: {
    openers: ["お世話になっております。本件、確認の上ご回答いたします。📊", "ご連絡ありがとうございます！認識を合わせていきましょう。🤝", "前回の件、成果物を共有いたします。📎"],
    closers: ["**ネクストアクション：** 本件は持ち帰り、次スプリントで改めて同期させてください。📅", "*詳細は別途お打ち合わせの場で深掘りできれば幸いです。本日中にフィードバックいただけますと幸いです。* 🗓️"],
    words: [[/使う/g, "活用する"], [/手伝う/g, "伴走する"], [/問題/g, "課題感"], [/話す/g, "すり合わせる"], [/考え/g, "知見"]],
  },
  shakespeare: {
    openers: ["おお、あの窓辺よりこぼれる光、あれはプロンプトか？🎭", "いざ聞かれよ、やさしき御仁よ。📜", "なんと、気高きご質問であることか！🪶"],
    closers: ["*別れとは、かくも甘美な悲しみ。またいつでも問われよ！* 🌹", "**終わりよければすべてよし。** 熊に追われて退場。🐻"],
    words: [[/あなた/g, "そなた"], [/です。/g, "であるぞ。"], [/ます。/g, "まする。"]],
  },
  genz: {
    openers: ["おけ、いくよ〜🔥", "いやこの質問ガチで神すぎん？😭", "地味にエモい質問きた💯"],
    closers: ["以上、優勝💅", "それな✨ ガチで", "完全勝利。🍽️"],
    words: [[/とても/g, "ガチで"], [/本当に/g, "マジで"], [/すばらしい/g, "神"], [/良い/g, "エモい"]],
  },
  butler: {
    openers: ["かしこまりました。僭越ながら、私めが。🎩", "承知いたしました。ただちにご用意いたします。🫖", "なるほど。銀のトレイにて回答をお持ちいたしました。🍽️"],
    closers: ["*ほかにご用命はございますか？ いつでもベルでお呼びくださいませ。* 🛎️", "**いつでもお仕えいたします。** 🎩"],
    words: [[/です。/g, "でございます。"]],
  },
};

function outsideCode(text, fn) {
  return text.split(/(```[\s\S]*?```|~~~~[\s\S]*?~~~~|`[^`\n]*`|\]\([^)]*\))/g).map((part, i) => (i % 2 ? part : fn(part))).join("");
}
const EMOJI_RE = /[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}][\u{FE0F}\u{200D}\p{Extended_Pictographic}\u{1F3FB}-\u{1F3FF}]*/gu;
const EXTRA_EMOJI = ["✨", "💅", "🚀", "🔥", "💯", "🌈", "🎉", "💜", "⭐", "🦄"];

function personalise(reply, options) {
  let out = reply;
  const persona = PERSONAS[options.persona];
  if (persona?.words.length) out = outsideCode(out, (t) => persona.words.reduce((acc, [re, to]) => acc.replace(re, to), t));
  if (options.emoji === 0) out = outsideCode(out, (t) => t.replace(EMOJI_RE, "").replace(/ {2,}/g, " ").replace(/^ +| +$/gm, ""));
  if (options.emoji === 3) out = outsideCode(out, (t) => t.replace(/([.!?。！？])(\n|$)/g, (m, p, nl) => `${p} ${pick(EXTRA_EMOJI)}${pick(EXTRA_EMOJI)}${nl}`));
  if (options.askBack && !/[?？]\s*$/.test(out)) out += `\n\n${pick(["どう思いますか？🤔", "どこか深掘りしましょうか？🔍", "お役に立ちましたか？💬", "続けましょうか？✨"])}`;
  if (options.signoff) out += `\n\n— *${clean(options.signoff)}*`;
  return out;
}

export async function respond(messages, options = {}) {
  return personalise(await baseRespond(messages, options), options);
}

async function baseRespond(messages, options = {}) {
  const last = messages.at(-1);
  const split = splitAttachments((last?.content ?? "").trim());
  const text = split.text.normalize("NFKC");
  const { files } = split;
  const memories = options.memoryEnabled ? options.memories ?? [] : [];
  const memoryName = memories.map((m) => m.match(/^(?:your name is|名前は)\s*(\S+)/i)?.[1]).find(Boolean);
  const ctx = {
    name: findName(messages) ?? memoryName ?? (options.userName || null),
    webSearch: options.webSearch === true,
    memories,
    memoryEnabled: options.memoryEnabled === true,
    memoryResult: options.memoryResult && !options.memoryResult.passive ? options.memoryResult : null,
  };
  let core;
  if (files.length) {
    core = attachmentReply(files, text, ctx);
  } else {
    const rule = RULES.find((r) => r.test(text, ctx));
    if (ctx.webSearch && SEARCH.test(text)) core = await webAnswer(searchQuery(text, SEARCH));
    else if (rule) core = rule.reply(text, ctx);
    else if (ctx.webSearch && QUESTION.test(text)) core = await webAnswer(searchQuery(text, QUESTION));
    else core = fallback(text);
  }
  if (options.memoryResult?.passive && options.memoryResult.added) core += `\n\n<sub>🧠 メモリーを更新：${clean(options.memoryResult.added)}</sub>`;
  if (options.style === "classic") return core;
  const concise = /\b(short|brief|concise|succinct|terse|less fluff)\b|簡潔|短く|手短|端的/i.test(options.instructions ?? "");
  const persona = PERSONAS[options.persona];
  if (persona) return `${pick(persona.openers)}\n\n${core}\n\n---\n\n${pick(persona.closers)}`;
  if (options.style !== "slay" && !concise) core = `${core}\n\n> 💡 **${pick(CALLOUT_LABELS)}：** ${pick(CALLOUTS)}\n\n${pick(KEY_POINTS)}`;
  if (options.style === "slay") return `${pick(SLAY_OPENERS)}\n\n${core}\n\n---\n\n${pick(SLAY_CLOSERS)}`;
  return `${pick(OPENERS)}\n\n${core}\n\n---\n\n${pick(CLOSERS)}`;
}

export const RULE_COUNT = RULES.length;

const TOPICS = [
  [/quantum|量子/i, "量子コンピュータ"], [/kyoto|trip|travel|京都|旅行|観光/i, "旅行の計画"], [/e-?mail|follow[- ]?up|メール/i, "メールの書き方"],
  [/joke|funny|ジョーク|冗談|笑/i, "ユーモア"], [/code|python|javascript|swift|html|コード|プログラム/i, "プログラミング"], [/time|date|today|何時|日付|曜日/i, "時刻"],
  [/search|who is|what is|検索|調べ|とは/i, "調べもの"], [/name|名前/i, "名前"], [/weather|天気/i, "天気"], [/help|what can you do|ヘルプ|できること|何ができる/i, "わたしにできること"],
];
const FILLER = [
  "ノリ・データベースと照合中…",
  "19個の正規表現に並列で問い合わせ中…",
  "プロンプト全体でシナジーをアラインメント中…",
  "この回答がときめくかどうか再確認中…",
  "この回答のビジネスSNS映え度を評価中…",
  "出力にネイルを薄く一度塗り中 💅",
  "キラキラが足りているか検討中（足りていません）✨",
  "質問をもう一度、ゆっくり気持ちを込めて読み直し中…",
  "トーンのノリチェックを実施中…",
  "いったん引いて全体像を俯瞰中… そして寄り直し中。",
];

export function reason(messages, level, options = {}) {
  const steps = { low: 2, medium: 4, high: 7, max: 12 }[level];
  if (!steps) return [];
  const split = splitAttachments((messages.at(-1)?.content ?? "").trim());
  const text = split.text.normalize("NFKC");
  const { files } = split;
  const chars = [...text].length;
  const topic = TOPICS.find(([re]) => re.test(text))?.[1];
  const lines = [
    `ユーザーは${chars}文字のメッセージを書きました${files.length ? `（ファイル${files.length}件を添付）` : ""}${/[?？]$/.test(text) ? "。質問の形になっています" : ""}。`,
    topic ? `どうやら「${topic}」についての話のようです。` : "はっきりした話題はありません。とりあえず全力の熱意でいきます。",
    mathExpression(text) ? `計算式が含まれています：\`${mathExpression(text).text}\`。正確に計算します。` : null,
    findName(messages) ? `この方のお名前は${findName(messages)}さんだと覚えています。` : null,
    files.length ? `確認するファイル：${files.map((f) => f.name).join("、")}。` : null,
    `これは会話の${messages.filter((m) => m.role === "user").length}通目のメッセージです。`,
  ].filter(Boolean);
  const extra = [];
  if (options.instructions) extra.push(`カスタム指示に従います：「${options.instructions.slice(0, 80)}${options.instructions.length > 80 ? "…" : ""}」。`);
  if (options.about) extra.push(`ご本人について教えてもらったことを踏まえます：「${options.about.slice(0, 60)}${options.about.length > 60 ? "…" : ""}」。`);
  if (options.memories?.length) extra.push(`メモリーを確認中：この方について${options.memories.length}件知っています。`);
  if (options.persona && PERSONAS[options.persona]) extra.push(`「${{ pirate: "海賊", corporate: "ビジネス", shakespeare: "シェイクスピア", genz: "Z世代", butler: "執事" }[options.persona]}」キャラになりきります。`);
  const shuffled = [...FILLER].sort(() => Math.random() - 0.5);
  while (lines.length < steps) lines.push(shuffled[lines.length % shuffled.length]);
  lines.length = Math.min(lines.length, steps);
  lines.splice(Math.min(2, lines.length), 0, ...extra);
  lines.push(level === "max" ? "結論に到達。最大限のグレーズを塗布します。💅" : "よし、言うことが決まりました。");
  return lines;
}

export function makeTitle(content) {
  const split = splitAttachments(content.trim());
  const t = split.text.normalize("NFKC");
  if (!t && split.files.length) return `📎 ${split.files[0].name}`.slice(0, 60);
  if (/quantum|量子/i.test(t)) return "量子コンピュータ入門";
  if (/rename|リネーム|名前を?(一括)?変更|ファイル名/i.test(t) && /file|ファイル/i.test(t)) return "Pythonファイル名一括変更";
  if (/kyoto|京都/i.test(t)) return "京都旅行プラン";
  if (/e-?mail|follow[- ]?up|メール/i.test(t)) return "フォローアップメール下書き";
  if (/joke|ジョーク|冗談/i.test(t)) return "ジョーク";
  if (mathExpression(t)) return "かんたん計算";
  if (/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(t)) {
    const title = t.replace(/[\s「」『』（）()【】]+/g, " ").trim();
    return title ? ([...title].length > 20 ? `${[...title].slice(0, 20).join("")}…` : title) : "新しいチャット";
  }
  const words = t.replace(/[^\p{L}\p{N}\s'-]/gu, " ").split(/\s+/).filter(Boolean).slice(0, 5);
  if (!words.length) return "新しいチャット";
  const title = words.join(" ");
  return title.charAt(0).toUpperCase() + title.slice(1);
}

const CJK = "\\p{Script=Han}\\p{Script=Hiragana}\\p{Script=Katakana}ー、。！？「」『』（）・：";
const CHUNK = new RegExp(`\\s*(?:[${CJK}]{1,3}|[^\\s${CJK}]+)`, "gu");

export function chunkReply(text) {
  return text.match(CHUNK) ?? [];
}
