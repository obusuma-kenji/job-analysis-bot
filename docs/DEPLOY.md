# Renderへのデプロイガイド 🚀

このガイドでは、職務分析Bot v2.0を[Render](https://render.com)にデプロイする手順を説明します。

## 📋 前提条件

- GitHubアカウント
- Renderアカウント（無料で作成可能）
- このリポジトリをGitHubにプッシュ済み

## 🎯 デプロイ手順

### ステップ1: GitHubにリポジトリをプッシュ

```bash
# 初回の場合
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/job-analysis-bot.git
git push -u origin main

# 更新の場合
git add .
git commit -m "Update application"
git push
```

### ステップ2: Renderアカウントを作成

1. [Render](https://render.com)にアクセス
2. 「Get Started」をクリック
3. GitHubアカウントで認証

### ステップ3: Static Siteを作成

1. Renderダッシュボードで「New +」をクリック
2. 「Static Site」を選択
3. GitHubリポジトリを選択
   - リポジトリが表示されない場合は「Configure account」でアクセス権を付与

### ステップ4: 設定を入力

以下の設定を入力します：

| 項目 | 値 |
|------|-----|
| **Name** | `job-analysis-bot`（任意の名前） |
| **Branch** | `main` |
| **Build Command** | `npm install && npm run build` |
| **Publish Directory** | `build` |

### ステップ5: 環境変数の設定（オプション）

Google Sheets連携を使用する場合：

1. 「Advanced」セクションを展開
2. 「Add Environment Variable」をクリック
3. 以下を追加:
   ```
   Key: REACT_APP_GOOGLE_APPS_SCRIPT_URL
   Value: （Google Apps ScriptのURL）
   ```

### ステップ6: デプロイを実行

1. 「Create Static Site」をクリック
2. ビルドが開始されます（3-5分程度）
3. 完了すると、URLが表示されます

例: `https://job-analysis-bot.onrender.com`

## 🔄 自動デプロイの設定

Renderは、GitHubリポジトリにプッシュすると自動的に再デプロイされます。

### 自動デプロイを有効化

1. Renderダッシュボードでサイトを選択
2. 「Settings」タブ
3. 「Auto-Deploy」が「Yes」になっていることを確認

### 手動デプロイ

自動デプロイを無効にしている場合、または強制的に再デプロイしたい場合：

1. サイトのページで「Manual Deploy」をクリック
2. 「Deploy latest commit」を選択

## ⚙️ カスタムドメインの設定

独自ドメインを使用したい場合：

### ステップ1: ドメインを追加

1. Renderダッシュボードでサイトを選択
2. 「Settings」→「Custom Domain」
3. 「Add Custom Domain」をクリック
4. ドメイン名を入力（例: `job-analysis.yourdomain.com`）

### ステップ2: DNSレコードを設定

ドメインレジストラ（お名前.com、ムームードメインなど）で以下を設定：

```
タイプ: CNAME
名前: job-analysis（サブドメイン）
値: YOUR-APP.onrender.com
TTL: 3600
```

### ステップ3: SSL証明書

Renderは自動的にLet's EncryptのSSL証明書を発行します（無料）。

## 🐛 トラブルシューティング

### ビルドが失敗する

**原因1: Node.jsのバージョン**

`package.json`に以下を追加:
```json
"engines": {
  "node": ">=14.0.0",
  "npm": ">=6.0.0"
}
```

**原因2: 依存関係のエラー**

ローカルで確認:
```bash
rm -rf node_modules package-lock.json
npm install
npm run build
```

### アプリが真っ白になる

**原因: ルーティングの問題**

Renderは自動的にSPAのルーティングを処理しますが、問題がある場合は:

1. `public`フォルダに`_redirects`ファイルを作成:
```
/*    /index.html   200
```

2. または`render.yaml`を作成:
```yaml
services:
  - type: web
    name: job-analysis-bot
    env: static
    buildCommand: npm install && npm run build
    staticPublishPath: ./build
```

### 環境変数が反映されない

1. 環境変数名が`REACT_APP_`で始まっているか確認
2. Renderで環境変数を変更した後、手動デプロイを実行
3. アプリ内で`process.env.REACT_APP_XXX`でアクセス

### パフォーマンスが遅い

無料プランの制限:
- 非アクティブ時にスリープ（初回アクセスが遅い）
- 月間の転送量制限

**解決策**:
1. 有料プラン（$7/月）にアップグレード
2. または、[Vercel](https://vercel.com)や[Netlify](https://www.netlify.com)を試す

## 📊 無料プランの制限

| 項目 | 制限 |
|------|------|
| **帯域幅** | 100 GB/月 |
| **ビルド時間** | 500分/月 |
| **スリープ** | 15分の非アクティブ後 |
| **カスタムドメイン** | ✅ 利用可能 |
| **SSL証明書** | ✅ 自動発行 |

## 💰 有料プランの特徴

### Starter プラン ($7/月)

- スリープなし（常時稼働）
- より高速なビルド
- 優先サポート

### Pro プラン ($15/月)

- さらに高速
- より多くの転送量
- チーム機能

## 🔐 セキュリティ

### 環境変数の管理

- 環境変数は暗号化されて保存
- `.env`ファイルは`.gitignore`に含める
- 公開リポジトリに機密情報を含めない

### アクセス制限

Renderではベーシック認証を設定できます：

1. 「Settings」→「Environment Variables」
2. 以下を追加:
```
RENDER_BASIC_AUTH_USERNAME=your_username
RENDER_BASIC_AUTH_PASSWORD=your_password
```

## 📈 モニタリング

### ログの確認

1. Renderダッシュボードでサイトを選択
2. 「Logs」タブでリアルタイムログを確認

### 分析

Renderの無料プランには分析機能が含まれています：
- アクセス数
- 転送量
- ビルド履歴

## 🔄 ロールバック

過去のデプロイに戻す：

1. 「Deploys」タブを開く
2. 戻したいデプロイを選択
3. 「Redeploy」をクリック

## 🌐 その他のデプロイオプション

### Vercel（推奨代替案）

```bash
npm install -g vercel
vercel
```

**特徴**:
- より高速
- スリープなし（無料プランでも）
- 優れたパフォーマンス

### Netlify

```bash
npm install -g netlify-cli
netlify deploy --prod
```

**特徴**:
- フォーム機能
- サーバーレス関数
- プラグインエコシステム

## ✅ チェックリスト

デプロイ前の確認事項：

- [ ] `package.json`に正しい依存関係が記載されている
- [ ] ローカルで`npm run build`が成功する
- [ ] `.gitignore`に`node_modules`と`.env`が含まれている
- [ ] 環境変数が正しく設定されている（必要な場合）
- [ ] `README.md`が更新されている

## 📞 サポート

問題が解決しない場合：

1. [Render公式ドキュメント](https://render.com/docs)を確認
2. [Renderコミュニティ](https://community.render.com)で質問
3. このリポジトリのIssuesで報告

---

**最終更新**: 2025年1月25日  
**対象バージョン**: v2.0.0

Happy Deploying! 🚀
