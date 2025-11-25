# Contributing to Job Analysis Bot

職務分析Botへの貢献に興味を持っていただき、ありがとうございます！

## 🤝 貢献方法

### バグ報告

バグを見つけた場合:

1. [Issues](https://github.com/YOUR_USERNAME/job-analysis-bot/issues)で既存のissueを確認
2. 該当するissueがなければ新規作成
3. 以下の情報を含める:
   - バグの説明
   - 再現手順
   - 期待される動作
   - 実際の動作
   - スクリーンショット（可能であれば）
   - 環境情報（OS、ブラウザ、Node.jsバージョン）

### 機能要望

新機能を提案する場合:

1. [Issues](https://github.com/YOUR_USERNAME/job-analysis-bot/issues)で新規issue作成
2. ラベルに「enhancement」を追加
3. 以下を含める:
   - 機能の説明
   - なぜその機能が必要か
   - 使用例

### プルリクエスト

コードを貢献する場合:

1. リポジトリをフォーク
2. 新しいブランチを作成: `git checkout -b feature/AmazingFeature`
3. 変更をコミット: `git commit -m 'Add some AmazingFeature'`
4. ブランチにプッシュ: `git push origin feature/AmazingFeature`
5. プルリクエストを開く

## 📝 コーディング規約

### JavaScript/React

- ESLintの設定に従う
- 関数コンポーネントを使用
- Hooksを活用
- PropTypesまたはTypeScriptで型を定義（将来的に）

### コミットメッセージ

明確で説明的なコミットメッセージを書く:

```
# 良い例
Add PDF export feature with Japanese font support
Fix date selection bug in task recording
Update README with deployment instructions

# 悪い例
update
fix bug
changes
```

### コードスタイル

```javascript
// インデント: 2スペース
// セミコロン: あり
// 引用符: シングルクォート

// 良い例
const handleClick = () => {
  console.log('Button clicked');
};

// コンポーネント名: PascalCase
function TaskInput({ onSubmit }) {
  // ...
}

// 変数名: camelCase
const userName = 'John';
const taskList = [];
```

## 🧪 テスト

新しい機能を追加する場合:

1. ローカルでテスト
2. ビルドが成功することを確認: `npm run build`
3. 可能であればユニットテストを追加

```bash
# テストを実行
npm test

# ビルドをテスト
npm run build
```

## 📚 ドキュメント

コードの変更に伴い、以下を更新:

- README.md
- コード内のコメント
- 関連するドキュメント

## 🔍 プルリクエストのチェックリスト

- [ ] コードがビルドできる
- [ ] ESLintエラーがない
- [ ] 機能が正しく動作する
- [ ] ドキュメントが更新されている
- [ ] コミットメッセージが明確
- [ ] 関連するissueがリンクされている

## 🎨 UI/UXの改善

デザインの改善を提案する場合:

1. スクリーンショットまたはモックアップを作成
2. Issueで議論
3. 承認後に実装

## 🌐 ローカライゼーション

多言語対応の貢献:

1. `src/locales/`に言語ファイルを追加
2. 既存の日本語テキストを参考に翻訳
3. プルリクエストを送信

## 📞 質問

不明な点がある場合:

- [Discussions](https://github.com/YOUR_USERNAME/job-analysis-bot/discussions)で質問
- Issueで相談

## 🙏 感謝

すべての貢献者に感謝します！

## 📄 ライセンス

このプロジェクトに貢献することで、あなたの貢献がMITライセンスのもとで公開されることに同意したものとみなされます。
