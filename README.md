# 多益單字記憶網站

卡牌式多益單字練習：左滑忘記、右滑記得，忘記的單字會進入「第二牌堆」重練，最多 4 輪後可 Reset。

## 使用方式

1. 用本地伺服器開啟（避免 `fetch` 讀取 JSON 被 CORS 阻擋）：
   ```bash
   # 若已安裝 Python 3
   python3 -m http.server 8000
   # 或 Node
   npx serve .
   ```
2. 瀏覽器開啟 `http://localhost:8000`（或 `http://localhost:3000` 若用 serve）。
3. 選擇類別 → 開始滑卡牌；點卡牌可翻面看中文。

## 操作說明

| 操作 | 說明 |
|------|------|
| **點一下卡牌** | 翻面顯示中文，再點翻回英文 |
| **往左滑** | 忘記 → 單字進入本輪「待複習」，下一輪會再出現 |
| **往右滑** | 記得 → 本輪不再出現 |
| **忘記按鈕 / ← 鍵** | 等同往左滑 |
| **記得按鈕 / → 鍵** | 等同往右滑 |
| **下一輪複習** | 本輪結束且有待複習時，進入第 2～4 輪 |
| **重新開始** | Reset：清空狀態，從第 1 輪隨機再來 |

## 專案結構

```
toeic-vocab/
├── index.html       # 單頁：類別選擇 / 卡牌練習 / 本輪結束
├── css/style.css    # 樣式
├── js/app.js        # 狀態與卡牌邏輯
├── data/
│   └── vocabulary.json   # 範例：類別與單字（可替換成自己的 JSON）
├── docs/
│   └── SYSTEM_PLAN.md    # 系統與規則說明
└── README.md
```

## 自訂單字

編輯 `data/vocabulary.json`：

- `categories`: `{ "id": "類別代碼", "name": "顯示名稱" }`
- `words`: `{ "id": "唯一 id", "en": "英文", "zh": "中文", "categoryId": "類別代碼" }`

保持 `id`、`categoryId` 與類別對應即可。
