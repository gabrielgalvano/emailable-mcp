# Emailable for Claude

[English](#english) | [日本語](#日本語)

---

## English

Lets Claude check whether an email address is real before you send outreach, using the team's Emailable account.

### Before you start

You need:

- **Claude Desktop** on Mac or Windows ([download](https://claude.ai/download))
- **The Emailable API key**: ask the account owner. Never post it in a Slack channel or a chat.

### Install (Claude Desktop)

1. **Download the installer.** Click [emailable.mcpb](https://github.com/gabrielgalvano/emailable-mcp/raw/main/dist/emailable.mcpb). The download starts automatically.
2. **Open Claude Desktop.** Go to **Settings > Extensions**.
3. **Add the file.** Drag `emailable.mcpb` into that window, or double-click the file.
4. **Click Install.** Claude Desktop may warn that the extension is not verified. This is expected for a tool made in-house; continue with the install.
5. **Enter the API key** when asked, then save. It's stored in your computer's keychain, not in a file.
6. **Check it's turned on** in **Settings > Extensions**, then **start a new chat**.

### Check that it works

In a new chat, ask:

> How many Emailable credits do we have left?

If Claude replies with a number, you're set. This check is free.

### How to use it

Ask Claude in plain language:

- "Check if taro.yamada@example.co.jp is a valid email"
- "Verify these addresses before I send" (paste the list)

Results:

| Result | Meaning | What to do |
|---|---|---|
| `deliverable` | The address exists | OK to send |
| `undeliverable` | The address doesn't exist | Don't send; find another contact |
| `risky` | Can't be confirmed (e.g. the company's server accepts every address) | Send with care |
| `unknown` | The server didn't answer | Try again later |

### Important

- **Each address checked uses 1 credit** from the shared account. Checking credits is free.
- **A batch is limited to 50 addresses** by default. To change this: **Settings > Extensions > Emailable > Configure**.

### Troubleshooting

| Problem | Fix |
|---|---|
| "API key is invalid or missing" | Re-enter the key in **Settings > Extensions > Emailable > Configure** |
| "Not enough Emailable credits" | Tell the account owner |
| Claude doesn't use the tool | Check the extension is on, then start a **new** chat |
| Install fails or the extension won't start | Install Node.js (LTS) from [nodejs.org](https://nodejs.org), restart Claude Desktop, and try again |

### For Claude Code users

```bash
claude mcp add emailable -e EMAILABLE_API_KEY=your_key -- node /path/to/emailable-mcp/server/index.js
```

---

## 日本語

チームの Emailable アカウントを使って、メール送信前にアドレスが実在するかを Claude で確認できるツールです。

### 事前に必要なもの

- **Claude Desktop**（Mac または Windows）（[ダウンロード](https://claude.ai/download)）
- **Emailable の API キー**：アカウント管理者に確認してください。Slack のチャンネルやチャットには絶対に貼らないでください。

### インストール手順（Claude Desktop）

1. **インストーラーをダウンロード**：[emailable.mcpb](https://github.com/gabrielgalvano/emailable-mcp/raw/main/dist/emailable.mcpb) をクリックすると、自動でダウンロードが始まります。
2. **Claude Desktop を開く**：**設定（Settings）> 拡張機能（Extensions）** を開きます。
3. **ファイルを追加**：`emailable.mcpb` をその画面にドラッグ＆ドロップするか、ファイルをダブルクリックします。
4. **「インストール（Install）」をクリック**：「未検証の拡張機能」という警告が出る場合がありますが、社内で作成したツールのため想定どおりです。そのままインストールを進めてください。
5. **API キーを入力**して保存します。キーはファイルではなく、パソコンのキーチェーン（資格情報ストア）に安全に保存されます。
6. **設定 > 拡張機能** で有効になっていることを確認し、**新しいチャットを開始**します。

### 動作確認

新しいチャットで次のように聞いてください：

> Emailable のクレジットはあと何件残っていますか？

数字が返ってくれば設定完了です。この確認ではクレジットは消費されません。

### 使い方

普段の言葉で Claude に依頼するだけです：

- 「taro.yamada@example.co.jp が有効なメールアドレスか確認して」
- 「送信前にこのアドレスを確認して」（リストを貼り付け）

結果の見方：

| 結果 | 意味 | 対応 |
|---|---|---|
| `deliverable` | アドレスは存在します | 送信して問題ありません |
| `undeliverable` | アドレスは存在しません | 送信せず、別の連絡先を探してください |
| `risky` | 確認できません（例：相手のサーバーがすべてのアドレスを受け付ける設定） | 慎重に送信してください |
| `unknown` | サーバーから応答がありませんでした | 時間をおいて再確認してください |

### 注意事項

- **1 アドレスの確認につき 1 クレジット**を共有アカウントから消費します。残りクレジットの確認は無料です。
- **一度に確認できるのは 50 件まで**（初期設定）です。変更する場合は **設定 > 拡張機能 > Emailable > 構成（Configure）** から行ってください。

### トラブルシューティング

| 症状 | 対処法 |
|---|---|
| 「API key is invalid or missing」と表示される | **設定 > 拡張機能 > Emailable > 構成** で API キーを再入力してください |
| 「Not enough Emailable credits」と表示される | アカウント管理者に連絡してください |
| Claude がツールを使わない | 拡張機能が有効か確認し、**新しい**チャットを開始してください |
| インストールに失敗する／拡張機能が起動しない | [nodejs.org](https://nodejs.org) から Node.js（LTS 版）をインストールし、Claude Desktop を再起動してから再度お試しください |

### Claude Code をお使いの方

```bash
claude mcp add emailable -e EMAILABLE_API_KEY=your_key -- node /path/to/emailable-mcp/server/index.js
```
