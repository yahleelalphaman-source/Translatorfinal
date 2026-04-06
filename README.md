# Translator Discord Bot

This project is a Discord bot that watches specific language channels, translates each message with DeepL, and relays the translated version into the sibling language channels for the same topic group.

## What You Need

- Node.js 18 or newer
- A Discord application with a bot user
- A DeepL API key

## 1. Create the Discord Bot

1. Go to the Discord Developer Portal: <https://discord.com/developers/applications>
2. Create a new application.
3. Open the **Bot** tab and create a bot user for the app.
4. Copy the bot token and keep it private.
5. In the **Bot** settings, enable **Message Content Intent**.

Why this matters: this bot reads normal message text with the `messageCreate` event, so it needs the message content intent enabled in the Developer Portal.

## 2. Invite the Bot to Your Server

In the Developer Portal, use the app installation flow to add the bot to your server with these permissions:

- View Channels
- Send Messages
- Read Message History

If you use Discord's URL generator manually, include these scopes:

- `bot`
- `applications.commands`

## 3. Configure the Project

1. Open [index.js](/Users/t.curry/Translator Discord Final/index.js)
2. Replace the channel IDs inside `CHANNEL_GROUPS` with your real Discord channel IDs.
3. Copy `.env.example` to `.env`
4. Fill in:

```env
DISCORD_TOKEN=your_discord_bot_token_here
DEEPL_API_KEY=your_deepl_api_key_here
```

## 4. Install and Run

```bash
npm install
npm start
```

If the bot starts correctly, you should see a log line like:

```bash
✅ Logged in as YourBotName
```

## 5. How It Works

- A message sent in one configured language channel is treated as the source message.
- The bot translates that message into the other configured languages.
- The translated versions are posted into the matching channels in the same group.
- Each relayed message includes a link back to the original Discord message.

## Example

If someone posts in the English `roundTable` channel:

- Spanish goes to the Spanish `roundTable` channel
- Portuguese goes to the Portuguese `roundTable` channel
- Korean goes to the Korean `roundTable` channel

## Keep It Online

For the bot to stay active, run it on a machine that stays online. That can be:

- your Mac
- a VPS
- any Node.js hosting service

If you only run `npm start` in a local terminal and then close the terminal, the bot stops.
