// ============================================
// SAHIL AI TELEGRAM BOT - FULL VERSION v2
// ============================================
// SETUP STEPS:
// 1. Node.js install karo: https://nodejs.org
// 2. Ek folder banao jaise "sahil-bot"
// 3. Is file ko us folder mein rakho
// 4. Terminal/CMD mein us folder mein jao
// 5. Run karo: npm init -y
// 6. Run karo: npm install node-telegram-bot-api node-fetch
// 7. Neeche TELEGRAM_TOKEN aur CLAUDE_API_KEY daalo
// 8. Run karo: node sahil-ai-bot.js
// ============================================

const TelegramBot = require("node-telegram-bot-api");
const fetch = (...args) => import("node-fetch").then(({ default: f }) => f(...args));

// ⚠️ YAHAN APNA TOKEN DAALO
const TELEGRAM_TOKEN = "YOUR_TELEGRAM_TOKEN";  // BotFather se mila token
const CLAUDE_API_KEY = "YOUR_CLAUDE_API_KEY";  // console.anthropic.com se API key lo

const bot = new TelegramBot(TELEGRAM_TOKEN, { polling: true });
const userState = {};
console.log("🤖 SAHIL AI Bot start ho gaya!");

// ── Claude API Call ───────────────────────────────────────────────
async function askClaude(prompt, system) {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": CLAUDE_API_KEY,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1200,
      system: system,
      messages: [{ role: "user", content: prompt }],
    }),
  });
  const data = await res.json();
  if (data.error) throw new Error(data.error.message);
  return data.content.map((b) => b.text || "").join("");
}

// ── Keyboard ──────────────────────────────────────────────────────
const KB = {
  reply_markup: {
    keyboard: [
      ["🎨 AI Image Gen", "✨ Restyle Photo"],
      ["🌟 Effects Studio", "🤖 Avatar Creator"],
      ["🎬 Text to Video", "🎥 Motion Control"],
      ["📸 Multi Shot",    "🎭 Cinematic FX"],
      ["🌀 Animations",   "🎙️ Voice Effects"],
      ["🔊 Sound Mixer",  "💫 Memories"],
      ["📋 Speech AI",    "❓ Help"],
    ],
    resize_keyboard: true,
  },
};

// ── Features Config ───────────────────────────────────────────────
const FEATURES = {
  "🎨 AI Image Gen": {
    mode: "imgai",
    intro: "🎨 *AI Image Generator*\n\nApni image describe karo:\n\n_Example: Ek powerful warrior mountain pe sunset ke saath, cinematic 8K_",
    system: "You are an expert AI image prompt engineer. Give: 1)Optimized Midjourney prompt 2)Negative prompt 3)Settings 4)Best apps. Use emojis. Max 900 chars.",
    prompt: (t) => `Image ke liye prompt banao: "${t}"\n1. 🎨 OPTIMIZED PROMPT:\n2. 🚫 NEGATIVE PROMPT:\n3. ⚙️ SETTINGS:\n4. 📱 BEST APPS:`,
  },
  "✨ Restyle Photo": {
    mode: "restyle",
    intro: "✨ *Restyle Photo*\n\nKaise transform karna hai:\n\n_Example: Anime style, glowing eyes, dark fantasy_",
    system: "You are an AI image transformation artist. Give: 1)Transformation plan 2)AI restyle prompt 3)CapCut/Canva steps 4)Key changes. Max 900 chars.",
    prompt: (t) => `Restyle plan: "${t}"\n1. 🔄 PLAN:\n2. 🎨 AI PROMPT:\n3. 📱 APP STEPS:\n4. 🎭 KEY CHANGES:`,
  },
  "🌟 Effects Studio": {
    mode: "effects",
    intro: "🌟 *Effects Studio*\n\nKaunsa effect chahiye?\n🌊 Skyfall | 🔥 Fire | 🎆 Fireworks\n❄️ Ice | 🌌 Galaxy | ⚡ Lightning\n\n_Example: Fire effect with smoke, 80% intensity_",
    system: "You are a VFX specialist. Give: 1)Effect description 2)CapCut steps 3)AI prompt 4)Exact settings. Max 900 chars.",
    prompt: (t) => `Apply effect: "${t}"\n1. 🌟 EFFECT:\n2. 🛠️ CAPCUT STEPS:\n3. 🎨 AI PROMPT:\n4. ⚙️ SETTINGS:`,
  },
  "🤖 Avatar Creator": {
    mode: "avatar",
    intro: "🤖 *Avatar Creator*\n\nApna avatar describe karo:\n\n_Example: Superman suit, muscular, flying pose, city background_",
    system: "You are a legendary character artist. Give: 1)Avatar design 2)Midjourney /imagine prompt 3)Costume 4)Pose & effects. Max 900 chars.",
    prompt: (t) => `Design avatar: "${t}"\n1. 🤖 DESIGN:\n2. 🎨 MIDJOURNEY PROMPT:\n3. 👗 COSTUME:\n4. ✨ SPECIAL EFFECTS:`,
  },
  "🎬 Text to Video": {
    mode: "textvideo",
    intro: "🎬 *Text to Video*\n\nApna video idea likho:\n\n_Example: Ladka bike pe mountains mein, drone shot, sunset, 30 second reel_",
    system: "You are an AI video director. Give: 1)Video concept 2)Scene breakdown with timestamps 3)AI prompt for RunwayML/Pika/Kling 4)CapCut guide 5)Music suggestion. Max 900 chars.",
    prompt: (t) => `Text to video plan: "${t}"\n1. 🎬 VIDEO CONCEPT:\n2. 📋 SCENE BREAKDOWN:\n3. 🤖 AI PROMPT (RunwayML/Pika):\n4. 📱 CAPCUT GUIDE:\n5. 🎵 MUSIC:`,
  },
  "🎥 Motion Control": {
    mode: "motion",
    intro: "🎥 *Motion Control*\n\nMotion type + scene describe karo:\n🔍 Slow Zoom | 🔭 Zoom Out\n🚁 Drone | 🌀 Orbit | 🎥 Dolly\n\n_Example: Slow zoom in portrait, 10 seconds, emotional_",
    system: "You are a cinematographer. Give: 1)Camera motion guide 2)Second-by-second timeline 3)AI video prompt 4)CapCut tutorial 5)Music. Max 900 chars.",
    prompt: (t) => `Motion video plan: "${t}"\n1. 🎥 CAMERA GUIDE:\n2. ⏱️ TIMELINE:\n3. 🤖 AI VIDEO PROMPT:\n4. 📱 CAPCUT STEPS:\n5. 🎵 MUSIC:`,
  },
  "📸 Multi Shot": {
    mode: "multishot",
    intro: "📸 *Multi Shot*\n\nTheme aur photos ki detail batao:\n\n_Example: Birthday 2024, 20 photos, cinematic transitions, emotional music_",
    system: "You are a video editor. Give: 1)Title & hook 2)Scene per photo 3)Transitions 4)Music 5)CapCut complete guide. Max 900 chars.",
    prompt: (t) => `Multi shot script: "${t}"\n1. 🎬 TITLE:\n2. 📋 SCENES:\n3. 🔄 TRANSITIONS:\n4. 🎵 MUSIC:\n5. 📱 CAPCUT GUIDE:`,
  },
  "🎭 Cinematic FX": {
    mode: "cinematic",
    intro: "🎭 *Cinematic Effects*\n\nKaunsa cinematic look chahiye?\n🎞️ Film Grain | 🌅 Golden Hour | 🌙 Moody Dark\n🎨 Color Grade | 📽️ Letterbox\n\n_Example: Dark moody look, teal-orange grade, Hollywood style_",
    system: "You are a colorist. Give: 1)Look description 2)CapCut LUT/filter 3)Exact color values 4)App settings 5)AI prompt. Max 900 chars.",
    prompt: (t) => `Cinematic look: "${t}"\n1. 🎭 LOOK:\n2. 🎨 COLOR GRADE:\n3. 📱 CAPCUT SETTINGS:\n4. ⚙️ EXACT VALUES:\n5. 🤖 AI PROMPT:`,
  },
  "🌀 Animations": {
    mode: "animations",
    intro: "🌀 *Animations*\n\nKaunsa animation chahiye?\n💥 Particle | 🌊 Liquid | ⚡ Electric\n🌸 Petals | 🔥 Fire Burst | 🌌 Space\n\n_Example: Gold particle explosion when I enter the frame_",
    system: "You are an animation VFX artist. Give: 1)Animation concept 2)CapCut steps 3)AI tool prompt 4)App guide 5)Export settings. Max 900 chars.",
    prompt: (t) => `Animation plan: "${t}"\n1. 🌀 CONCEPT:\n2. 🛠️ CAPCUT STEPS:\n3. 🤖 AI PROMPT:\n4. 📱 APP GUIDE:\n5. ⚙️ EXPORT:`,
  },
  "🎙️ Voice Effects": {
    mode: "voice",
    intro: "🎙️ *Voice Effects*\n\nKaunsi voice chahiye?\n🤖 Robot | 👹 Deep Monster | 🌟 Celebrity\n📻 Radio RJ | 🎭 Movie Trailer | 👻 Echo\n\n_Example: Deep dramatic movie trailer voice, Hindi mein_",
    system: "You are a voice production expert. Give: 1)Voice description 2)ElevenLabs/Murf settings 3)CapCut steps 4)Recording tips 5)App recommendations. Max 900 chars.",
    prompt: (t) => `Voice effect plan: "${t}"\n1. 🎙️ VOICE STYLE:\n2. 📱 ELEVENLABS SETTINGS:\n3. 🛠️ CAPCUT STEPS:\n4. 💡 TIPS:\n5. 🎵 MUSIC:`,
  },
  "🔊 Sound Mixer": {
    mode: "sounds",
    intro: "🔊 *Sound Mixer*\n\nKaunsi sound chahiye:\n\n_Example: Epic battle music, war drums, crowd chanting, 60 second YouTube video_",
    system: "You are a sound designer. Give: 1)Audio layers 2)Specific track names 3)Free sources (Pixabay/Freesound) 4)Mixing volumes 5)Export settings. Max 900 chars.",
    prompt: (t) => `Sound plan: "${t}"\n1. 🎵 LAYERS:\n2. 🎸 TRACK NAMES:\n3. 🆓 FREE SOURCES:\n4. 🎚️ MIXING:\n5. ⚙️ EXPORT:`,
  },
  "💫 Memories": {
    mode: "memories",
    intro: "💫 *Memories Reel*\n\nYear/occasion batao:\n\n_Example: 2024 memories, Goa family trip, 30 photos, emotional music_",
    system: "You are a memory reel director. Give: 1)Reel concept 2)Chapters 3)Text overlays 4)Music playlist 5)CapCut complete guide. Max 900 chars.",
    prompt: (t) => `Memory reel: "${t}"\n1. 🎬 CONCEPT:\n2. 📖 CHAPTERS:\n3. 💬 TEXT OVERLAYS:\n4. 🎵 PLAYLIST:\n5. 📱 CAPCUT GUIDE:`,
  },
  "📋 Speech AI": {
    mode: "speech",
    intro: "📋 *Speech AI*\n\nJo bolna hai likho (Hindi/English/Hinglish):\n\n_Example: Mera naam Sahil hai, main ek creator hoon, channel subscribe karo_",
    system: "You are a scriptwriter. Give: 1)Polished script 2)Pacing markers | and || 3)Emotion markers [EXCITED][CALM] 4)Duration 5)TTS app settings. Max 900 chars.",
    prompt: (t) => `Speech script: "${t}"\n1. 📜 POLISHED SCRIPT:\n2. ⏸️ PACING:\n3. 🎭 EMOTIONS:\n4. ⏱️ DURATION:\n5. 📱 TTS SETTINGS:`,
  },
};

// ── /start ────────────────────────────────────────────────────────
bot.onText(/\/start/, (msg) => {
  userState[msg.chat.id] = null;
  bot.sendMessage(msg.chat.id,
    `⚡ *SAHIL AI Creative Studio*\n\n` +
    `Namaste! Main hoon tera AI creative assistant! 🎬\n\n` +
    `✅ 13 Powerful AI Features\n` +
    `✅ Text to Video, Motion, Animations\n` +
    `✅ Voice Effects, Cinematic FX\n` +
    `✅ Professional Results Instantly\n\n` +
    `👇 Koi bhi feature tap karo:`,
    { parse_mode: "Markdown", ...KB }
  );
});

// ── Message Handler ───────────────────────────────────────────────
bot.on("message", async (msg) => {
  const chatId = msg.chat.id;
  const text = msg.text;
  if (!text || text.startsWith("/")) return;

  // Help
  if (text === "❓ Help") {
    bot.sendMessage(chatId,
      `❓ *SAHIL AI Features:*\n\n` +
      `🎨 AI Image Gen - Midjourney/DALL-E prompts\n` +
      `✨ Restyle Photo - Style transform karo\n` +
      `🌟 Effects Studio - Skyfall, Fire, Galaxy\n` +
      `🤖 Avatar Creator - Epic AI avatar\n` +
      `🎬 Text to Video - Script + AI video prompt\n` +
      `🎥 Motion Control - Camera motion guide\n` +
      `📸 Multi Shot - Multi photo video\n` +
      `🎭 Cinematic FX - Hollywood color grade\n` +
      `🌀 Animations - Particle & motion fx\n` +
      `🎙️ Voice Effects - Voice transformation\n` +
      `🔊 Sound Mixer - Complete sound design\n` +
      `💫 Memories - Memory reel script\n` +
      `📋 Speech AI - Professional script\n\n` +
      `_Feature tap karo → describe karo → result pao!_`,
      { parse_mode: "Markdown", ...KB }
    );
    return;
  }

  // Feature button
  if (FEATURES[text]) {
    userState[chatId] = text;
    bot.sendMessage(chatId, FEATURES[text].intro, { parse_mode: "Markdown", ...KB });
    return;
  }

  // Process with AI
  const featureKey = userState[chatId];
  if (!featureKey || !FEATURES[featureKey]) {
    bot.sendMessage(chatId, "👇 Pehle koi feature select karo!", KB);
    return;
  }

  bot.sendChatAction(chatId, "typing");
  const waitMsg = await bot.sendMessage(chatId, "⚡ AI kaam kar raha hai...");

  try {
    const feature = FEATURES[featureKey];
    let result = await askClaude(feature.prompt(text), feature.system);

    // Trim if too long
    if (result.length > 3800) result = result.substring(0, 3800) + "\n\n_...dobara poocho for more!_";

    await bot.deleteMessage(chatId, waitMsg.message_id).catch(() => {});
    await bot.sendMessage(chatId, result, { parse_mode: "Markdown", ...KB });
    await bot.sendMessage(chatId, "✅ *Done!* Koi aur feature try karo 👇", { parse_mode: "Markdown", ...KB });

  } catch (e) {
    await bot.deleteMessage(chatId, waitMsg.message_id).catch(() => {});
    bot.sendMessage(chatId, `❌ Error: ${e.message}\n\nDobara try karo!`, KB);
  }
});

bot.on("polling_error", (e) => console.error("Error:", e.message));
console.log("✅ Bot ready! -> t.me/Desterdesirebot");
