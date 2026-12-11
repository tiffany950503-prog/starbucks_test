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

開發時的捷徑：
- `?start=quiz`：跳過開場，直接從題目開始
- `?start=brew&drink=caramel-macchiato&pumps=2`：直接看某杯飲品的製作動畫（飲品 id 見 `src/data/drinks.ts`）
- `?start=result&drink=java-chip-frappuccino&night`：直接看拼貼結果頁（`&night` 會顯示深夜提醒）
- `?debug`：邏輯測試頁

## 檔案結構

| 路徑 | 內容 |
| --- | --- |
| `src/data/types.ts` | 回答、飲品、製作步驟、回饋的型別 |
| `src/data/drinks.ts` | 11 杯飲品與它們的製作步驟（新增飲品改這裡） |
| `src/data/questions.ts` | 7 個狀態題目 |
| `src/data/feedback.ts` | 心理學回饋、鼓勵語、安全提醒文案 |
| `src/data/intro.ts` | 開場四格分鏡與結尾句子的文字 |
| `src/intro/` | 開場動畫：四格插圖、長鏡頭場景、時間軸（節奏在 `introTimeline.ts` 的 `TIMING`） |
| `src/quiz/` | 題目卡片、點單小票、電量滑桿 |
| `src/brew/` | 飲品製作動畫：`plan.ts` 把步驟換算成每層高度，`brewTimeline.ts` 播放（節奏在 `BREW_TIMING`） |
| `src/result/` | 拼貼結果頁；拍立得裡的照片是製作動畫的最後一格。`StoryCard` 是存圖用的 9:16 限動卡（1080×1920），`saveImage.ts` 負責產圖、只內嵌用到的字型、手機叫出分享選單 |
| `src/lib/recommend.ts` | 推薦邏輯與咖啡因安全規則 |
| `src/lib/recommend.test.ts` | 單元測試 |

## 進度

- [x] 1. 架構、資料、推薦邏輯、測試
- [x] 2. 開場動態頁（四格分鏡 → 電影轉場 → 咖啡倒滿玻璃字母）
- [x] 3. 狀態篩選（題目卡片 + 點單小票）
- [x] 4. 飲品製作動畫（冰塊、糖漿壓瓶、倒料、奶泡、鮮奶油、淋醬、攪拌、杯蓋）
- [x] 5. 拼貼結果頁（剪報標題、拍立得、撕邊紙、筆記本、票根、便利貼、紙膠帶、印章）
- [x] 6. 儲存圖片、RWD、效能
  - 存圖：結果頁「⤓ 存成圖片」→ 預覽 → 分享（手機）或下載 PNG
  - 檢查過的尺寸：320×568、375×667、390×844、768×1024、1024×768、1440×900、橫拿手機 844×390，都沒有橫向捲軸
  - 效能：CPU 降速 4 倍時開場、製作、拼貼都維持 60fps
