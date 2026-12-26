/* 會考陰陽寮的難度設定。想調整難度，改這個檔案就好。

   n      一場的題數
   rate   過關正確率，0.75 就是 75%
   hp     勾玉數，答錯一題碎一枚
   lo hi  出題範圍：全國答對率在 lo（含）到 hi（不含）之間的題目
   core coreN  其中至少 coreN 題，要從答對率低於 core 的題目裡出（只有極難使用）
   lv 難度名稱　mon 妖怪名稱　tip 說明文字　art bg 是 art 資料夾裡的圖檔 */
window.TIERS = [
  {id:'easy',lv:'簡單',mon:'破燈妖',art:'m1',bg:'b1',n:20,rate:.75,hp:8,lo:75,hi:101,tip:'全國有七成五以上的考生答對的題目。'},
  {id:'mid',lv:'中等',mon:'墨池河童',art:'m2',bg:'b2',n:25,rate:.80,hp:8,lo:65,hi:75,tip:'全國約七成考生答對的題目。'},
  {id:'hard',lv:'困難',mon:'鴉羽天狗',art:'m3',bg:'b3',n:30,rate:.85,hp:8,lo:55,hi:65,tip:'全國約六成考生答對的題目。'},
  {id:'hell',lv:'極難',mon:'九尾妖狐',art:'m4',bg:'b4',n:35,rate:.85,hp:10,lo:0,hi:55,core:50,coreN:24,tip:'大多是全國超過一半考生答錯的題目。'}
];
