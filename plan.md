`plan.md` を作成しました。全4名の専門家レビューを統合した完全な実装計画書です。

### 統合のポイント

**Tech Lead指摘への対応:**
- Vercel + SQLiteの致命的制約 → **Fly.ioデプロイ**に変更（SQLite永続化が可能）
- DBスキーマ → **2テーブル構成**（forms + responses、questions/answersはJSON格納）で実装をシンプルに
- editTokenのURL露出 → **sessionStorage保存 + Authorizationヘッダー統一**方式

**Feature Architect指摘への対応:**
- CRUD欠落のフォーム削除 → `DELETE /api/forms/[formId]` を追加（論理削除）
- フォーム受付終了 → `PATCH /api/forms/[formId]/status` を追加
- 回答ページネーション → `?page=&limit=` パラメータ対応
- 個別回答削除 → `DELETE /api/forms/[formId]/responses/[responseId]` を追加
- CSVインジェクション対策 → `=+−@` 先頭セルにシングルクォート付与

**UI/UX Designer指摘への対応:**
- テンプレート機能 → 4種（アンケート/出欠/投票/満足度）をMust機能に格上げ
- 編集URL紛失リスク → 完了モーダルでの強い警告文 + localStorage保存
- モバイルファースト → 回答ページのレスポンシブ設計を明記（Phase 7で最終チェック）
- 自動保存 → 30秒間隔のlocalStorage保存を Should に含む

**Market Researcher指摘への対応:**
- スパム対策 → ハニーポット + IPベースレート制限をMust機能に
- 「Powered by SnapForm」バイラルリンク → 回答ページ下部に配置

**計16ステップの実装手順**で、DB層 → API → UI → テスト → デプロイまで迷わず進められる構成にしています。