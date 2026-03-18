# Xの自動更新bot

Node.js と Playwright で動く、ブラウザ自動投稿版の X bot です。  
X API は使わず、専用 Edge プロフィールを使って投稿します。

## できること

- `messages.txt` から投稿文を順番に読む
- `data/state.json` に投稿履歴と次の投稿位置を保存する
- `npm run setup` でローカル設定を作成する
- `npm run login` で X 用の Edge プロフィールを準備する
- `npm run post:once` で 1 回だけ投稿する
- `npm run dry-run` で実際には投稿せず動作確認する
- `npm start` で定期投稿モードを開始する

## 最短セットアップ

### 1. フォルダを開く

```powershell
cd "C:\Users\tsuba\Documents\Xの自動更新ｂｏｔ"
```

### 2. ローカル設定を作る

```powershell
npm run setup
```

### 3. X 用プロフィールでログインする

```powershell
npm run login
```

流れ:

- Edge が開く
- そのウィンドウで X に手動ログインする
- ホーム画面まで進む
- ターミナルに戻って Enter を押す
- `data/edge-profile` にログイン状態が保存される

### 4. dry-run で確認する

```powershell
npm run dry-run
```

### 5. 1回だけ実投稿する

```powershell
npm run post:once
```

### 6. 定期投稿を開始する

```powershell
npm start
```

## 実行コマンドまとめ

```powershell
npm run setup
npm run login
npm run dry-run
npm run post:once
npm start
```

## `.env` の項目

```env
BOT_NAME=Ha2w3w Bot
MESSAGE_FILE=messages.txt
STATE_FILE=data/state.json
UPDATE_INTERVAL_MINUTES=60
PORT=3000
BROWSER_HEADLESS=false
BROWSER_PROFILE_DIR=data/edge-profile
```

## 注意

- いつもの Edge とは別に、この bot 専用プロフィールを使います
- X のログインが拒否される場合は、VPN や広告ブロッカーを切って再試行してください
- X の画面構成が変わると、セレクタ調整が必要になることがあります
