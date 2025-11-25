# 職務分析Bot v2.0 📊

日々の業務を記録・分析・可視化するためのWebアプリケーション。  
社会保険労務士・行政書士の業務管理から、一般企業の工数管理まで幅広く対応。

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![React](https://img.shields.io/badge/React-19.1.1-blue.svg)](https://reactjs.org/)
[![Node](https://img.shields.io/badge/Node-%3E%3D14-green.svg)](https://nodejs.org/)

## 🎯 主な機能

### ✨ v2.0 新機能

- **📅 日付選択**: 任意の日付を選択して記録（過去・未来も可能）
- **📄 PDF出力**: 日本語完全対応の業務日誌レポート
- **📊 CSV出力**: Excel対応のデータエクスポート
- **🔍 期間フィルター**: 開始日・終了日で絞り込み
- **🗑️ データ管理**: レコード・ユーザーの編集・削除

### 📋 基本機能

- **👤 ユーザー管理**: 複数ユーザーの個別管理
- **📝 業務記録**: タスク内容、時間、負荷、協働形態、頻度を記録
- **📈 統計表示**: 記録日数、総業務数、作業時間の可視化
- **💾 ローカル保存**: ブラウザに最新100件を自動保存
- **☁️ Google Sheets連携**: オプションでクラウド同期

## 🚀 クイックスタート

### 前提条件

- Node.js (v14以上)
- npm または yarn

### インストール

```bash
# リポジトリをクローン
git clone https://github.com/YOUR_USERNAME/job-analysis-bot.git
cd job-analysis-bot

# 依存パッケージをインストール
npm install

# 開発サーバーを起動
npm start
```

アプリケーションは http://localhost:3000 で起動します。

## 📦 デプロイ

### Renderへのデプロイ

1. [Render](https://render.com)にサインアップ
2. 「New」→「Static Site」を選択
3. GitHubリポジトリを接続
4. 以下を設定:
   - **Build Command**: `npm install && npm run build`
   - **Publish Directory**: `build`
5. 「Create Static Site」をクリック

詳細は [DEPLOY.md](./docs/DEPLOY.md) を参照。

### Vercelへのデプロイ

```bash
npm install -g vercel
vercel
```

### Netlifyへのデプロイ

```bash
npm install -g netlify-cli
netlify deploy
```

## 📚 使い方

### 1. 初回セットアップ

1. アプリを開く
2. ユーザー名を入力して「追加」
3. 作成したユーザーを選択

### 2. 業務記録

1. 「業務を記録する」をクリック
2. 記録日を選択（デフォルトは今日）
3. 業務情報を入力:
   - 業務内容
   - 作業時間
   - 業務負荷（軽い/普通/重い/非常に重い）
   - 協働形態（一人作業/チーム作業/外部協働/会議・打合せ）
   - 実施頻度
4. 「業務を追加」→「記録を完了する」

### 3. データ出力

#### PDF出力
```
マイページ → 期間フィルター（任意）→ 📄 PDFで出力
```

#### CSV出力
```
マイページ → 期間フィルター（任意）→ 📊 CSVで出力
```

## 🔧 Google Sheets連携（オプション）

データを自動的にGoogle Sheetsに保存できます。

### 1. Google Apps Scriptの設定

1. [Google Sheets](https://sheets.google.com)で新規作成
2. 「拡張機能」→「Apps Script」
3. 以下のコードを貼り付け:

```javascript
function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var data = JSON.parse(e.postData.contents);
  
  if (data.action === 'saveRecord') {
    var record = data.data;
    record.tasks.forEach(function(task) {
      sheet.appendRow([
        record.date,
        record.userName,
        task.task,
        task.timeSpent,
        task.workload,
        task.collaboration,
        task.frequency,
        new Date(task.timestamp)
      ]);
    });
  }
  
  return ContentService.createTextOutput(JSON.stringify({success: true}));
}
```

4. 「デプロイ」→「新しいデプロイ」
5. 種類: ウェブアプリ、アクセス: 全員
6. URLをコピー

### 2. アプリに設定

プロジェクトルートに `.env` ファイルを作成:

```env
REACT_APP_GOOGLE_APPS_SCRIPT_URL=コピーしたURL
```

## 🛠 技術スタック

- **React** 19.1.1 - UIフレームワーク
- **jsPDF** 2.5.2 - PDF生成
- **html2canvas** 1.4.1 - HTML→画像変換
- **LocalStorage** - データ永続化

## 📁 プロジェクト構造

```
job-analysis-bot/
├── public/
│   ├── index.html
│   └── ...
├── src/
│   ├── App.js          # メインアプリケーション
│   ├── App.css         # スタイル
│   ├── index.js        # エントリーポイント
│   └── index.css
├── docs/
│   └── DEPLOY.md       # デプロイガイド
├── package.json        # 依存関係
├── .env.example        # 環境変数テンプレート
├── .gitignore
├── LICENSE
└── README.md
```

## 🎯 ユースケース

### 個人事業主・フリーランス
- 日々の作業時間を記録
- 月次レポートでクライアントに報告
- 確定申告時の資料作成

### 社会保険労務士・行政書士
- 顧客別の工数管理
- 業務分析による効率化
- 顧問料の根拠資料

### 企業の工数管理
- プロジェクトごとの工数集計
- メンバー別の業務負荷確認
- 業務改善のためのデータ分析

## 🔒 プライバシー

- すべてのデータはブラウザのローカルストレージに保存
- サーバーへの送信はGoogle Sheets連携を有効にした場合のみ
- 個人情報は暗号化されず、ローカルに平文で保存されます

## 🤝 コントリビューション

プルリクエスト歓迎！大きな変更の場合は、まずissueで議論してください。

1. フォーク
2. フィーチャーブランチを作成 (`git checkout -b feature/AmazingFeature`)
3. コミット (`git commit -m 'Add some AmazingFeature'`)
4. プッシュ (`git push origin feature/AmazingFeature`)
5. プルリクエストを開く

## 📝 ライセンス

このプロジェクトは [MIT License](LICENSE) のもとで公開されています。

## 👨‍💻 作者

**Kenji** - 社会保険労務士・行政書士

## 🙏 謝辞

- React チーム
- jsPDF & html2canvas の開発者
- すべてのコントリビューター

## 📮 サポート

問題や質問がある場合:

1. [Issues](https://github.com/YOUR_USERNAME/job-analysis-bot/issues)で検索
2. 既存のissueがなければ新規作成
3. できるだけ詳細に説明（スクリーンショット推奨）

## 🗺️ ロードマップ

- [ ] グラフ表示機能（円グラフ、棒グラフ）
- [ ] タグ機能（業務のカテゴリー分け）
- [ ] チーム機能（複数メンバーの統計）
- [ ] モバイルアプリ版
- [ ] クラウド同期機能
- [ ] AIによる業務分析

---

**バージョン**: 2.0.0  
**最終更新**: 2025年1月25日  
**ステータス**: ✅ プロダクション対応

Made with ❤️ by Kenji
