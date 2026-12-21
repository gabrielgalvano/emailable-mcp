# Emailable for Claude

Lets Claude check whether an email address is real before you send outreach.

## Install (Claude Desktop, Mac or Windows)

1. Download `emailable.mcpb` from [`dist/emailable.mcpb`](https://github.com/gabrielgalvano/emailable-mcp/raw/main/dist/emailable.mcpb) (click **Download raw file**).
2. Double-click it, or in Claude Desktop go to **Settings > Extensions** and drag the file in.
3. Click **Install** and paste the Emailable API key when asked. It's saved in your computer's keychain, not in a file.
4. Make sure the extension is turned on, then start a new chat.

## Use

Ask Claude things like:

- "Check if taro.yamada@example.co.jp is a valid email"
- "Verify these 20 addresses before I send" (paste the list)
- "How many Emailable credits do we have left?"

## Things to know

- **Each address checked uses 1 credit** from the shared account. Credits on `get_account` are free.
- A batch is capped at 200 addresses by default. You can change this in the extension's settings.
- `risky` / `accept_all` results mean the company's server accepts every address, so it can't be confirmed. Send with care.
- Don't share the API key in chat or Slack. If it leaks, ask the account owner to rotate it.

## Claude Code users

```bash
claude mcp add emailable -e EMAILABLE_API_KEY=your_key -- node /path/to/emailable-mcp/server/index.js
```
