# 英文單字小火車

**開始玩：<https://nctuwanglin.github.io/word-train/>**

給剛開始學英文的孩子（約 5–7 歲）玩的單字網頁，介面說明為繁體中文。純 HTML / CSS / JavaScript，不需要安裝或編譯。

- 71 個單字、9 個主題，每天一趟：先複習，再學新字
- 間隔複習：答對後隔 1、2、4、7、14 天再出現
- 聽音找圖、看字選圖、字母積木拼字、A–Z 大小寫描寫
- 貼紙簿與每日印章

## 學習紀錄存在哪裡

存在該裝置瀏覽器的 localStorage，不會上傳，也不需要帳號。換裝置、換瀏覽器或清除網站資料後，會從頭開始。
在 iPhone / iPad 上建議用 Safari「加入主畫面」再從圖示開啟，避免太久沒玩時紀錄被瀏覽器清掉。

## 修改單字

編輯 `words.js`，格式是 `[英文, 中文, 例句]`；圖片放在 `img/`，檔名是英文單字（例如 `img/cat.webp`，256×256 透明背景）。
風景與火車在 `scene.js`，樣式在 `style.css`。
英文單字也是學習紀錄的 key，已經使用中的字請不要改名。

## 在本機執行

直接用瀏覽器開啟 `index.html`。

## 圖片授權

單字圖片來自 [Microsoft Fluent Emoji](https://github.com/microsoft/fluentui-emoji)，MIT 授權，全文見 `THIRD_PARTY_LICENSES.txt`。

## 3D 試玩版

https://nctuwanglin.github.io/word-train/3d.html

用手指轉動小島，點車站或 GO! 讓兔子開火車出發。學習進度和 2D 版共用。裝置不支援或太慢時會自動改用 2D 版，也可以在爸媽專區切換。3D 畫面由 `world.js` 以 [three.js](https://threejs.org) 繪製。
