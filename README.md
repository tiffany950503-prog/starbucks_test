# 期末救星特調

給考季大學生的飲品推薦網站：回答幾個關於今天狀態的問題，得到一杯飲品、一段心理學小回饋和一句鼓勵。
非官方粉絲創作，與 Starbucks 無關。

完整設計規格與給 Claude Code 的提示詞：[`docs/PROMPT.md`](docs/PROMPT.md)

## 開發

```bash
npm install
npm run dev     # 開發伺服器
npm test        # 單元測試
npm run build   # 型別檢查 + 打包
```

## 檔案結構

| 路徑 | 內容 |
| --- | --- |
| `src/data/types.ts` | 回答、飲品、製作步驟、回饋的型別 |
| `src/data/drinks.ts` | 11 杯飲品與它們的製作步驟（新增飲品改這裡） |
| `src/data/questions.ts` | 7 個狀態題目 |
| `src/data/feedback.ts` | 心理學回饋、鼓勵語、安全提醒文案 |
| `src/data/intro.ts` | 開場四格分鏡與結尾句子的文字 |
| `src/intro/` | 開場動畫：四格插圖、長鏡頭場景、時間軸（節奏在 `introTimeline.ts` 的 `TIMING`） |
| `src/lib/recommend.ts` | 推薦邏輯與咖啡因安全規則 |
| `src/lib/recommend.test.ts` | 單元測試 |

## 進度

- [x] 1. 架構、資料、推薦邏輯、測試（目前首頁是邏輯測試頁）
- [x] 2. 開場動態頁（四格分鏡 → 電影轉場 → 咖啡倒滿玻璃字母）
- [ ] 3. 狀態篩選與轉盤過渡
- [ ] 4. 飲品製作動畫
- [ ] 5. 拼貼結果頁
- [ ] 6. 儲存圖片、RWD、效能
