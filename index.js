require("dotenv").config();
const { Client, GatewayIntentBits } = require("discord.js");

const REQUIRED_ENV_VARS = ["DISCORD_TOKEN", "DEEPL_API_KEY"];
const missingEnvVars = REQUIRED_ENV_VARS.filter((name) => !process.env[name]);

if (missingEnvVars.length > 0) {
  console.error(
    `Missing required environment variables: ${missingEnvVars.join(", ")}. ` +
      "Add them to your .env file before starting the bot.",
  );
  process.exit(1);
}

const DEEPL_TARGET_LANGS = {
  en: "EN",
  es: "ES",
  pt: "PT-BR",
  ko: "KO",
};

// Discord client
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

// Channel groups: each group has isolated EN/ES/PT/KO channels
const CHANNEL_GROUPS = {
  roundTable: {
    en: "1386112174635876485",
    es: "1438688020818694174",
    pt: "1439099425287962695",
    ko: "1439099375375614063",
  },
  season2Planning: {
    en: "1386112271733887077",
    es: "1469916483898315025",
    pt: "1469916830079516905",
    ko: "1469916662646968474",
  },
};

function findChannelGroup(channelId) {
  for (const [groupName, channels] of Object.entries(CHANNEL_GROUPS)) {
    for (const [lang, configuredChannelId] of Object.entries(channels)) {
      if (configuredChannelId === channelId) {
        return {
          groupName,
          sourceLang: lang,
          channels,
        };
      }
    }
  }

  return null;
}

// 🔁 Translation via DeepL API
async function translateText(text, targetLang) {
  try {
    const deeplTargetLang = DEEPL_TARGET_LANGS[targetLang] || targetLang.toUpperCase();

    const response = await fetch("https://api-free.deepl.com/v2/translate", {
      method: "POST",
      headers: {
        Authorization: `DeepL-Auth-Key ${process.env.DEEPL_API_KEY}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        text: text,
        target_lang: deeplTargetLang,
      }),
    });

    if (!response.ok) {
      console.error("DeepL API error:", await response.text());
      return text; // fallback to original text on error
    }

    const data = await response.json();
    return data.translations?.[0]?.text?.trim() || text;
  } catch (err) {
    console.error("Translation failed:", err);
    return text; // fallback to original
  }
}

function getSpeakerName(message) {
  return (
    message.member?.displayName ||
    message.author.globalName ||
    message.author.username
  );
}

function buildRelayMessage(message, translatedText) {
  const speakerName = getSpeakerName(message);
  return [`**${speakerName}**`, translatedText].join("\n");
}

client.once("ready", () => {
  console.log(`✅ Logged in as ${client.user.tag}`);
  for (const [groupName, channels] of Object.entries(CHANNEL_GROUPS)) {
    console.log(`➡ ${groupName}: EN=${channels.en} ES=${channels.es} PT=${channels.pt} KO=${channels.ko}`);
  }
});

client.on("messageCreate", async (message) => {
  try {
    if (message.author.bot) return;
    if (!message.inGuild()) return;

    const groupInfo = findChannelGroup(message.channel.id);
    if (!groupInfo) return;

    const content = message.cleanContent?.trim();
    if (!content) return;

    const { groupName, sourceLang, channels } = groupInfo;
    const targetChannels = Object.entries(channels).filter(
      ([targetLang]) => targetLang !== sourceLang,
    );

    for (const [targetLang, targetChannelId] of targetChannels) {
      const translatedText = await translateText(content, targetLang);
      const targetChannel = await client.channels.fetch(targetChannelId);

      if (!targetChannel?.isTextBased()) {
        console.warn(`Skipping non-text channel ${targetChannelId} in ${groupName}.`);
        continue;
      }

      const relayMessage = buildRelayMessage(message, translatedText);

      await targetChannel.send({
        content: relayMessage,
        allowedMentions: { parse: [] },
      });
    }
  } catch (err) {
    console.error("Error handling message:", err);
  }
});

client.login(process.env.DISCORD_TOKEN);
