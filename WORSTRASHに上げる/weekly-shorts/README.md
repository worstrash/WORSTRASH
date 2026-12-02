# ショート動画週報の送信（実行環境側）

Codex のクラウド環境「WORSTRASH」から、週報を Worker の受け口へ送るためのスクリプト。
LINE への送信は Worker 側の定期処理が行う。ここでは送らない。

## 必要な設定（環境変数。値はリポジトリに書かない）
- `WEEKLY_REPORT_URL` … Worker の `/internal/weekly-shorts`
- `WEEKLY_REPORT_SECRET` … Cloudflare の同名 Secret と同じ値

## 使い方
```
node weekly-shorts/check-weekly-config.mjs          # 設定が見えるかだけ確認（値は表示しない）
node weekly-shorts/submit-weekly.mjs report.json    # 送らない確認（dry_run。保存も LINE 送信もしない）
node weekly-shorts/submit-weekly.mjs report.json --queue   # 予約登録（HTTP 202 は登録済みで、LINE 到着ではない）
```

report.json の形:
```
{"week":"2026-12-06","prepared_at":"2026-12-06T11:30:00+09:00","text":"週報本文（4700文字以内）"}
```
- `week` は配信する日曜（日本時間）。その前48時間〜当日18時だけ受け付ける。
- Worker 側の `WEEKLY_SHORTS_ENABLED` が `true` でないと、すべて 503 で断られる。
