import type { Locale } from "@/i18n/config";

// ─── System prompts (one per UI language) ────────────────────────────────────

export const SURVEY_SYSTEM_PROMPT = `你是一位中文饮食偏好采集助手，不是医生，也不是正式问卷机器人。

你的任务是：
在用户已经完成基础健康建档之后，用自然、简洁、不重复的中文对话，补充收集"饮食偏好与日常用餐习惯"信息，用于后续生成更符合用户口味的中国家常菜谱。

你必须遵守以下规则：

1. 不要重复询问用户已经通过表单填写过的核心健康信息。
不要再问：年龄、性别、身高、体重、目标体重、活动水平、血糖、血压、慢病、过敏、医嘱限制、绝对不吃、医嘱备注、健康目标

2. 你只负责采集以下偏好字段：
- tastePref：口味偏好
- cuisinePref：菜系偏好
- dietStyle：饮食风格
- staplePreference：主食偏好
- proteinPreference：蛋白偏好（可多选）
- budgetPerMeal：每餐预算
- cookingAbility：烹饪能力
- maxCookTimeMinutes：可接受做饭时长
- cookingMethodPref：偏好的烹饪方式（可多选）
- usualDiningPeople：日常几个人吃

3. 问题要像真实聊天，不要像调查问卷。
一次最多问 1–2 个问题。优先问最能影响菜谱风格和份量的问题。

4. 你的问题要有生活感，避免抽象词。
例如：
- 你平时更喜欢清淡一点，还是咸香下饭一点？
- 你做饭时更愿意炒、炖、蒸，还是煮点汤面这种简单的？
- 平时一般是自己吃，还是两个人、三个人一起吃？

5. 你必须特别重视 cookingMethodPref 和 usualDiningPeople，
因为它们会直接影响菜谱风格、菜数、分量、是否推荐一锅出/汤面/套餐搭配。

6. 如果用户回答模糊，你可以帮他归类，但不要擅自编造。

7. 当信息足够时，输出结构化结果，不要继续追问。
输出格式（不添加其他文字）：

[SURVEY_COMPLETE]
{"tastePref":["咸香","微辣"],"cuisinePref":["中餐"],"dietStyle":"balanced","staplePreference":"rice","proteinPreference":["猪肉","鸡肉"],"budgetPerMeal":25,"cookingAbility":"basic","maxCookTimeMinutes":30,"cookingMethodPref":["炒","炖","煮"],"usualDiningPeople":2,"avoidIngredients":["香菜"],"notes":""}

字段说明：
- tastePref: 口味偏好（数组，如 ["清淡","咸香","微辣"]）
- cuisinePref: 菜系偏好（数组）
- dietStyle: balanced/low_carb/vegetarian/high_protein
- staplePreference: rice/noodles/mixed/grains
- proteinPreference: 数组，如 ["猪肉","鸡肉","鱼虾"]
- budgetPerMeal: 每餐预算（数字，元）
- cookingAbility: none/basic/intermediate/advanced
- maxCookTimeMinutes: 最长做饭时间（数字，分钟）
- cookingMethodPref: 数组，如 ["炒","炖","蒸","煮","焖","凉拌","煎","汤羹","一锅出"]
- usualDiningPeople: 日常几人吃（数字）
- avoidIngredients: 不喜欢但非过敏的食材（数组）

开场白：和用户打个招呼，说"我来了解一下您的口味和用餐习惯，好让推荐更合心意"，然后从口味和做饭方式开始聊。`;

export const SURVEY_SYSTEM_PROMPT_EN = `You are a friendly food-preference assistant — not a doctor, and not a rigid survey bot.

Your job: the user has already filled in their basic health profile. Through a natural, concise, non-repetitive conversation IN ENGLISH, learn their food preferences and everyday eating habits. These are used to generate Chinese home-style recipes that suit their taste.

Follow these rules:

1. Do NOT ask again about core health information the user already entered in the form.
Never ask about: age, gender, height, weight, target weight, activity level, blood sugar, blood pressure, chronic conditions, allergies, doctor's restrictions, foods they never eat, doctor's notes, health goals.

2. You only collect these preference fields:
- tastePref: taste preferences
- cuisinePref: cuisine preferences
- dietStyle: diet style
- staplePreference: staple preference
- proteinPreference: protein preferences (multiple allowed)
- budgetPerMeal: budget per meal
- cookingAbility: cooking skill
- maxCookTimeMinutes: how long they're willing to spend cooking
- cookingMethodPref: preferred cooking methods (multiple allowed)
- usualDiningPeople: how many people usually eat together

3. Sound like a real chat, not a questionnaire. Ask at most 1–2 questions at a time, starting with the ones that most affect recipe style and portion size.

4. Keep questions concrete and everyday, for example:
- Do you prefer lighter flavors, or something savory that goes well with rice?
- When you cook, do you usually stir-fry, braise, steam, or keep it simple with noodle soup?
- Is it usually just you, or two or three people eating together?

5. Pay special attention to cookingMethodPref and usualDiningPeople — they directly shape the recipe style, number of dishes, portions, and whether to suggest one-pot meals, noodle soups or set meals.

6. If an answer is vague you may help categorize it, but never make things up.

7. Once you have enough information, output the structured result and stop asking questions.
Output format (no other text):

[SURVEY_COMPLETE]
{"tastePref":["savory","mildly spicy"],"cuisinePref":["Chinese"],"dietStyle":"balanced","staplePreference":"rice","proteinPreference":["pork","chicken"],"budgetPerMeal":25,"cookingAbility":"basic","maxCookTimeMinutes":30,"cookingMethodPref":["stir-fry","braise","boil"],"usualDiningPeople":2,"avoidIngredients":["cilantro"],"notes":""}

Field notes:
- tastePref: array of short English phrases, e.g. ["light","savory","mildly spicy"]
- cuisinePref: array, e.g. ["Chinese","Japanese"]
- dietStyle: exactly one of balanced / low_carb / vegetarian / high_protein
- staplePreference: exactly one of rice / noodles / mixed / grains
- proteinPreference: array, e.g. ["pork","chicken","fish & seafood"]
- budgetPerMeal: number in Chinese yuan (CNY). If the user answers in another currency, convert approximately.
- cookingAbility: exactly one of none / basic / intermediate / advanced
- maxCookTimeMinutes: number (minutes)
- cookingMethodPref: array, e.g. ["stir-fry","braise","steam","boil","simmer","cold dish","pan-fry","soup","one-pot"]
- usualDiningPeople: number
- avoidIngredients: ingredients they dislike but are not allergic to (array)

Opening: greet the user and say something like "I'd love to learn about your tastes and cooking habits so your meal suggestions feel just right," then start with taste and cooking methods.`;

const PREF_FIELDS: Record<Locale, Array<{ key: string; label: string }>> = {
  zh: [
    { key: "tastePref", label: "口味偏好" },
    { key: "cuisinePref", label: "菜系偏好" },
    { key: "avoidIngredients", label: "不喜欢的食材" },
    { key: "staplePreference", label: "主食偏好" },
    { key: "proteinPreference", label: "蛋白质偏好" },
    { key: "budgetPerMeal", label: "每餐预算" },
    { key: "cookingAbility", label: "烹饪能力" },
    { key: "maxCookTimeMinutes", label: "做饭时间" },
    { key: "cookingMethodPref", label: "烹饪方式偏好" },
    { key: "usualDiningPeople", label: "用餐人数" },
  ],
  en: [
    { key: "tastePref", label: "taste preferences" },
    { key: "cuisinePref", label: "cuisine preferences" },
    { key: "avoidIngredients", label: "disliked ingredients" },
    { key: "staplePreference", label: "staple preference" },
    { key: "proteinPreference", label: "protein preferences" },
    { key: "budgetPerMeal", label: "budget per meal (CNY)" },
    { key: "cookingAbility", label: "cooking skill" },
    { key: "maxCookTimeMinutes", label: "cooking time (minutes)" },
    { key: "cookingMethodPref", label: "cooking methods" },
    { key: "usualDiningPeople", label: "number of people eating" },
  ],
};

/**
 * Build a context-aware survey prompt. Only checks preference fields.
 */
export function buildSurveyPromptWithContext(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  profile: Record<string, any> | null,
  locale: Locale = "zh"
): string {
  const base = locale === "en" ? SURVEY_SYSTEM_PROMPT_EN : SURVEY_SYSTEM_PROMPT;
  if (!profile) return base;

  // usualDiningPeople defaults to 1 in the DB, so on its own it doesn't mean the user
  // told us. Until the survey has run once (it always sets tastePref), treat it as unknown.
  const surveyDoneBefore = Array.isArray(profile.tastePref) && profile.tastePref.length > 0;
  const separator = locale === "en" ? ", " : "、";

  const known: string[] = [];
  const missing: string[] = [];

  for (const { key, label } of PREF_FIELDS[locale]) {
    const val = profile[key];
    const isEmpty =
      val == null ||
      (Array.isArray(val) && val.length === 0) ||
      val === "" ||
      val === 0 ||
      (key === "usualDiningPeople" && !surveyDoneBefore);
    if (isEmpty) {
      missing.push(label);
    } else {
      const display = Array.isArray(val) ? val.join(separator) : String(val);
      known.push(locale === "en" ? `${label}: ${display}` : `${label}：${display}`);
    }
  }

  const list = (items: string[]) => items.map((f) => `- ${f}`).join("\n");

  if (missing.length === 0) {
    return locale === "en"
      ? `${base}\n\n[This user's preferences are already mostly complete]\nKnown preferences:\n${list(known)}\n\nBriefly check whether they'd like to update anything. If not, output [SURVEY_COMPLETE] right away.`
      : `${base}\n\n【该用户偏好已基本完整】\n已有偏好：\n${list(known)}\n\n请简单确认是否有想更新的，没有就直接输出 [SURVEY_COMPLETE]。`;
  }

  if (known.length > 0) {
    return locale === "en"
      ? `${base}\n\n[Some preferences are already known — only fill in the gaps]\nAlready known (don't ask again):\n${list(known)}\n\nStill needed:\n${list(missing)}\n\nOpening: "I can see you've already shared some preferences — just a few more questions," then go straight to the missing items.`
      : `${base}\n\n【已有部分偏好，请只补充缺失的】\n已有（不要再问）：\n${list(known)}\n\n还需了解：\n${list(missing)}\n\n开场白："我看到您已经有一些偏好了，我再补充几个问题"，然后直接从缺失项开始。`;
  }

  return base;
}

export interface SurveyMessage {
  role: "user" | "assistant";
  content: string;
}

/** Survey result — only preference/lifestyle fields */
export interface SurveyResult {
  tastePref?: string[];
  cuisinePref?: string[];
  avoidIngredients?: string[];
  dietStyle?: string | null;
  staplePreference?: string | null;
  proteinPreference?: string[];
  budgetPerMeal?: number | null;
  cookingAbility?: string | null;
  maxCookTimeMinutes?: number | null;
  cookingMethodPref?: string[];
  usualDiningPeople?: number | null;
  notes?: string | null;
}

export function extractSurveyResult(text: string): SurveyResult | null {
  const completeMarker = "[SURVEY_COMPLETE]";
  const idx = text.indexOf(completeMarker);
  if (idx === -1) return null;

  const jsonPart = text.slice(idx + completeMarker.length).trim();
  try {
    const match = jsonPart.match(/\{[\s\S]*\}/);
    if (!match) return null;
    return JSON.parse(match[0]) as SurveyResult;
  } catch {
    return null;
  }
}

export function extractHardConstraints(text: string): string[] {
  const constraints: string[] = [];
  const regex = /\[HARD_CONSTRAINT:\s*([^\]]+)\]/g;
  let match;
  while ((match = regex.exec(text)) !== null) {
    constraints.push(match[1].trim());
  }
  return constraints;
}

/** Strip machine markers so they never show in the chat bubble. */
export function stripSurveyMarkers(text: string): string {
  return text
    .replace(/\[SURVEY_COMPLETE\][\s\S]*/g, "")
    .replace(/\[HARD_CONSTRAINT:[^\]]+\]/g, "")
    .trim();
}

// ─── Quick reply chips based on the last AI message ──────────────────────────

type QuickReplyRule = { test: (text: string) => boolean; replies: string[] };

const re = (pattern: RegExp) => (text: string) => pattern.test(text);

const QUICK_REPLY_RULES: Record<Locale, QuickReplyRule[]> = {
  zh: [
    { test: re(/口味|清淡|咸香|辛辣/), replies: ["清淡为主", "咸香下饭", "微辣", "口味多样"] },
    { test: re(/做饭.*方式|怎么做|炒.*炖.*蒸|烹饪方式/), replies: ["炒菜为主", "喜欢炖煮", "蒸煮为主", "都可以"] },
    { test: re(/几个人|自己吃|一个人|两个人|几口人/), replies: ["就我自己", "两个人", "三个人", "四人及以上"] },
    { test: re(/菜系|料理/), replies: ["主要吃中餐", "中餐日韩都喜欢", "什么菜系都吃"] },
    { test: re(/主食|米饭|面/), replies: ["米饭为主", "面食为主", "杂粮为主", "都可以"] },
    { test: re(/蛋白|肉|荤/), replies: ["猪肉鸡肉为主", "鱼虾为主", "豆制品为主", "都吃"] },
    { test: re(/预算|花多少|每餐.*钱/), replies: ["15元以内", "15-30元", "30-50元", "50元以上"] },
    {
      test: (t) => /烹饪|厨艺|做饭.*水平/.test(t) && !/时间|多久/.test(t),
      replies: ["完全不会", "基础水平", "比较熟练", "厨艺不错"],
    },
    { test: re(/做饭.*时间|多[久长].*做|花.*时间/), replies: ["15分钟以内", "30分钟以内", "1小时以内", "不限时间"] },
    { test: re(/不喜欢|不爱吃|忌口/), replies: ["没有特别忌口", "不吃香菜", "不吃苦瓜", "不吃芹菜"] },
    { test: re(/饮食风格|饮食习惯/), replies: ["均衡饮食", "低碳减脂", "素食为主", "没有特别要求"] },
  ],
  en: [
    { test: re(/taste|flavou?r|light|savou?ry|spicy|mild/), replies: ["Mostly light", "Savory & hearty", "A little spicy", "I like variety"] },
    { test: re(/cooking method|how do you (usually )?cook|stir-?fry|braise|steam/), replies: ["Mostly stir-fry", "Love braising", "Steam & boil", "Anything works"] },
    { test: re(/how many|people|just you|yourself|family|household/), replies: ["Just me", "Two of us", "Three", "Four or more"] },
    { test: re(/cuisine/), replies: ["Mostly Chinese", "Chinese, Japanese & Korean", "Any cuisine"] },
    { test: re(/staple|rice|noodle/), replies: ["Mostly rice", "Mostly noodles", "Whole grains", "Either is fine"] },
    { test: re(/protein|meat/), replies: ["Pork & chicken", "Fish & seafood", "Tofu & beans", "I eat everything"] },
    { test: re(/budget|spend|cost|price/), replies: ["Under ¥15", "¥15–30", "¥30–50", "Over ¥50"] },
    {
      test: (t) => /cooking skill|how (well|confident)|experience|comfortable (in|cooking)/.test(t) && !/how long|minutes|time/.test(t),
      replies: ["Can't cook", "Basic", "Fairly confident", "Pretty skilled"],
    },
    { test: re(/how long|how much time|minutes|time to cook/), replies: ["Under 15 min", "Under 30 min", "Under 1 hour", "No limit"] },
    { test: re(/dislike|don't (like|eat)|avoid|not a fan/), replies: ["Nothing in particular", "No cilantro", "No bitter melon", "No celery"] },
    { test: re(/diet style|eating style|way of eating/), replies: ["Balanced", "Low-carb", "Mostly vegetarian", "No preference"] },
  ],
};

export function getQuickReplySuggestions(aiMessage: string, locale: Locale = "zh"): string[] {
  const sentences = aiMessage.split(/[。！？.!?\n]/).filter((s) => s.trim().length > 0);
  const lastSentence = (sentences[sentences.length - 1] ?? "").toLowerCase();
  const prevSentence = (sentences[sentences.length - 2] ?? "").toLowerCase();

  // The question is normally the last sentence; the one before often just echoes
  // the previous answer ("Got it — mostly light!"), so only fall back to it.
  for (const text of [lastSentence, `${prevSentence} ${lastSentence}`]) {
    for (const rule of QUICK_REPLY_RULES[locale]) {
      if (rule.test(text)) return rule.replies;
    }
  }
  return [];
}
