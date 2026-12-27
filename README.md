# 英文單字小火車

**開始玩：<https://nctuwanglin.github.io/word-train/>**

給剛開始學英文的孩子（約 5–7 歲）玩的單字網頁，介面說明為繁體中文。純 HTML / CSS / JavaScript，不需要安裝或編譯。

- 課本《Let's Go 1》單元單字（目前有 Unit 1），爸媽專區可以選現在上到哪一課，每日任務就從那一課出新字
- 另有 71 個單字、9 個主題，每天一趟：先複習，再學新字
- 間隔複習：答對後隔 1、2、4、7、14 天再出現
- 聽音找圖、看字選圖、字母積木拼字、A–Z 大小寫描寫
- 貼紙簿與每日印章

## 3D 小鎮

用手指轉動小島，點車站或 GO! 讓兔子開火車出發。3D 畫面由 `world.js` 以 [three.js](https://threejs.org)（MIT 授權）繪製。
裝置不支援或太慢時會自動改用 2D 版，也可以在爸媽專區切換；兩種畫面共用同一份學習進度。

## 學習紀錄存在哪裡

存在該裝置瀏覽器的 localStorage，不會上傳，也不需要帳號。換裝置、換瀏覽器或清除網站資料後，會從頭開始。
在 iPhone / iPad 上建議用 Safari「加入主畫面」再從圖示開啟，避免太久沒玩時紀錄被瀏覽器清掉。

## 修改單字

編輯 `words.js`，格式是 `[英文, 中文, 例句]`；圖片放在 `img/`，檔名是英文單字（例如 `img/cat.webp`，256×256 透明背景）。
3D 小鎮在 `world.js`，2D 版的風景與火車在 `scene.js`，樣式在 `style.css`。
課本單元在同一個檔案的 `UNITS`，和主題重複的字共用同一份學習紀錄；圖片容易搞混的字寫進 `ALIKE`，就不會同時出現在選項裡。
英文單字也是學習紀錄的 key，已經使用中的字請不要改名。

## 在本機執行

在專案資料夾執行 `python3 -m http.server`，再開啟 <http://localhost:8000/>。直接用瀏覽器開啟 `index.html` 只會看到 2D 版。

## 圖片授權

單字圖片大多來自 [Microsoft Fluent Emoji](https://github.com/microsoft/fluentui-emoji)，MIT 授權，全文見 `THIRD_PARTY_LICENSES.txt`。
`desk`、`table`、`eraser`、`marker`、`board` 是另外畫的；`globe`、`poster` 是另外畫的，裡面的地球和火箭來自 Fluent Emoji。沒有使用課本的圖片或錄音。
