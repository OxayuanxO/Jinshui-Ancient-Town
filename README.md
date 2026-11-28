# 春燈錦水 · Spring Lantern Waters · 春あかりの錦水（はるあかりのきんすい）

![迎春牌坊 · Spring Gate · 迎春の牌坊](docs/screenshots/01-gate.png)

> **線上遊玩 / Play online / オンラインでプレイ**：<https://oxayuanxo.github.io/Jinshui-Ancient-Town/>
>
> 語言 / Language / 言語：[中文](#中文) · [English](#english) · [日本語](#日本語)

---

## 中文

### 一、這是什麼？

**《春燈錦水》** 是一款打開瀏覽器就能玩的 **沉浸式 3D 第一人稱古鎮漫遊遊戲**。故事舞台是一座虛構的明清江南水鄉——「錦水古鎮」，時間定格在農曆除夕的冬夜：天上一輪明月，星光稀疏，細雪如塵在燈下緩緩飄落；一條小河穿鎮而過，拱形的「迎春石橋」橫跨兩岸，河面倒映著一串串紅燈籠。街道兩旁是粉牆黛瓦、飛簷翹角的老建築，茶樓、年貨舖、酒肆、工坊、祠堂與民居庭院錯落排列，門口貼著紅底金字的春聯，簷下掛著宮燈與風鈴。

這不是一款需要「破關」的遊戲。這裡沒有任務清單、沒有倒數計時、沒有分數，也沒有任何敵人。製作的初衷，是想把小時候過年那種「街上很安靜、家家戶戶卻燈火通明」的感覺留下來：你可以一個人慢慢走、隨意推開一扇門、在茶樓二樓坐下來看河燈，或者靠近一副春聯，讀一讀上面的字。它更像是一座可以走進去的「數位年畫」，也像一場不被打擾的夜間散步。

整個古鎮以 **Three.js（WebGL）即時程序化生成**：建築、家具、燈籠、石板路、河水，甚至木紋與牆面貼圖，全部是程式在瀏覽器裡現場「畫」出來的，沒有任何外部模型或圖片素材。因此整個遊戲只有一個 HTML 檔案，不用安裝、不用註冊，也不用等待大型下載。

### 二、怎麼玩？

#### 基本操作

| 操作 | 功能 |
| --- | --- |
| **W A S D** | 前後左右移動，漫步探索古鎮 |
| **滑鼠移動** | 環顧四周（第一次請先點擊畫面以鎖定滑鼠） |
| **E** | 開門、開窗、拉抽屜、坐下、點燈／熄燈、近觀物品、賞讀春聯與匾額 |
| **ESC** | 暫停遊戲並開啟設定選單 |

#### 遊玩流程

1. **進入古鎮**：打開網頁後，標題畫面會顯示「春燈錦水」與操作說明，按下紅色的「**步入古鎮**」按鈕，你就會站在寫著「錦水迎春・江南古鎮」的大牌坊前。
2. **尋找可互動的東西**：畫面中央有一個小白點作為準星。當它對準可以互動的物件時，會變成發光的金色圓點，畫面下方同時出現提示，例如「推開雕花木窗」、「坐下歇息 · 太師椅」、「近觀 · 冰糖葫蘆」。這時按下 **E** 就能互動。
3. **近觀與賞讀**：近觀物品時，畫面下方會出現一張說明卡，介紹這件年節物品的名稱、寓意與典故；賞讀春聯時會顯示上聯、下聯和橫批。再按一次 **E** 就會把物品放回原處或收起卡片。
4. **坐下休息**：對著椅子按 **E** 就能坐下，視角會自然移到座位上，適合靜靜欣賞窗外風景。想起身時，按 **E** 或任一方向鍵即可。
5. **地點提示**：每當你走進新的區域或爬上另一層樓，畫面頂端會淡入地點名稱與一句小詩，例如「醉月茶樓 · 二樓雅座——推窗賞河燈」，幾秒後自動淡出，不會干擾畫面。
6. **暫停與設定**：按 **ESC** 可以暫停。選單中能調整「環境音效」音量或靜音、「視角靈敏度」，以及開關「燈火泛光效果」（電腦較舊時關閉可以更流暢）。迷路時也可以點「返回迎春牌坊入口」，一鍵回到起點。

#### 推薦漫遊路線

第一次來，可以試試這條路線：從 **迎春牌坊** 出發，沿著 **錦水老街 · 歲朝廣場** 前行，先到 **醉月茶樓** 一樓喝杯茶，再上二樓雅座推窗看河燈，最後登上 **觀景露台** 遠眺迎春石橋；接著逛逛 **福滿樓** 年貨舖，看看滿架的年糕和金橘；然後到 **福德祠** 前讀一讀「國泰民安」的春聯；走過 **迎春石橋** 到 **清寧巷 · 河東岸**，推開 **清寧居** 的門，穿過紅梅庭院、走上二樓書房；最後到 **翰墨齋** 看花燈工坊，再去 **迎福酒肆** 二樓憑窗俯瞰整座古鎮的夜景，並在 **臨水賞月亭** 撥一撥簷下的風鈴，為這趟旅程畫下句點。

![醉月茶樓二樓雅座](docs/screenshots/02-teahouse.png)
*醉月茶樓 · 二樓雅座——推窗賞河燈。宮燈、紅燭與青花茶壺都能近觀，打開的木門通往觀景露台。*

### 三、有什麼特色？

#### 1. 六座可以完整走進去的建築

| 建築 | 匾額副題 | 可以做什麼 |
| --- | --- | --- |
| **醉月茶樓** | 錦水茗香 | 一樓大堂臨水品茗；二樓雅座推窗賞河燈；觀景露台憑欄遠眺迎春橋 |
| **福滿樓** | 歲朝年貨 · 蜜餞糕點 | 年貨舖裡擺滿年糕、糖葫蘆、禮盒與酒罈；後方還有安靜的內室賬房 |
| **福德祠** | 歲慶呈祥 · 庇佑古鎮 | 正殿供奉「福德正神」，門前香爐香煙裊裊，旁邊有供人歇腳的涼亭 |
| **清寧居** | 詩書傳家 | 紅梅庭院、正堂與臥室、二樓閣樓書房，是一戶溫馨的守歲人家 |
| **翰墨齋** | 歲朝揮春 · 花燈工坊 | 墨香滿室的書齋兼花燈工坊，可以欣賞字畫與彩燈 |
| **迎福酒肆** | 屠蘇春酒 · 歲宴小酌 | 一樓大堂酒香燈暖；二樓雅座可以憑窗看盡古鎮夜景 |

每一座建築都有完整的室內陳設、可以開關的門窗，以及真的能走上去的樓梯。除了室內，戶外還有 **迎春石橋**、**臨水賞月亭**、**錦水老街** 與 **清寧巷** 等場景可以探索。

#### 2. 細緻又有溫度的互動

古鎮裡幾乎每一件看起來能動的東西都真的能動：雕花木窗可以推開，書桌抽屜可以拉開，燈籠和桌燈可以點亮或熄滅，太師椅可以坐下，風鈴可以撥響。近觀系統收錄了許多年節小物，每一件都附有文字介紹，例如：

- **冰糖葫蘆**：紅潤山楂串在竹籤上，外裹晶瑩冰糖，是春節街市不可缺少的年味。
- **桂花年糕**：黃白年糕點綴紅棗，寓意「年年高升、歲歲甘甜」。
- **竹籃金橘**：「橘」與「吉」諧音，象徵大吉大利。
- **燙金紅包**：盛放壓歲錢，寄託長輩「歲歲平安」的祝福。
- **錦緞年禮盒**、**景德鎮青花瓷茶壺** 等，也都能拿起來細看。

#### 3. 會說話的春聯與匾額

每座建築門口都貼著專屬的春聯，而且全部可以靠近閱讀。例如醉月茶樓的「一壺香茗迎新歲／半榻清風賞月明」（橫批：茗香迎春）、福滿樓的「生意興隆通四海／財源茂盛達三江」（橫批：萬事如意）、福德祠的「福降人間迎歲暖／德庇古鎮慶年豐」（橫批：國泰民安）、清寧居的「和順一門有百福／平安二字值千金」（橫批：吉慶有餘）、翰墨齋的「墨韻書香迎瑞氣／花燈剪紙賀新年」（橫批：文運昌隆），以及迎福酒肆的「春風送暖入屠蘇／爆竹聲中一歲除」（橫批：迎春納福）。邊走邊讀，就像在逛一座小小的春聯展。

#### 4. 溫暖的燈火光影

滿街紅燈籠搭配 **泛光（Bloom）** 後製效果與即時陰影，讓燈光帶著柔和的光暈；青石板路面映出燈影，室內則有宮燈與紅燭打出的暖橘色光。窗外是深藍夜空、明月與星光，冷暖對比讓整個古鎮看起來安靜又喜氣。

#### 5. 程序化生成的環境音效

聲音同樣是程式即時合成的：有冬夜的微風聲、河水的潺潺聲，還有以中國傳統 **五聲音階** 隨機響起的清脆風鈴。當你走進室內，戶外的聲音會像隔了一道牆般自然變得低沉柔和，走出門外又重新變得清晰，讓空間感更加真實。

#### 6. 零下載、即開即玩

所有貼圖、模型與聲音都在瀏覽器裡即時產生，整個遊戲打包成單一 HTML 檔案，在一般桌上型或筆記型電腦的 Chrome、Edge、Firefox 上都能直接遊玩。建議使用鍵盤與滑鼠操作，以獲得最好的體驗。

![福德祠與涼亭](docs/screenshots/03-shrine.png)
*古鎮福德祠——「歲慶呈祥 · 庇佑古鎮」，門旁春聯可賞讀，香爐與涼亭在燈籠下靜靜守候。*

![清寧居紅梅庭院](docs/screenshots/04-courtyard.png)
*清寧居 · 紅梅庭院——庭院深深，紅燈串過牆頭，石桌上擺著一盆討喜的金橘。*

### 四、小提示

- 畫面不夠流暢時，可以按 **ESC** 關閉「燈火泛光效果」。
- 覺得視角轉得太快或太慢，可以調整「視角靈敏度」。
- 坐在茶樓或酒肆二樓靠窗的位子，是欣賞整座古鎮夜景最好的地方。
- 戴上耳機遊玩，更能聽清楚河水、風聲與風鈴的層次。

---

## English

### 1. What is it?

**Spring Lantern Waters** is an **immersive first-person 3D exploration game** that you can play straight from your web browser. It is set in **Jinshui Ancient Town**, a fictional water town in the Jiangnan region of China during the Ming–Qing era, on the night of Chinese New Year's Eve. A full moon hangs in a starry winter sky, and fine snow drifts slowly through the lantern light. A small canal runs through the middle of town, crossed by the arched **Spring Welcome Bridge**, and strings of red lanterns are reflected in the water. On both sides of the streets you'll find old buildings with white walls, dark tiles and upturned eaves: a teahouse, a New Year goods shop, a tavern, a workshop, a shrine and courtyard homes. Red-and-gold couplets hang beside every door, and palace lanterns and wind chimes sway under the eaves.

This isn't a game you "beat." There is no quest list, no countdown, no score and no enemies. The idea was to keep a childhood memory of New Year's Eve: the streets are quiet, but every house is lit up and warm. You can wander alone, open any door you like, sit upstairs in the teahouse and watch the lanterns on the river, or walk up to a couplet and read it. Think of it as a traditional New Year painting you can step into, or a long evening walk where nobody interrupts you.

The whole town is **generated procedurally in real time with Three.js (WebGL)**. The buildings, furniture, lanterns, stone paths, water, and even the wood grain and wall textures are all drawn by code inside your browser. No outside models or image files are used. Because of that, the whole game is a single HTML file. There's nothing to install, no account to make and no big download to wait for.

### 2. How to play

#### Controls

| Control | Action |
| --- | --- |
| **W A S D** | Move forward, back, left and right to explore |
| **Mouse** | Look around (click the screen once to lock the cursor) |
| **E** | Open doors and windows, pull out drawers, sit down, light or put out lamps, inspect objects, read couplets and plaques |
| **ESC** | Pause the game and open the settings menu |

#### Step by step

1. **Enter the town.** The title screen shows the game's name and the controls. Press the red **"步入古鎮" (Enter the Town)** button. You'll appear in front of the great archway that reads "錦水迎春 · 江南古鎮" ("Spring Comes to Jinshui · A Jiangnan Ancient Town").
2. **Look for things to use.** A small white dot in the middle of the screen is your crosshair. When it's on something you can use, it turns into a glowing gold dot and a hint appears at the bottom of the screen, such as "Push open the carved window," "Sit and rest · Armchair," or "Take a closer look · Candied hawthorn." Press **E** to interact.
3. **Inspect and read.** When you inspect an object, a card at the bottom of the screen gives its name, its meaning and a bit of the tradition behind it. When you read a couplet, the card shows the first line, the second line and the horizontal scroll above them. Press **E** again to put the object back or close the card.
4. **Sit down.** Press **E** while facing a chair and your view moves into the seat. It's a nice way to enjoy the view out the window. Press **E** or any movement key to stand up again.
5. **Location names.** Whenever you enter a new area or go up to another floor, the place name and a short line of verse fade in at the top of the screen, for example "醉月茶樓 · 二樓雅座 — 推窗賞河燈" ("Drunken Moon Teahouse, upstairs — open the window to watch the river lanterns"). They fade out after a few seconds.
6. **Pause and settings.** Press **ESC** to pause. In the menu you can change or mute the ambient sound volume, adjust mouse sensitivity, and turn the lantern bloom effect on or off (turning it off helps on older computers). If you get lost, choose "Return to the Spring Gate entrance" to go straight back to the start.

#### A suggested route

For your first visit, try this walk. Start at the **Spring Gate** and head down **Jinshui Old Street and the New Year Square**. Stop at the **Drunken Moon Teahouse**: have tea on the ground floor, open the window in the upstairs room to watch the river lanterns, then step out onto the **viewing balcony** to look across at the Spring Welcome Bridge. Next, browse **Fuman Hall** and its shelves of rice cakes and kumquats. Read the "國泰民安" ("peace for the nation, safety for the people") couplets at the **Earth God Shrine**. Cross the **Spring Welcome Bridge** to **Qingning Lane on the east bank**, open the gate of **Qingning Residence**, walk through the red plum courtyard and climb to the upstairs study. Finally, visit the lantern workshop in **Hanmo Studio**, look over the whole town from the upstairs windows of **Yingfu Tavern**, and finish by ringing the wind chimes at the **Moon-Viewing Pavilion by the Water**.

![Study room](docs/screenshots/05-study.png)
*Qingning Residence, upstairs study: a lantern lamp on the desk, red berries in a vase, and lantern-lit rooftops outside the carved window.*

### 3. Features

#### Six buildings you can fully explore

| Building | Plaque subtitle | What you'll find |
| --- | --- | --- |
| **Drunken Moon Teahouse** | Jinshui tea fragrance | Ground-floor hall by the water, upstairs room for watching river lanterns, and a viewing balcony facing the bridge |
| **Fuman Hall** | New Year goods, candied fruit and pastries | A shop full of rice cakes, candied hawthorn, gift boxes and wine jars, plus a quiet back office |
| **Earth God Shrine** | Blessing the town | A main hall for the Earth God, an incense burner at the entrance and a pavilion to rest in |
| **Qingning Residence** | Poetry and books passed down the family | A red plum courtyard, main hall and bedroom, and an upstairs study: a cozy home keeping watch on New Year's Eve |
| **Hanmo Studio** | Spring couplets and lantern workshop | A calligraphy studio and lantern workshop full of paintings and colored lanterns |
| **Yingfu Tavern** | Tusu spring wine and New Year drinks | A warm ground-floor hall and upstairs seats with a view over the whole town |

Every building has furnished rooms, doors and windows that open, and stairs you can actually climb. Outdoors, you can also explore the **Spring Welcome Bridge**, the **Moon-Viewing Pavilion by the Water**, **Jinshui Old Street** and **Qingning Lane**.

#### Small, thoughtful interactions

Almost anything in town that looks like it should move really does. You can push open carved windows, pull out desk drawers, light or put out lanterns and table lamps, sit in armchairs and ring wind chimes. The inspection system includes many New Year objects, each with its own description:

- **Candied hawthorn (tanghulu)**: red hawthorn berries on a bamboo stick, coated in shiny sugar, a classic New Year street snack.
- **Osmanthus rice cake (niangao)**: yellow and white rice cakes topped with red dates. The name sounds like "rising higher every year."
- **Basket of kumquats**: in Chinese, "orange" (橘, *jú*) sounds like "luck" (吉, *jí*), so it stands for good fortune.
- **Gold-stamped red envelope**: holds New Year money from elders, with a wish for a safe and peaceful year.
- You can also take a closer look at the **brocade gift box** and the **Jingdezhen blue-and-white porcelain teapot**.

#### Couplets and plaques you can read

Each building has its own Spring Festival couplets, and you can read all of them up close. Here are some of them: the teahouse pairs "a pot of fragrant tea welcomes the new year" with "a breeze across half a couch, admiring the bright moon." The shop wishes for business that "reaches the four seas" and wealth that "flows to the three rivers." The shrine prays for "peace for the nation, safety for the people." The home says "a harmonious family has a hundred blessings; the word 'peace' is worth a thousand gold." The tavern recalls the famous poem line "with the sound of firecrackers, the old year is gone." Walking around feels like a small couplet exhibition.

#### Warm lantern lighting

Streets full of red lanterns are rendered with a **bloom** post-processing effect and real-time shadows, so every light has a soft glow. Lantern light reflects off the stone paths, and indoors the palace lanterns and red candles give the rooms a warm orange tone. Outside the windows, the deep blue sky, the moon and the stars create a cool-and-warm contrast that makes the town feel both calm and festive.

#### Ambient sound made by code

The sound is also synthesized live in your browser: a gentle winter wind, the flowing canal, and wind chimes that play random notes from the traditional Chinese **pentatonic scale**. When you go indoors, the outdoor sounds become low and muffled as if a wall were in the way, and they become clear again when you step outside.

#### No download, just play

All textures, models and sounds are created in the browser, and the game is packed into one HTML file. It runs in Chrome, Edge and Firefox on most desktop and laptop computers. A keyboard and mouse are recommended for the best experience.

![New Year goods shop](docs/screenshots/06-newyear-shop.png)
*Fuman Hall, the New Year goods shop: shelves of gift boxes, rice cakes, kumquats and wine jars, with a carved lattice window glowing behind the counter.*

### 4. Tips

- If the game runs slowly, press **ESC** and turn off the lantern bloom effect.
- If the camera turns too fast or too slow, adjust the mouse sensitivity.
- The window seats upstairs in the teahouse and the tavern have the best night views of the town.
- Play with headphones to hear the water, the wind and the chimes more clearly.

---

## 日本語

### 一、これは何？

**『春あかりの錦水（はるあかりのきんすい）』** は、ブラウザを開くだけで遊べる **没入型3D一人称の古鎮散策ゲーム** です。舞台は、中国・明清時代の江南地方にある架空の水郷「錦水古鎮」。時は旧正月の大晦日、冬の夜です。空には満月と星が浮かび、細かな雪が提灯の光の中をゆっくり舞い落ちます。町の真ん中を小川が流れ、アーチ形の「迎春石橋」が両岸を結び、川面には連なる赤い提灯が映っています。通りの両側には白壁と黒瓦、反り上がった軒先の古い建物が並びます。茶楼、正月用品の店、酒楼、工房、祠、中庭のある民家。どの門にも赤地に金文字の春聯（しゅんれん）が貼られ、軒下では宮灯や風鈴が揺れています。

これは「クリア」を目指すゲームではありません。クエストも制限時間もスコアもなく、敵も出てきません。作者が残したかったのは、子どもの頃の大晦日の感覚です。通りは静かなのに、どの家にも明かりがともり、温かい。ひとりでゆっくり歩き、好きな扉を開け、茶楼の二階に座って川の灯りを眺め、春聯に近づいて書かれた言葉を読む。中に入れる「年画（ねんが）」のような、誰にも邪魔されない夜の散歩のような作品です。

古鎮はすべて **Three.js（WebGL）でリアルタイムにプロシージャル生成** されています。建物、家具、提灯、石畳、川の水、さらに木目や壁のテクスチャまで、ブラウザの中でプログラムがその場で描いています。外部の3Dモデルや画像は一切使っていません。そのためゲーム全体が1つのHTMLファイルで、インストールも登録も、大きなダウンロードを待つ必要もありません。

### 二、遊び方

#### 基本操作

| 操作 | 内容 |
| --- | --- |
| **W A S D** | 前後左右に移動して古鎮を歩く |
| **マウス** | 周りを見回す（最初に画面をクリックしてカーソルをロック） |
| **E** | 扉・窓を開ける、引き出しを開ける、座る、灯りをつける／消す、物を近くで見る、春聯や扁額を読む |
| **ESC** | 一時停止して設定メニューを開く |

#### 遊びの流れ

1. **古鎮に入る**：タイトル画面にはゲーム名と操作説明が表示されます。赤い **「步入古鎮」（古鎮へ入る）** ボタンを押すと、「錦水迎春・江南古鎮」と書かれた大きな牌坊（はいぼう）の前に立っています。
2. **操作できる物を探す**：画面中央の小さな白い点が照準です。操作できる物に合わせると金色に光る点に変わり、画面下に「彫刻窓を開ける」「腰掛けて休む・太師椅」「近くで見る・サンザシ飴」などのヒントが出ます。**E** キーで操作できます。
3. **近くで見る・読む**：物を近くで見ると、画面下に名前や込められた意味、由来を紹介するカードが出ます。春聯を読むと、上の句・下の句・横批（よこがき）が表示されます。もう一度 **E** を押すと、物を元に戻すかカードを閉じます。
4. **座って休む**：椅子に向かって **E** を押すと、視点が自然に座席へ移ります。窓の外の景色をゆっくり眺めるのにぴったりです。立ち上がるときは **E** か移動キーを押します。
5. **場所の表示**：新しいエリアに入ったり別の階に上ったりすると、画面上部に場所の名前と短い詩句がふわりと表示されます。例えば「醉月茶樓・二樓雅座——推窗賞河燈」（窓を開けて川の灯りを楽しむ）。数秒で自然に消えるので、景色の邪魔になりません。
6. **一時停止と設定**：**ESC** で一時停止できます。メニューでは環境音の音量調整やミュート、視点感度の調整、提灯の光の効果（ブルーム）のオン／オフができます。古いパソコンではオフにすると動作が軽くなります。道に迷ったら「迎春の牌坊の入口へ戻る」を選べば、すぐスタート地点に戻れます。

#### おすすめ散策ルート

初めての方は、こんなルートで歩いてみてください。**迎春の牌坊** から **錦水老街・歳朝広場** を進み、**醉月茶楼** へ。一階でお茶を楽しんだら二階の席で窓を開けて川の灯りを眺め、**展望テラス** から迎春石橋を見渡します。次に **福満楼** で、棚いっぱいの年糕や金柑を見て回ります。**福徳祠** では「国泰民安」の春聯を読みましょう。**迎春石橋** を渡って **清寧巷・川の東岸** へ。**清寧居** の門を開け、紅梅の中庭を抜けて二階の書斎へ上ります。最後は **翰墨斎** の提灯工房をのぞき、**迎福酒肆** の二階の窓から古鎮全体の夜景を見下ろし、**水辺の月見亭** で軒下の風鈴を鳴らして、旅を締めくくりましょう。

![茶楼の二階](docs/screenshots/02-teahouse.png)
*醉月茶楼・二階席。窓を開ければ川の灯りが見えます。宮灯や赤いろうそく、青花の急須も近くで見られます。*

### 三、特徴

#### 1. 中まで歩いて入れる建物が6つ

| 建物 | 扁額の副題 | できること |
| --- | --- | --- |
| **醉月茶楼** | 錦水茗香 | 水辺の一階ホールでお茶、二階席で川の灯りを眺め、展望テラスから迎春橋を見渡す |
| **福満楼** | 歳朝年貨・蜜餞糕点 | 年糕、サンザシ飴、贈答箱、酒がめが並ぶ店。奥には静かな帳場もある |
| **福徳祠** | 歳慶呈祥・庇佑古鎮 | 「福徳正神」を祀る本殿、門前の香炉、ひと休みできる東屋 |
| **清寧居** | 詩書伝家 | 紅梅の中庭、母屋と寝室、二階の屋根裏書斎。大晦日を家族で過ごす温かな住まい |
| **翰墨斎** | 歳朝揮春・花灯工坊 | 墨の香りが満ちる書斎兼提灯工房。書画や色とりどりの提灯を鑑賞できる |
| **迎福酒肆** | 屠蘇春酒・歳宴小酌 | 酒の香りと灯りが温かい一階ホールと、町の夜景を一望できる二階席 |

どの建物にも家具の置かれた部屋、開け閉めできる扉と窓、実際に上れる階段があります。屋外にも **迎春石橋**、**水辺の月見亭**、**錦水老街**、**清寧巷** などの見どころがあります。

#### 2. 細やかで温かいインタラクション

古鎮では、動きそうに見える物はほとんど本当に動かせます。彫刻入りの格子窓を開ける、机の引き出しを開ける、提灯や卓上灯をつけたり消したりする、太師椅に座る、風鈴を鳴らす。近くで見られる正月の品々には、それぞれ説明が付いています。

- **冰糖葫蘆（サンザシ飴）**：赤いサンザシを竹串に刺し、透き通った飴でくるんだもの。春節の屋台に欠かせない味です。
- **桂花の年糕**：黄色と白の年糕に赤いナツメを飾ったもの。「年年高升」（年ごとに向上する）という願いが込められています。
- **籠いっぱいの金柑**：中国語で「橘」（jú）は「吉」（jí）と音が似ていて、「大吉大利」を表します。
- **金箔押しのお年玉袋（紅包）**：お年玉を入れる袋で、年長者からの「歳歳平安」の願いが込められています。
- ほかに **錦の贈答箱** や **景徳鎮の青花磁器の急須** なども、手に取るように眺められます。

#### 3. 読める春聯と扁額

建物ごとに専用の春聯が貼られていて、どれも近づいて読めます。例えば、茶楼の「一壺香茗迎新歲／半榻清風賞月明」（横批：茗香迎春）、福満楼の「生意興隆通四海／財源茂盛達三江」（横批：萬事如意）、福徳祠の「福降人間迎歲暖／德庇古鎮慶年豐」（横批：國泰民安）、清寧居の「和順一門有百福／平安二字值千金」（横批：吉慶有餘）、翰墨斎の「墨韻書香迎瑞氣／花燈剪紙賀新年」（横批：文運昌隆）、迎福酒肆の「春風送暖入屠蘇／爆竹聲中一歲除」（横批：迎春納福）。歩きながら読んでいくと、小さな春聯展を巡っているような気分になります。

#### 4. 温かい灯りの表現

通りいっぱいの赤い提灯に **ブルーム（光のにじみ）** 効果とリアルタイムの影を組み合わせ、灯りに柔らかな光の輪をまとわせています。石畳には提灯の光が映り、室内では宮灯や赤いろうそくが温かなオレンジ色の光を落とします。窓の外の深い藍色の夜空、月、星との寒暖のコントラストが、静かでありながらおめでたい古鎮の雰囲気をつくっています。

#### 5. コードで作る環境音

音もブラウザの中でリアルタイムに合成されています。冬の夜のそよ風、川のせせらぎ、そして中国の伝統的な **五音音階** でランダムに鳴る澄んだ風鈴。室内に入ると、外の音が壁越しのように低くこもり、外に出ると再びはっきり聞こえるので、空間の広がりをよりリアルに感じられます。

#### 6. ダウンロード不要、すぐ遊べる

テクスチャ、モデル、音はすべてブラウザ内で生成され、ゲーム全体が1つのHTMLファイルにまとまっています。一般的なデスクトップやノートパソコンの Chrome、Edge、Firefox でそのまま遊べます。快適に遊ぶには、キーボードとマウスでの操作がおすすめです。

![福徳祠](docs/screenshots/03-shrine.png)
*古鎮の福徳祠と東屋。門の春聯も読めます。提灯の下で線香の香炉が静かにたたずみます。*

### 四、ちょっとしたヒント

- 動作が重いときは、**ESC** で提灯の光の効果をオフにしてみてください。
- 視点が速すぎる・遅すぎると感じたら、視点感度を調整しましょう。
- 茶楼や酒楼の二階の窓際の席は、古鎮の夜景をいちばんきれいに楽しめる場所です。
- ヘッドホンで遊ぶと、川の音、風の音、風鈴の響きの重なりがよりはっきり聞こえます。

---

## 技術資訊 · Tech · 技術情報

- React 19 + TypeScript + Vite 7 + Tailwind CSS 4
- Three.js（WebGL、UnrealBloom 泛光、程序化貼圖 / procedural textures / プロシージャルテクスチャ）
- Web Audio API（程序化環境音 / procedural ambience / プロシージャル環境音）
- `vite-plugin-singlefile`：打包為單一 HTML / single-file build / 単一HTMLにビルド

### 本機執行 · Run locally · ローカル実行

```bash
npm install
npm run dev      # 開發 / development / 開発
npm run build    # 輸出到 dist/index.html / output to dist/index.html / dist/index.html へ出力
```

### 部署 · Deployment · デプロイ

推送到 `main` 後，GitHub Actions（`.github/workflows/deploy-pages.yml`）會自動建置並部署至 GitHub Pages。
Pushing to `main` builds and deploys to GitHub Pages automatically via GitHub Actions (`.github/workflows/deploy-pages.yml`).
`main` に push すると、GitHub Actions（`.github/workflows/deploy-pages.yml`）が自動でビルドし GitHub Pages にデプロイします。
