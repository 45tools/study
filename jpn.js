/* 45 Study 国語（tools/build.py が src/jpn/*.js から作る。直接編集しない） */
/* 45 Study 国語：問題をその場で作る。tools/build.py が src/jpn/*.js をつなげて jpn.js を作る。
   単元の並び：中学校学習指導要領（平成29年告示）国語 第1学年〔知識及び技能〕(1) 言葉の特徴や使い方（漢字・語彙・文法）、(3) 我が国の言語文化（古典）。
   教科書の文章は使わない。古典の冒頭文は作品そのもの（著作権の保護期間外）から短く引く。
   ことば：文は "日本語|English|繁體中文" の3つを | でつなげて書き、X() で今の言語を取り出す。| のない文（日本語の語句そのもの）はどの言語でもそのまま出る。
   英語・繁体字の文では、日本語の語句を必ず「」でかこむ（テストで「」の外にかなが残っていないかを確かめる）。
   gen() が返すもの：{ q:問題, ans:答え, wrongs:[{v,why}], exp:解き方, tf:v=>○×の文, kind } （SCI・SOC と同じ形） */
const JPN=(()=>{
const LG=(()=>{ let l=null; try{ l=JSON.parse(localStorage.getItem("s_lang")); }catch(e){} if(!l){ const n=(navigator.language||"ja").toLowerCase(); l=n.startsWith("zh")?"zh":n.startsWith("ja")?"ja":"en"; } return {ja:0,en:1,"zh-Hant":2,zh:2}[l]??1; })();
const X=s=>{ if(typeof s!=="string") return s; const a=s.split("|"); return a.length===3?a[LG]:s; };
const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuf=a=>{ a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
const LET="ABCDEF";
/* 文の問題：[問題, 答え, [[誤答,理由]×3], 解き方, 図] → 問題を作る関数 */
function Q(q,ans,ws,exp,fig){ return ()=>{ const qq=X(q)+(fig?(typeof fig==="function"?fig():fig):""); return {q:qq,ans:X(ans),wrongs:ws.map(([v,why])=>({v:X(v),why:X(why)})),exp:X(exp),tf:v=>`${qq}<br>→ ${v}`,kind:fig?"fig":"word"}; }; }
/* 表から問題：rows=[[A,B,ひとこと?]]。ab＝A を見て B を答える問い、ba＝B を見て A を答える問い（どちらかは null でよい）。
   why＝その行の A と B の関係を言う文（{a}{b} に入れる）。誤答の理由はその誤答の行の why、解き方は正解の行の why（＋ひとこと）。
   同じ B の行がいくつかあってもよい（B→A の問いでは、同じ B の行は誤答に使わない） */
function TB(rows,ab,ba,why){ const out=[]; const fill=(s,r)=>X(s).replace(/\{a\}/g,X(r[0])).replace(/\{b\}/g,X(r[1]));
  const exp=r=>fill(why,r)+(r[2]?" "+X(r[2]):"");
  rows.forEach(r=>{
    if(ab) out.push(()=>{ const q=fill(ab,r),ans=X(r[1]),seen=new Set([ans]),ws=[];
      for(const x of shuf(rows)){ if(ws.length>=3) break; const v=X(x[1]); if(seen.has(v)) continue; seen.add(v); ws.push({v,why:fill(why,x)}); }
      return {q,ans,wrongs:ws,exp:exp(r),tf:v=>`${q}<br>→ ${v}`,kind:"word"}; });
    if(ba) out.push(()=>{ const q=fill(ba,r),ans=X(r[0]),seen=new Set([ans]),ws=[];
      for(const x of shuf(rows)){ if(ws.length>=3) break; const v=X(x[0]); if(X(x[1])===X(r[1])||seen.has(v)) continue; seen.add(v); ws.push({v,why:fill(why,x)}); }
      return {q,ans,wrongs:ws,exp:exp(r),tf:v=>`${q}<br>→ ${v}`,kind:"word"}; }); });
  return out; }
/* ========== 漢字 ========== */
// 読み：[語, 読み, [まちがえやすい読み×3], 手がかり（漢字ごとの読み。言語によらない）, ひとこと?]
const YOMI=[
  ["雰囲気","ふんいき",["ふいんき","ふんいけ","ぶんいき"],"雰（ふん）・囲（い）・気（き）","「ふいんき」は言いまちがえ。|「ふいんき」 is a common mispronunciation.|「ふいんき」是常見的錯誤念法。"],
  ["拍手","はくしゅ",["はくて","はくじゅ","ひょうしゅ"],"拍（はく）・手（しゅ）"],
  ["貢献","こうけん",["こうこん","くけん","こうげん"],"貢（こう）・献（けん）"],
  ["把握","はあく",["はおく","はやく","ばあく"],"把（は）・握（あく）"],
  ["披露","ひろう",["ひろ","はろう","ひろく"],"披（ひ）・露（ろう）"],
  ["抑揚","よくよう",["よくしょう","おくよう","よくあげ"],"抑（よく）・揚（よう）"],
  ["循環","じゅんかん",["じゅんけん","しゅんかん","じゅんえん"],"循（じゅん）・環（かん）"],
  ["克服","こくふく",["こくぶく","かつふく","こくふ"],"克（こく）・服（ふく）"],
  ["匿名","とくめい",["じゃくめい","とくみょう","にくめい"],"匿（とく）・名（めい）"],
  ["渋滞","じゅうたい",["しゅうたい","じゅうてい","しぶたい"],"渋（じゅう）・滞（たい）"],
  ["頻繁","ひんぱん",["ひんばん","びんぱん","ひんはん"],"頻（ひん）・繁（ぱん）"],
  ["奨励","しょうれい",["しょうりょく","そうれい","しょうらい"],"奨（しょう）・励（れい）"],
  ["境内","けいだい",["きょうない","けいない","さかいうち"],"境（けい）・内（だい）","寺や神社の敷地のこと。特別な読み方に注意。|The grounds of a temple or shrine. Note the unusual reading.|指寺廟或神社的境地。注意特別的念法。"],
  ["会釈","えしゃく",["かいしゃく","えしゃっく","かいせき"],"会（え）・釈（しゃく）","軽く頭を下げてあいさつすること。|A slight bow.|輕輕點頭致意。"],
  ["促す","うながす",["うなかす","そくす","もよおす"],"促（うなが）す"],
  ["偏る","かたよる",["かたむる","へんる","かたぶる"],"偏（かたよ）る"],
  ["潤う","うるおう",["うるう","じゅんう","うるむう"],"潤（うるお）う"],
  ["鮮やか","あざやか",["あさやか","せんやか","あでやか"],"鮮（あざ）やか"],
  ["繕う","つくろう",["つぐなう","なおう","ぜんう"],"繕（つくろ）う"],
  ["携わる","たずさわる",["たずさえる","けいわる","さずかわる"],"携（たずさ）わる","「たずさえる」なら送りがなは「える」（携える）。|「たずさえる」 would be written 「携える」.|「たずさえる」要寫成「携える」。"],
  ["培う","つちかう",["やしなう","ばいう","つちくう"],"培（つちか）う"],
  ["漂う","ただよう",["ひょうう","ただう","さまよう"],"漂（ただよ）う"],
  ["慎む","つつしむ",["しんむ","つつむ","いつくしむ"],"慎（つつし）む"],
  ["承る","うけたまわる",["うけまわる","しょうる","うけたまる"],"承（うけたまわ）る"],
  ["著しい","いちじるしい",["ちょしい","あらわしい","いちじしい"],"著（いちじる）しい"],
  ["遂げる","とげる",["ついげる","すいげる","とうげる"],"遂（と）げる"],
];
const yomiQ=YOMI.map(([w,r,ws,tp,note])=>()=>{ const tip=`「${tp}」`; const q=X(`「${w}」の読みは？|How is 「${w}」 read?|「${w}」怎麼念？`);
  const nt=note?" "+X(note):"";
  return {q,ans:r,wrongs:ws.map(v=>({v,why:X(`「${v}」ではなく「${r}」と読みます。|It is read 「${r}」, not 「${v}」.|要念「${r}」，不是「${v}」。`)+" "+tip+nt})),
    exp:tip+nt,tf:v=>`${q}<br>→ ${v}`,kind:"word"}; });

/* 同音異義語・同訓異字：グループ＝[[漢字, 意味(3言語)]…]、文＝[文（（ ）に読み）, 正しい漢字の番号, 送りがな?] */
function HG(groups){ const out=[];
  for(const [opts,sents] of groups) for(const [s,k,ok] of sents) out.push(()=>{ const suf=ok||"",ans=opts[k][0]+suf;
    const q=X("（　）の部分を漢字で書くと？|Which kanji fits the part in （　）?|（　）的部分要寫成哪個漢字？")+"<br>"+s;
    const mean=o=>{ const w=o[0]+suf,[mj,me,mz]=o[1].split("|"); return X(`「${w}」は${mj}|「${w}」: ${me}|「${w}」：${mz}`); };
    return {q,ans,wrongs:opts.filter((_,i)=>i!==k).map(o=>({v:o[0]+suf,why:mean(o)})),exp:mean(opts[k]),tf:v=>`${q}<br>→ ${v}`,kind:"word"}; });
  return out; }
const DOON=[
  [[["意外","「思っていたこととちがう」という意味。|unexpected|出乎意料"],["以外","「それをのぞいたほか」という意味。|other than; except|除此之外"],["遺骸","「死んだ人や動物の体」という意味。|remains (of the dead)|遺骸"]],
   [["試合は（いがい）な結果に終わった。",0],["日曜（いがい）は毎日練習がある。",1]]],
  [[["対象","「働きかける相手・目標」という意味。|target; the people or thing aimed at|對象、目標"],["対照","「比べ合わせること。ちがいがはっきりしていること」という意味。|contrast|對照、對比"],["対称","「（図形などが）つり合っていること」という意味。|symmetry|對稱"]],
   [["小学生を（たいしょう）にしたイベント。",0],["二人の性格は（たいしょう）的だ。",1],["左右（たいしょう）の図形。",2]]],
  [[["追求","「手に入れようとどこまでも追い求める」という意味。|to pursue (something you want)|追求（想得到的東西）"],["追究","「わからないことをどこまでも明らかにしようとする」という意味。|to investigate (the truth)|探究（真理）"],["追及","「責任などをどこまでも問いつめる」という意味。|to press someone (about responsibility)|追究（責任）"]],
   [["幸福を（ついきゅう）する。",0],["真理を（ついきゅう）する。",1],["責任を（ついきゅう）する。",2]]],
  [[["保証","「まちがいない・大丈夫だと請け合う」という意味。|to guarantee|保證"],["保障","「地位や権利などが害されないように守る」という意味。|to secure (rights, safety)|保障"],["補償","「与えた損害をつぐなう」という意味。|to compensate (for damage)|賠償、補償"]],
   [["この時計は品質を（ほしょう）します。",0],["社会（ほしょう）制度。",1],["事故の損害を（ほしょう）する。",2]]],
  [[["関心","「興味をもつこと」という意味。|interest|關心、興趣"],["感心","「りっぱだと心を動かされること」という意味。|to be impressed|佩服"],["歓心","「喜ぶ気持ち」という意味（「歓心を買う」）。|favor (to curry favor)|歡心"]],
   [["環境問題に（かんしん）を持つ。",0],["熱心な練習ぶりに（かんしん）する。",1]]],
  [[["機会","「ちょうどよい時・チャンス」という意味。|chance; opportunity|機會"],["機械","「動力で動く装置」という意味。|machine|機器、機械"],["器械","「簡単な道具や器具」という意味（「器械体操」など）。|apparatus; simple instrument|器械、器具"]],
   [["発表の（きかい）をもらう。",0],["工場の（きかい）が動く。",1]]],
  [[["移動","「位置が変わること」という意味。|moving from place to place|移動"],["異動","「勤め先での地位や持ち場が変わること」という意味。|a change of post at work|人事異動"],["異同","「ちがい」という意味。|difference|異同、差異"]],
   [["バスで（いどう）する。",0],["春の人事（いどう）。",1]]],
  [[["開放","「開けはなすこと。自由に出入りさせること」という意味。|opening (to the public)|開放"],["解放","「しばられているものを自由にすること」という意味。|release; freeing|解放、釋放"],["快方","「病気やけががよくなること」という意味。|recovery|好轉"]],
   [["休日に校庭を（かいほう）する。",0],["人質を（かいほう）する。",1],["病気が（かいほう）に向かう。",2]]],
  [[["構成","「いくつかの要素を組み立てること」という意味。|structure; composition|構成、結構"],["公正","「かたよらず正しいこと」という意味。|fair|公正"],["校正","「印刷物などの誤りを直すこと」という意味。|proofreading|校對"],["厚生","「健康で豊かな生活にすること」という意味。|public welfare|福利、衛生"]],
   [["文章の（こうせい）を考える。",0],["（こうせい）な判断をする。",1],["原稿を（こうせい）する。",2]]],
  [[["体制","「社会や組織の仕組み」という意味。|system (of a society or group)|體制"],["体勢","「体の構え・姿勢」という意味。|body posture|姿勢、體勢"],["態勢","「物事に対する身がまえ・準備」という意味。|readiness; preparedness|態勢、準備"]],
   [["政治（たいせい）が変わる。",0],["（たいせい）をくずして転んだ。",1]]],
];
const DOKUN=[
  [[["暑","気温が高いこと。|hot (weather)|天氣熱"],["熱","物の温度が高いこと。気持ちが高ぶること。|hot (to the touch); passionate|東西燙、熱情"],["厚","厚みがあること。|thick|厚"]],
   [["今年の夏は（あつ）い。",0,"い"],["（あつ）いお茶を飲む。",1,"い"],["（あつ）い辞書。",2,"い"]]],
  [[["測","長さ・高さ・深さ・広さなどを調べること。|to measure (length, height, area)|量（長度、高度、面積）"],["計","時間や数を調べること。|to time; to count|計（時間、數量）"],["量","重さや容積を調べること。|to weigh; to measure volume|量（重量、容量）"],["図","計画する・努めること。|to plan; to seek|謀求、力圖"]],
   [["身長を（はか）る。",0,"る"],["百メートル走のタイムを（はか）る。",1,"る"],["体重を（はか）る。",2,"る"],["問題の解決を（はか）る。",3,"る"]]],
  [[["取","手に持つ・書きとめることなど。|to take; to take (notes)|拿、記下"],["採","選んで集めること。|to gather; to pick|採集"],["捕","つかまえること。|to catch|捕捉"],["撮","写真などをとること。|to take (a photo)|拍攝"]],
   [["ノートにメモを（と）る。",0,"る"],["山で山菜を（と）る。",1,"る"],["網で虫を（と）る。",2,"る"],["旅行先で写真を（と）る。",3,"る"]]],
  [[["収","中に入れる・手に入れること。|to put away; to obtain|收、取得"],["納","お金や品物をわたすこと。しまうこと。|to pay; to deliver|繳納"],["治","世の中をしずめること。病気をなおすこと。|to govern|治理"],["修","学問や技術を身につけること。|to master (a study)|修習"]],
   [["大成功を（おさ）める。",0,"める"],["税金を（おさ）める。",1,"める"],["国を（おさ）める。",2,"める"],["学問を（おさ）める。",3,"める"]]],
  [[["努","力をつくすこと。|to make an effort|努力"],["務","役目を受け持つこと。|to serve as (a role)|擔任"],["勤","勤め先で働くこと。|to work (for a company)|任職、上班"]],
   [["問題の解決に（つと）める。",0,"める"],["学級会の議長を（つと）める。",1,"める"],["父は銀行に（つと）めている。",2,"め"]]],
  [[["会","人と人が顔を合わせること。|to meet (a person)|見面"],["合","一致すること。|to match; to agree|一致、合"],["遭","よくないことに出あうこと。|to run into (trouble)|遭遇"]],
   [["駅で友達に（あ）う。",0,"う"],["二人は意見がよく（あ）う。",1,"う"],["帰り道で夕立に（あ）う。",2,"う"]]],
  [[["写","そのとおりに書き取ること。写真にとること。|to copy; to photograph|抄寫、拍照"],["映","光や影で姿を表すこと。|to reflect; to project|映照、放映"],["移","場所を変えること。|to move (something)|移動"]],
   [["黒板の字をノートに（うつ）す。",0,"す"],["鏡に顔を（うつ）す。",1,"す"],["机をまどぎわに（うつ）す。",2,"す"]]],
  [[["開","閉じているものをひらくこと。|to open|打開"],["明","夜が終わって明るくなること。期間が終わること。|to dawn; to end (a period)|天亮、期間結束"],["空","中をからにすること。|to empty; to make room|空出來"]],
   [["窓を（あ）ける。",0,"ける"],["夜が（あ）ける。",1,"ける"],["バスでお年寄りに席を（あ）ける。",2,"ける"]]],
  [[["上","下から上へ行くこと。|to go up|往上"],["登","高い所へ自分の力で行くこと。|to climb|攀登"],["昇","勢いよく高く上がること。|to rise|上升"]],
   [["坂を（のぼ）る。",0,"る"],["富士山に（のぼ）る。",1,"る"],["東の空に日が（のぼ）る。",2,"る"]]],
  [[["立","まっすぐに起き上がること。その場所を去ること。|to stand; to leave (a seat)|站立、離開"],["建","建物ができること。|to be built|建起"],["裁","布や紙を寸法に合わせて切ること。|to cut (cloth)|裁剪"],["絶","つながりを切ること。|to cut off (contact)|斷絕"]],
   [["駅前に新しいビルが（た）つ。",1,"つ"],["布を型紙に合わせて（た）つ。",2,"つ"],["連絡を（た）つ。",3,"つ"]]],
];
const k1=yomiQ, k2=HG(DOON), k3=HG(DOKUN);
/* ========== 語句（ことわざ・慣用句・故事成語・四字熟語） ==========
   表：[語句（日本語のみ）, 意味(3言語), ひとこと(3言語)?]。同じ意味の語句（例：猿も木から落ちる／弘法にも筆の誤り）は同じ表に入れない（答えが2つになるため） */
const KOTO=[
  ["猫に小判","価値のわからない人に貴重なものを与えても役に立たない|something valuable is wasted on someone who can't appreciate it|再珍貴的東西，給不懂價值的人也沒用"],
  ["猿も木から落ちる","その道の名人でも、ときには失敗する|even experts sometimes make mistakes|再厲害的高手也會失手"],
  ["石の上にも三年","つらくてもがまんして続ければ、いつかは報われる|patience and persistence pay off in the end|只要堅持忍耐，終會有回報"],
  ["急がば回れ","急ぐときほど、安全で確実な方法をとるほうが結局早い|when in a hurry, the safe, sure way is faster in the end|越急越要走穩當的路，結果反而比較快"],
  ["塵も積もれば山となる","わずかなものでも、積み重なれば大きなものになる|little things add up to something big|積少成多"],
  ["二兎を追う者は一兎をも得ず","同時に二つのことをしようとすると、どちらもうまくいかない|chase two hares and you catch neither|同時追求兩件事，結果一件也做不成"],
  ["情けは人のためならず","人に親切にすれば、めぐりめぐって自分によい報いがある|kindness to others comes back to you in the end|對人好，終究會回報到自己身上","「親切にするとその人のためにならない」という意味ではない。|It does not mean \"kindness spoils people.\"|不是「同情別人反而害了他」的意思。"],
  ["転ばぬ先の杖","失敗しないように、前もって用心しておく|take precautions before things go wrong|未雨綢繆，事先做好防備"],
  ["百聞は一見にしかず","何度も聞くより、一度自分の目で見るほうがよくわかる|seeing once is better than hearing a hundred times|百聞不如一見"],
  ["能ある鷹は爪を隠す","本当に実力のある人は、それをむやみに見せびらかさない|truly able people don't show off|真正有本事的人不會隨便炫耀"],
  ["灯台下暗し","身近なことは、かえって気づきにくい|what is closest to you is often hardest to notice|越近的事越不容易察覺"],
  ["焼け石に水","少しばかりの助けでは、ほとんど効き目がない|too little help to make any difference|杯水車薪，幫助太少沒有效果"],
  ["案ずるより産むがやすし","心配していたことも、実際にやってみると意外にたやすい|things are easier to do than to worry about|事情做起來往往比擔心的容易"],
  ["良薬は口に苦し","ためになる忠告ほど、聞くのはつらい|good advice is hard to hear|良藥苦口，忠言逆耳"],
  ["泣き面に蜂","悪いことの上に、さらに悪いことが重なる|one misfortune on top of another|禍不單行"],
  ["果報は寝て待て","幸運は、あせらずに時機が来るのを待つのがよい|good luck comes to those who wait|好運要耐心等待"],
  ["のれんに腕押し","手ごたえがなく、張り合いがない|like pushing a curtain: no response at all|白費力氣，毫無反應"],
  ["腐っても鯛","すぐれたものは、いたんでもそれなりの値打ちがある|something truly good keeps its value even when worn|好東西即使變舊也仍有價值"],
];
const KANYO=[
  ["顔が広い","知り合いが多い|to know a lot of people|交遊廣闊"],
  ["手を焼く","扱いに困る|to have a hard time dealing with something|感到棘手"],
  ["耳が痛い","自分の弱点を言われて、聞くのがつらい|it hurts to hear (because it is true of you)|被說中缺點，聽了刺耳"],
  ["鼻が高い","得意で、誇らしい|to be proud|得意、驕傲"],
  ["口が軽い","言ってはいけないことを、すぐ人に話してしまう|can't keep a secret|嘴不牢，守不住秘密"],
  ["目がない","とても好きである|to love; to have a weakness for|非常喜歡"],
  ["足が出る","予定より多くお金を使ってしまう|to go over budget|超出預算"],
  ["肩を持つ","味方をする|to take someone's side|偏袒、站在某人那邊"],
  ["首を長くする","今か今かと待ちこがれる|to wait eagerly|引頸期盼"],
  ["舌を巻く","とても感心する、驚く|to be amazed|讚嘆不已"],
  ["腹を割る","本心を打ち明ける|to speak frankly; to open up|推心置腹，說出真心話"],
  ["歯が立たない","相手が強すぎて、とてもかなわない|to be no match for|完全不是對手"],
  ["骨が折れる","苦労する、手間がかかる|to take a lot of effort|費力、費工夫"],
  ["猫の額","場所がとても狭い|a tiny space|地方非常窄小"],
  ["油を売る","仕事の途中でむだ話などをして、なまける|to slack off by chatting|工作中閒聊偷懶"],
  ["さじを投げる","見込みがないと、あきらめる|to give up as hopeless|認為沒希望而放棄"],
  ["気が置けない","遠慮しなくてよく、気楽につき合える|easy to be around; no need to be formal|彼此不必客氣，相處輕鬆","「油断できない」という意味ではない。|It does not mean \"can't be trusted.\"|不是「不能大意」的意思。"],
  ["二の足を踏む","思い切れずに、ためらう|to hesitate|猶豫不決"],
  ["水に流す","過去のことを、なかったことにする|to let bygones be bygones|既往不咎"],
];
const KOJI=[
  ["矛盾","つじつまが合わないこと|a contradiction|前後不一致","「どんな盾も突き通す矛」と「どんな矛も防ぐ盾」を売った楚の人の話から（『韓非子』）。|From the man of Chu who sold a spear that could pierce any shield and a shield no spear could pierce (Han Feizi).|出自《韓非子》楚人賣矛與盾的故事。"],
  ["蛇足","よけいな付け足し|an unnecessary addition|多餘的東西","蛇の絵に足までかいて、酒を飲みそこねた人の話から。|From the man who drew legs on a snake and lost the wine.|出自畫蛇添足的故事。"],
  ["五十歩百歩","少しのちがいはあっても、本質的には同じ|there is little real difference|半斤八兩，本質上沒有差別","戦場で五十歩逃げた兵が、百歩逃げた兵を笑った話から（『孟子』）。|From the soldier who ran fifty steps and laughed at one who ran a hundred (Mencius).|出自《孟子》五十步笑百步。"],
  ["漁夫の利","二者が争っているすきに、第三者が利益を横取りする|a third party profits while two others fight|漁翁得利"],
  ["背水の陣","あとがない状況で、決死の覚悟で物事に当たる|an all-out effort with no way back|背水一戰"],
  ["推敲","文章や詩を何度も練り直す|to polish one's writing again and again|反覆修改文章","唐の詩人が「推す」と「敲く」のどちらにするか迷った話から。|From a Tang poet who could not decide between \"push\" and \"knock\" in a line.|出自唐代詩人賈島斟酌「推」「敲」的故事。"],
  ["杞憂","必要のない心配。取り越し苦労|needless worry|杞人憂天，不必要的擔心"],
  ["塞翁が馬","人生の幸不幸は予測できない|fortune and misfortune are hard to predict|塞翁失馬，焉知非福"],
  ["呉越同舟","仲の悪い者どうしが、同じ場所に居合わせる|enemies in the same boat|吳越同舟，敵對的人同處一地"],
  ["四面楚歌","周りが敵ばかりで、助けがなく孤立する|surrounded by enemies on all sides|四面楚歌，孤立無援"],
  ["守株","古いやり方やたまたまの成功にこだわって、進歩がない|clinging to old ways and waiting for luck to repeat|守株待兔，墨守成規"],
  ["画竜点睛","物事を完成させる、最後の大事な仕上げ|the finishing touch|畫龍點睛"],
  ["臥薪嘗胆","目的を果たすために、長い間苦労に耐える|enduring hardship for a long time to reach a goal|臥薪嘗膽"],
  ["覆水盆に返らず","一度してしまったことは、取り返しがつかない|what's done cannot be undone|覆水難收"],
];
const YOJI=[
  ["一石二鳥","一つのことをして、二つの利益を得る|two birds with one stone|一舉兩得"],
  ["異口同音","多くの人が、口をそろえて同じことを言う|many people saying the same thing|異口同聲"],
  ["以心伝心","言葉にしなくても、気持ちが通じ合う|understanding each other without words|心照不宣，心有靈犀"],
  ["自業自得","自分のした行いの報いを、自分が受ける|you reap what you sow|自作自受"],
  ["十人十色","考えや好みは、人によってちがう|everyone has different tastes and ideas|人各不同，各有所好"],
  ["一期一会","一生に一度の出会いだと思って大切にする|treasure each meeting, as it may never come again|一期一會，珍惜每次相遇"],
  ["危機一髪","ひとつまちがえば危険なことになる、せとぎわ|a narrow escape; by a hair|千鈞一髮"],
  ["右往左往","うろたえて、あちこち動き回る|running around in confusion|手忙腳亂，東奔西竄"],
  ["半信半疑","半分信じ、半分疑う|half believing, half doubting|半信半疑"],
  ["単刀直入","前置きなしに、いきなり本題に入る|getting straight to the point|開門見山，單刀直入"],
  ["一朝一夕","わずかな期間|in a short time; overnight|一朝一夕，短時間"],
  ["付和雷同","自分の考えを持たず、すぐ他人の意見に従う|going along with others without thinking|隨聲附和"],
  ["大器晩成","すぐれた人物は、遅れて大成する|great talents mature late|大器晚成"],
  ["適材適所","その人の能力に合った地位や仕事につける|the right person in the right place|人盡其才，適才適所"],
  ["絶体絶命","どうにもならない、追いつめられた状態|a desperate situation with no way out|走投無路，陷入絕境"],
  ["五里霧中","手がかりがなく、どうしてよいかわからない|completely lost; as if in a fog|摸不著頭緒，如墜五里霧中"],
];
const GQ=k=>[`「{a}」の意味は？|What does 「{a}」 mean?|「{a}」是什麼意思？`,`「{b}」という意味の${k[0]}は？|Which ${k[1]} means "{b}"?|意思是「{b}」的${k[2]}是？`,`「{a}」は「{b}」という意味。|「{a}」 means "{b}".|「{a}」是「{b}」的意思。`];
const GK={koto:["ことわざ","proverb","諺語"],kanyo:["慣用句","idiom","慣用語"],koji:["故事成語","idiom from a Chinese story","典故成語"],yoji:["四字熟語","four-character idiom","四字成語"]};
// 四字熟語の書き：[正しい書き, 読み, まちがえやすい書き×3, 手がかり(3言語)]
const YOJIW=[
  ["異口同音","いくどうおん",["異句同音","異口同意","意口同音"],"「異口」は「異なる口」＝多くの人の口。|「異口」 = many different mouths.|「異口」＝許多不同的嘴。"],
  ["絶体絶命","ぜったいぜつめい",["絶対絶命","絶体絶名","絶大絶命"],"「絶体」は体がきわまること。「絶対」ではない。|It is 「絶体」 (the body at its limit), not 「絶対」.|是「絶体」（身體走投無路），不是「絶対」。"],
  ["危機一髪","ききいっぱつ",["危機一発","危期一髪","機危一髪"],"「一髪」は髪の毛一本ほどのわずかな差。|「一髪」 = the width of a single hair.|「一髪」＝一根頭髮那麼小的差距。"],
  ["五里霧中","ごりむちゅう",["五里夢中","五理霧中","誤里霧中"],"「霧」の中で方向がわからないこと。「夢」ではない。|It is 「霧」 (fog), not 「夢」 (dream).|是「霧」，不是「夢」。"],
  ["単刀直入","たんとうちょくにゅう",["短刀直入","単刀直人","担刀直入"],"「単刀」は一本の刀で切りこむこと。|「単刀」 = charging in with a single sword.|「単刀」＝單槍匹馬拿一把刀衝進去。"],
  ["意味深長","いみしんちょう",["意味深重","意味慎重","異味深長"],"「深長」は奥深いこと。|「深長」 = deep and profound.|「深長」＝深奧。"],
  ["心機一転","しんきいってん",["心気一転","新機一転","心機一点"],"「心機」は心の動き。|「心機」 = the workings of the heart.|「心機」＝心思。"],
  ["自画自賛","じがじさん",["自我自賛","字画自賛","自画自参"],"自分でかいた絵（画）を自分でほめる（賛）。|Praising 「賛」 a picture 「画」 you drew yourself.|自己稱讚（賛）自己畫的畫（画）。"],
];
const yojiW=YOJIW.map(([w,r,ws,tip])=>()=>{ const q=X(`「${r}」を漢字で書くと？|Which is the correct way to write 「${r}」?|「${r}」的正確漢字是？`);
  return {q,ans:w,wrongs:ws.map(v=>({v,why:X(`「${v}」は誤り。|「${v}」 is wrong.|「${v}」是錯的。`)+" "+X(tip)})),exp:X(tip),tf:v=>`${q}<br>→ ${v}`,kind:"word"}; });
const g1=TB(KOTO,...GQ(GK.koto)), g2=TB(KANYO,...GQ(GK.kanyo)), g3=TB(KOJI,...GQ(GK.koji)), g4=[...TB(YOJI,...GQ(GK.yoji)),...yojiW];
/* ========== 文法（学校文法：文節・単語・文の成分・品詞） ==========
   文の書き方："/" が文節の区切り、"・" が文節の中の単語の区切り。文節は「自立語1つ＋付属語0こ以上」。 */
const BUN=[
  ["弟・が/公園・で/元気に/走る。"],
  ["白い/花・が/庭・に/咲い・た。"],
  ["窓・から/海・が/見える。"],
  ["兄・は/本・を/読ん・で/いる。","H"],
  ["机・の/上・に/ノート・が/ある。","「机の上に」は「机の／上に」の2つの文節。|「机の上に」 is two bunsetsu: 「机の／上に」.|「机の上に」是「机の／上に」兩個文節。"],
  ["大きな/木・の/下・で/休ん・だ。"],
  ["春・に/なる・と/桜・の/花・が/咲く。"],
  ["先生・が/黒板・に/字・を/書い・て/くださっ・た。","H"],
  ["夜空・に/星・が/美しく/光る。"],
  ["私・は/毎朝/犬・と/歩く。"],
  ["今日・は/とても/寒い。"],
  ["ぼく・は/駅・まで/走っ・て/行っ・た。"],
  ["母・が/作っ・た/カレー・は/おいしい。"],
  ["小さな/子ども・が/庭・で/遊ん・で/いる。","H"],
  ["雨・が/降っ・た・ので/試合・は/中止・に/なっ・た。"],
];
const HOJO="「（読んで）いる」「（書いて）くださる」のような補助動詞（もとの意味がうすれ、上の語に意味をそえる動詞）も、1つの文節になる。|Helper verbs such as 「いる」 in 「読んでいる」 and 「くださる」 in 「書いてくださる」 form their own bunsetsu.|像「読んでいる」的「いる」、「書いてくださる」的「くださる」這種補助動詞，也自成一個文節。";
const bsOf=s=>s.split("/").map(b=>b.split("・"));
const plain=s=>s.replace(/[\/・]/g,"");
const segB=bs=>bs.map(b=>b.join("")).join("／");
const segW=bs=>bs.flat().join("／");
const bnote=r=>r[1]?" "+X(r[1]==="H"?HOJO:r[1]):"";
const NUM=n=>X(`${n}つ|${n}|${n}個`);
function nOpts(n,lo){ return shuf([n-1,n+1,n+2,n-2].filter(x=>x>=lo&&x!==n)).slice(0,3); }
const bsCount=BUN.map(r=>()=>{ const bs=bsOf(r[0]),n=bs.length,s=plain(r[0]),seg=segB(bs);
  const q=X("次の文は、いくつの文節に分けられる？|How many bunsetsu (phrases) are in this sentence?|下面的句子可以分成幾個文節？")+"<br>"+s;
  const exp=X(`「ネ」を入れて区切れるところで分けると「${seg}」（${n}つ）。|Split wherever you can insert 「ネ」: 「${seg}」 (${n}).|在可以加「ネ」的地方斷開：「${seg}」（${n}個）。`)+bnote(r);
  return {q,ans:NUM(n),wrongs:nOpts(n,2).map(x=>({v:NUM(x),why:exp})),exp,tf:v=>`${q}<br>→ ${v}`,kind:"word"}; });
const tgCount=BUN.map(r=>()=>{ const bs=bsOf(r[0]),n=bs.flat().length,s=plain(r[0]),seg=segW(bs);
  const q=X("次の文は、いくつの単語に分けられる？|How many words (tango) are in this sentence?|下面的句子可以分成幾個單語？")+"<br>"+s;
  const exp=X(`単語に分けると「${seg}」（${n}つ）。助詞・助動詞も1つの単語。|Split into words: 「${seg}」 (${n}). Particles and auxiliary verbs count as words.|分成單語：「${seg}」（${n}個）。助詞、助動詞也各算一個單語。`);
  return {q,ans:NUM(n),wrongs:nOpts(n,3).map(x=>({v:NUM(x),why:exp})),exp,tf:v=>`${q}<br>→ ${v}`,kind:"word"}; });
const bsSplit=BUN.map(r=>()=>{ const bs=bsOf(r[0]),s=plain(r[0]),ans=segB(bs),cand=[];
  for(let i=0;i+1<bs.length;i++){ const a=bs[i].join(""),b=bs[i+1].join("").replace(/。$/,""); const m=bs.map(x=>x.slice()); m.splice(i,2,[...bs[i],...bs[i+1]]);
    cand.push({v:segB(m),why:X(`「${a}」と「${b}」は別の文節（「${a}ネ」「${b}ネ」と区切れる）。|「${a}」 and 「${b}」 are separate bunsetsu (「${a}ネ」, 「${b}ネ」).|「${a}」和「${b}」是不同的文節（可以說「${a}ネ」「${b}ネ」）。`)}); }
  bs.forEach((b,i)=>{ for(let k=1;k<b.length;k++){ const x=b.slice(0,k).join(""),y=b.slice(k).join("").replace(/。$/,""); const m=bs.map(z=>z.slice()); m.splice(i,1,b.slice(0,k),b.slice(k));
    cand.push({v:segB(m),why:X(`「${y}」は付属語なので、前の「${x}」とあわせて1つの文節になる。|「${y}」 is a dependent word, so it goes with 「${x}」 in one bunsetsu.|「${y}」是附屬語，要和前面的「${x}」合成一個文節。`)}); } });
  const q=X("文節に正しく区切ったものは？|Which shows the correct bunsetsu breaks?|哪一個正確地分出了文節？")+"<br>"+s;
  return {q,ans,wrongs:shuf(cand).slice(0,3),exp:X(`「ネ」を入れて区切れるところで分ける：「${ans}」。|Split wherever you can insert 「ネ」: 「${ans}」.|在可以加「ネ」的地方斷開：「${ans}」。`)+bnote(r),tf:v=>`${q}<br>→ ${v}`,kind:"word"}; });
// 自立語・付属語
const FUZ=["が","を","に","から","まで","ので","ます","た"], JIR=["山","走る","とても","美しい","この","しかし","はい","静かだ"];
const JIRw=v=>X(`「${v}」は自立語（それだけで意味がわかり、文節のはじめにくる）。|「${v}」 is an independent word: it has meaning by itself and begins a bunsetsu.|「${v}」是自立語（單獨就有意思，位於文節開頭）。`);
const FUZw=v=>X(`「${v}」は付属語（それだけでは意味がわからず、自立語のあとにつく）。|「${v}」 is a dependent word: it has no meaning alone and follows an independent word.|「${v}」是附屬語（單獨沒有意思，接在自立語後面）。`);
const fuzQ=()=>{ const a=pick(FUZ),q=X("次のうち、付属語はどれ？|Which of these is a dependent word (fuzokugo)?|下面哪一個是附屬語？");
  return {q,ans:a,wrongs:shuf(JIR).slice(0,3).map(v=>({v,why:JIRw(v)})),exp:FUZw(a),tf:v=>`${q}<br>→ ${v}`,kind:"word"}; };
const jirQ=()=>{ const a=pick(JIR),q=X("次のうち、自立語はどれ？|Which of these is an independent word (jiritsugo)?|下面哪一個是自立語？");
  return {q,ans:a,wrongs:shuf(FUZ).slice(0,3).map(v=>({v,why:FUZw(v)})),exp:JIRw(a),tf:v=>`${q}<br>→ ${v}`,kind:"word"}; };

/* 文の成分：[文, 文節, 成分, ひとこと?] */
const SEI={S:["主語","subject","主語","主語は「何が（は）」にあたる文節。|The subject tells who or what (often with 「が」 or 「は」).|主語是相當於「什麼（誰）」的文節。"],
  P:["述語","predicate","述語","述語は「どうする・どんなだ・何だ・ある（いる・ない）」にあたる文節。|The predicate tells what the subject does, is like, or is.|述語是相當於「做什麼、怎麼樣、是什麼、有沒有」的文節。"],
  M:["修飾語","modifier","修飾語","修飾語は、ほかの文節をくわしく説明する文節。|A modifier describes another bunsetsu in more detail.|修飾語是詳細說明其他文節的文節。"],
  C:["接続語","connective","接續語","接続語は、前後の文や文節をつなぐ文節。|A connective links what comes before to what follows.|接續語是連接前後句子或文節的文節。"],
  I:["独立語","independent element","獨立語","独立語は、ほかの文節と直接の関係がなく独立している文節（感動・呼びかけ・応答・提示）。|An independent element stands apart from the rest (exclamations, calls, replies, topic words).|獨立語是與其他文節沒有直接關係、獨立的文節（感嘆、呼喚、應答、提示）。"]};
const seiN=k=>X(SEI[k].slice(0,3).join("|"));
const SEIR=[
  ["弟が公園で元気に走る。","弟が","S"],["弟が公園で元気に走る。","走る","P"],["弟が公園で元気に走る。","元気に","M","「走る」をくわしくしている。|It describes 「走る」.|它在詳細說明「走る」。"],
  ["弟が公園で元気に走る。","公園で","M","「どこで」走るのかをくわしくしている。|It tells where he runs.|說明在哪裡跑。"],
  ["はい、私が行きます。","はい","I","応答の独立語。|A reply.|表示應答的獨立語。"],["はい、私が行きます。","私が","S"],
  ["ああ、きれいな夕焼けだ。","ああ","I","感動の独立語。|An exclamation.|表示感嘆的獨立語。"],["ああ、きれいな夕焼けだ。","夕焼けだ","P","「何だ」にあたる。|It tells what something is.|相當於「是什麼」。"],
  ["ああ、きれいな夕焼けだ。","きれいな","M","「夕焼けだ」をくわしくしている。|It describes 「夕焼けだ」.|它在詳細說明「夕焼けだ」。"],
  ["雨が降った。だから、試合は中止だ。","だから","C"],["寒かったので、上着を着た。","寒かったので","C","「〜ので」「〜から」で、理由を表してあとにつなぐ文節も接続語。|A bunsetsu ending in 「〜ので」 that gives a reason is also a connective.|以「〜ので」表示理由、接到後面的文節也是接續語。"],
  ["急いだが、バスに乗りおくれた。","急いだが","C"],["花子さん、こちらへ来てください。","花子さん","I","呼びかけの独立語。|A call to someone.|表示呼喚的獨立語。"],
  ["夏休み、それは楽しい季節だ。","夏休み","I","提示の独立語。|A topic word set apart.|表示提示的獨立語。"],
  ["私は本を読む。","本を","M","「何を」読むのかをくわしくしている（連用修飾語）。|It tells what is read, so it modifies 「読む」.|說明讀什麼，是修飾「読む」的修飾語。"],
  ["鳥も空を飛ぶ。","鳥も","S","「も」がついても主語になる。|It is the subject even with 「も」.|加「も」也可以是主語。"],
  ["父は医者だ。","医者だ","P"],["庭に赤い花が咲いた。","花が","S"],["庭に赤い花が咲いた。","赤い","M","「花が」をくわしくしている（連体修飾語）。|It describes 「花が」.|它在詳細說明「花が」。"],
];
const seiQ=SEIR.map(([s,t,k,nt])=>()=>{ const q=X(`次の文の「${t}」は、文の成分では何？|In this sentence, what is 「${t}」?|下面句子中的「${t}」是哪一種句子成分？`)+"<br>"+s;
  const is=X(`「${t}」は${SEI[k][0]}。|「${t}」 is ${({S:"the ",P:"the ",M:"a ",C:"a ",I:"an "})[k]}${SEI[k][1]}.|「${t}」是${SEI[k][2]}。`)+(nt?" "+X(nt):"");
  return {q,ans:seiN(k),wrongs:shuf(Object.keys(SEI).filter(x=>x!==k)).slice(0,3).map(x=>({v:seiN(x),why:X(SEI[x][3])+" "+is})),exp:is+" "+X(SEI[k][3]),tf:v=>`${q}<br>→ ${v}`,kind:"word"}; });

/* 品詞：[ふくまれる文 or null, 語, 品詞, まちがえやすい品詞×3, ひとこと?] */
const HIN={n:["名詞","noun","名詞","名詞は、物事の名前を表し、「が」をつけて主語になれる。活用しない。|A noun names a thing and can be a subject with 「が」. It doesn't conjugate.|名詞表示事物的名稱，加「が」可當主語，沒有活用。"],
  v:["動詞","verb","動詞","動詞は、動作・作用・存在を表し、言い切りの形がウ段の音で終わる。|A verb shows an action or existence; its dictionary form ends in an -u sound.|動詞表示動作、作用或存在，原形以u段音結尾。"],
  a:["形容詞","i-adjective","形容詞","形容詞は、性質・状態を表し、言い切りの形が「い」で終わる。|An i-adjective describes a quality; its dictionary form ends in 「い」.|形容詞表示性質、狀態，原形以「い」結尾。"],
  na:["形容動詞","na-adjective","形容動詞","形容動詞は、性質・状態を表し、言い切りの形が「だ・です」で終わる。|A na-adjective describes a quality; its dictionary form ends in 「だ」 or 「です」.|形容動詞表示性質、狀態，原形以「だ」「です」結尾。"],
  adv:["副詞","adverb","副詞","副詞は、活用せず、主に用言（動詞・形容詞・形容動詞）をくわしくする。|An adverb doesn't conjugate and mainly modifies verbs and adjectives.|副詞沒有活用，主要修飾用言（動詞、形容詞、形容動詞）。"],
  ren:["連体詞","adnominal (rentaishi)","連體詞","連体詞は、活用せず、体言（名詞）だけをくわしくする。|An adnominal doesn't conjugate and only modifies nouns.|連體詞沒有活用，只修飾體言（名詞）。"],
  conj:["接続詞","conjunction","接續詞","接続詞は、活用せず、前後の文や語をつなぐ。|A conjunction links sentences or words.|接續詞沒有活用，用來連接前後的句子或詞語。"],
  int:["感動詞","interjection","感嘆詞","感動詞は、感動・呼びかけ・応答・あいさつを表し、それだけで独立語になる。|An interjection expresses a feeling, call, reply or greeting and stands alone.|感嘆詞表示感嘆、呼喚、應答、打招呼，可單獨成為獨立語。"],
  p:["助詞","particle","助詞","助詞は、活用しない付属語。語と語の関係を示したり、意味をそえたりする。|A particle is a dependent word that doesn't conjugate; it shows how words relate.|助詞是沒有活用的附屬語，表示詞與詞的關係或增添意思。"],
  aux:["助動詞","auxiliary verb","助動詞","助動詞は、活用する付属語。|An auxiliary verb is a dependent word that conjugates.|助動詞是有活用的附屬語。"]};
const hinN=k=>X(HIN[k].slice(0,3).join("|"));
const HINR=[
  [null,"走る","v",["n","a","adv"]],[null,"美しい","a",["na","v","ren"]],[null,"静かだ","na",["a","n","adv"]],
  ["大きな木","大きな","ren",["a","na","adv"],"「大きい」なら形容詞。「大きな」は形が変わらず、名詞だけをくわしくする。|「大きい」 would be an i-adjective; 「大きな」 never changes form and only modifies nouns.|「大きい」是形容詞；「大きな」沒有活用，只修飾名詞。"],
  ["ゆっくり歩く","ゆっくり","adv",["na","ren","v"]],["この本を読む","この","ren",["n","adv","a"]],
  ["雨が降った。しかし、試合は行われた。","しかし","conj",["adv","int","p"]],
  [null,"おはよう","int",["n","adv","conj"],"あいさつの言葉は感動詞。|Greetings are interjections.|打招呼的話是感嘆詞。"],
  ["本を読む","を","p",["aux","conj","adv"]],
  ["映画を見たい","たい","aux",["p","a","v"],"「たく・たかっ・たい・たけれ」と活用する付属語。|It conjugates (「たく」, 「たかっ」, 「たい」, 「たけれ」).|會變成「たく、たかっ、たい、たけれ」，是有活用的附屬語。"],
  [null,"きれいだ","na",["a","n","adv"],"「きれい」は「い」で終わるが、言い切りは「きれいだ」なので形容動詞。|「きれい」 ends in 「い」, but its dictionary form is 「きれいだ」.|「きれい」雖然以「い」結尾，原形是「きれいだ」，所以是形容動詞。"],
  ["とても寒い","とても","adv",["a","ren","conj"]],[null,"学校","n",["v","adv","ren"]],
  ["いいえ、ちがいます。","いいえ","int",["adv","conj","n"]],["朝ごはんを食べた。そして、家を出た。","そして","conj",["adv","int","p"]],
  ["ある日のこと","ある","ren",["v","a","adv"],"「本がある」の「ある」は動詞。「ある日」の「ある」は名詞だけをくわしくする連体詞。|In 「本がある」 it is a verb; in 「ある日」 it only modifies a noun.|「本がある」的「ある」是動詞；「ある日」的「ある」只修飾名詞，是連體詞。"],
  ["机の上に本がある","ある","v",["ren","a","aux"],"ものが存在することを表す動詞。|Here it is a verb meaning \"to exist\".|表示東西存在的動詞。"],
  [null,"楽しい","a",["na","v","adv"]],
  ["もし雨なら中止だ","もし","adv",["conj","ren","int"],"「もし〜なら」のように、決まった言い方と呼応する副詞。|「もし」 is an adverb that pairs with 「〜なら」.|「もし」是與「〜なら」呼應的副詞。"],
  ["弟と遊ぶ","と","p",["aux","conj","n"]],
];
const hinQ=HINR.map(([c,t,k,ws,nt])=>()=>{ const q=c?X(`「${c}」の「${t}」の品詞は？|What part of speech is 「${t}」 in 「${c}」?|「${c}」中的「${t}」是什麼詞性？`):X(`「${t}」の品詞は？|What part of speech is 「${t}」?|「${t}」是什麼詞性？`);
  const is=X(`「${t}」は${HIN[k][0]}。|「${t}」 is ${/^[aeiou]/.test(HIN[k][1])?"an":"a"} ${HIN[k][1]}.|「${t}」是${HIN[k][2]}。`)+(nt?" "+X(nt):"");
  return {q,ans:hinN(k),wrongs:ws.map(x=>({v:hinN(x),why:X(HIN[x][3])+" "+is})),exp:is+" "+X(HIN[k][3]),tf:v=>`${q}<br>→ ${v}`,kind:"word"}; });
const b1=[...bsCount,...bsSplit,...tgCount,fuzQ,fuzQ,jirQ,jirQ], b2=seiQ, b3=hinQ;
/* ========== 古典入門（歴史的仮名遣い・古語・作品） ========== */
const RULE={ha:"語中・語尾の「は・ひ・ふ・へ・ほ」は「わ・い・う・え・お」に直す。|「は・ひ・ふ・へ・ほ」 in the middle or at the end of a word become 「わ・い・う・え・お」.|詞中、詞尾的「は・ひ・ふ・へ・ほ」改成「わ・い・う・え・お」。",
  wo:"「ゐ・ゑ・を」は「い・え・お」に直す。|「ゐ・ゑ・を」 become 「い・え・お」.|「ゐ・ゑ・を」改成「い・え・お」。",
  dz:"「ぢ・づ」は「じ・ず」に直す。|「ぢ・づ」 become 「じ・ず」.|「ぢ・づ」改成「じ・ず」。",
  au:"「あう」の音（au）は「おう」（ô）に直す。例：「やう」→「よう」|The sound au becomes ô, e.g. 「やう」 → 「よう」.|「あう」的音（au）改成「おう」（ô），例如「やう」→「よう」。",
  iu:"「いう」の音（iu）は「ゆう」（yû）に直す。例：「しう」→「しゅう」|The sound iu becomes yû, e.g. 「しう」 → 「しゅう」.|「いう」的音（iu）改成「ゆう」（yû），例如「しう」→「しゅう」。",
  eu:"「えう」の音（eu）は「よう」（yô）に直す。例：「けう」→「きょう」|The sound eu becomes yô, e.g. 「けう」 → 「きょう」.|「えう」的音（eu）改成「よう」（yô），例如「けう」→「きょう」。",
  kwa:"「くわ・ぐわ」は「か・が」に直す。|「くわ・ぐわ」 become 「か・が」.|「くわ・ぐわ」改成「か・が」。"};
const RSHORT={ha:"ハ行→ワ行|「は」-row → 「わ」-row|「は」行→「わ」行",wo:"ゐ・ゑ・を→い・え・お|「ゐ・ゑ・を」 → 「い・え・お」|「ゐ・ゑ・を」→「い・え・お」",dz:"ぢ・づ→じ・ず|「ぢ・づ」 → 「じ・ず」|「ぢ・づ」→「じ・ず」",
  au:"au→ô|au → ô|au→ô",iu:"iu→yû|iu → yû|iu→yû",eu:"eu→yô|eu → yô|eu→yô",kwa:"くわ→か|「くわ」 → 「か」|「くわ」→「か」"};
const RNAME={ha:"語中・語尾のハ行→ワ行|「は・ひ・ふ・へ・ほ」 → 「わ・い・う・え・お」|詞中、詞尾的「は」行→「わ」行",wo:"ゐ・ゑ・を→い・え・お|「ゐ・ゑ・を」 → 「い・え・お」|「ゐ・ゑ・を」→「い・え・お」",dz:"ぢ・づ→じ・ず|「ぢ・づ」 → 「じ・ず」|「ぢ・づ」→「じ・ず」",
  au:"あう（au）→おう（ô）|au → ô|「あう」（au）→「おう」（ô）",iu:"いう（iu）→ゆう（yû）|iu → yû|「いう」（iu）→「ゆう」（yû）",eu:"えう（eu）→よう（yô）|eu → yô|「えう」（eu）→「よう」（yô）",kwa:"くわ・ぐわ→か・が|「くわ・ぐわ」 → 「か・が」|「くわ・ぐわ」→「か・が」"};
// [歴史的仮名遣い, 現代仮名遣い, まちがえやすい書き×3, きまり, ひとこと?]
const KANA=[
  ["いふ","いう",["いぶ","ゆう","いお"],["ha"],"「言う」は今も「いう」と書く（「ゆう」とは書かない）。|「言う」 is still written 「いう」, not 「ゆう」.|「言う」現在也寫成「いう」，不寫「ゆう」。"],
  ["いはく","いわく",["いはく","いあく","いかく"],["ha"]],["かほ","かお",["かほ","かよ","かを"],["ha"]],["あはれ","あわれ",["あはれ","あばれ","あいれ"],["ha"]],
  ["おもふ","おもう",["おもふ","おもお","おもゆ"],["ha"]],["なほ","なお",["なほ","なを","なよ"],["ha"]],["たまふ","たまう",["たまふ","たまお","たまゆ"],["ha"]],
  ["いへ","いえ",["いへ","いべ","いい"],["ha"]],["こひ","こい",["こひ","こび","こえ"],["ha"]],["にほひ","におい",["にほひ","におひ","にほい"],["ha"]],
  ["うるはし","うるわし",["うるはし","うるあし","うるばし"],["ha"]],["まへ","まえ",["まへ","まべ","まい"],["ha"]],
  ["をかし","おかし",["をかし","わかし","うかし"],["wo"]],["をとこ","おとこ",["をとこ","わとこ","うとこ"],["wo"]],["ゐなか","いなか",["ゐなか","うなか","ひなか"],["wo"]],
  ["ゐる","いる",["ゐる","うる","える"],["wo"]],["こゑ","こえ",["こゑ","こへ","こい"],["wo"]],
  ["もみぢ","もみじ",["もみぢ","もみち","もみぎ"],["dz"]],["よろづ","よろず",["よろづ","よろつ","よろす"],["dz"]],
  ["はぢ","はじ",["はぢ","わじ","わぢ"],["dz"],"語頭の「は」はそのまま。|A 「は」 at the start of a word stays as it is.|詞首的「は」不改。"],
  ["くわし","かし",["くわし","くし","こわし"],["kwa"],"「菓子」のこと。|It means 「菓子」 (sweets).|指「菓子」（點心）。"],
  ["かはづ","かわず",["かはづ","かわづ","かはず"],["ha","dz"]],
  ["やうやう","ようよう",["やうやう","やおやお","ようやう"],["au"]],["まうす","もうす",["まうす","まおす","もおす"],["au"]],
  ["かうべ","こうべ",["かうべ","かおべ","こおべ"],["au"],"「頭」のこと。|It means 「頭」 (head).|指「頭」。"],
  ["さうらふ","そうろう",["さうらふ","そうらう","そうらふ"],["ha","au"]],
  ["うつくしう","うつくしゅう",["うつくしう","うつくしゆう","うつくしょう"],["iu"]],["きうり","きゅうり",["きうり","きょうり","きゆうり"],["iu"]],
  ["けふ","きょう",["けふ","けう","きゅう"],["ha","eu"],"「今日」のこと。|It means 「今日」 (today).|指「今日」（今天）。"],
  ["てふてふ","ちょうちょう",["てふてふ","てうてう","ちゅうちゅう"],["ha","eu"]],
  ["あふぎ","おうぎ",["あふぎ","あうぎ","おおぎ"],["ha","au"],"「扇」のこと。|It means 「扇」 (folding fan).|指「扇」（扇子）。"],
];
const kexp=r=>r[3].map(k=>X(RULE[k])).join(" ")+(r[4]?" "+X(r[4]):"");
const kanaQ=KANA.map(r=>()=>{ const [a,b,ws]=r,q=X(`「${a}」を現代仮名遣いに直すと？|Rewrite 「${a}」 in modern kana spelling.|把「${a}」改成現代假名拼法。`);
  return {q,ans:b,wrongs:ws.map(v=>({v,why:X(`「${v}」ではなく「${b}」。|Not 「${v}」 but 「${b}」.|不是「${v}」，是「${b}」。`)+" "+kexp(r)})),exp:kexp(r),tf:v=>`${q}<br>→ ${v}`,kind:"word"}; });
const ruleQ=KANA.filter(r=>r[3].length===1).map(r=>()=>{ const [a,b]=r,k=r[3][0],q=X(`「${a}」→「${b}」のように直すきまりは？|Which rule turns 「${a}」 into 「${b}」?|把「${a}」改成「${b}」是根據哪一條規則？`);
  return {q,ans:X(RNAME[k]),wrongs:shuf(Object.keys(RULE).filter(x=>x!==k)).slice(0,3).map(x=>({v:X(RNAME[x]),why:X(RULE[x])})),exp:X(RULE[k]),tf:v=>`${q}<br>→ ${v}`,kind:"word"}; });

// 古語：[古語, 意味(3言語), ひとこと?]
const KOGO=[
  ["いと","とても・たいそう|very|非常、很"],
  ["うつくし","かわいらしい|lovely; sweet|可愛","今の「美しい」とは意味がちがう。|Not the same as modern 「美しい」 (beautiful).|和現代的「美しい」（美麗）意思不同。"],
  ["あやし","不思議だ|strange; mysterious|奇怪、不可思議"],
  ["をかし","趣がある・興味深い|charming; interesting|有情趣、有趣","『枕草子』によく出てくることば。|Often used in 「枕草子」.|《枕草子》中常見的詞。"],
  ["あはれ","しみじみとした趣がある|deeply moving|深有感觸、令人感動"],
  ["いみじ","（よくも悪くも）程度がはなはだしい|extreme (good or bad)|非常、極其（好壞皆可）"],
  ["つとめて","早朝|early morning|清晨"],
  ["ゆかし","見たい・聞きたい・知りたい|to want to see, hear or know|想看、想聽、想知道"],
  ["よろづ","いろいろ・さまざま|all sorts of; many|各種各樣"],
  ["ありがたし","めったにない|rare; hard to find|難得、少有","今の「ありがとう」のもとになったことば。|The root of modern 「ありがとう」.|是現代「ありがとう」的由來。"],
  ["いとほし","気の毒だ|pitiful; sad to see|令人同情"],
  ["おどろく","はっと気がつく・目を覚ます|to notice suddenly; to wake up|突然察覺、醒來"],
  ["めでたし","すばらしい・りっぱだ|splendid|出色、了不起"],
  ["としごろ","長年|for many years|多年來"],
];
const kogo=TB(KOGO,"古語「{a}」の意味は？|What does the classical word 「{a}」 mean?|古語「{a}」是什麼意思？","「{b}」という意味の古語は？|Which classical word means \"{b}\"?|意思是「{b}」的古語是？","「{a}」は「{b}」という意味。|「{a}」 means \"{b}\".|「{a}」是「{b}」的意思。");

// 作品：[作品名(3言語), 作者(3言語) or null, 書き出し]
const SAKU=[
  ["『竹取物語』|「竹取物語」 (The Tale of the Bamboo Cutter)|《竹取物語》",null,"今は昔、竹取の翁といふものありけり。"],
  ["『枕草子』|「枕草子」 (The Pillow Book)|《枕草子》","清少納言|Sei Shonagon|清少納言","春はあけぼの。"],
  ["『源氏物語』|「源氏物語」 (The Tale of Genji)|《源氏物語》","紫式部|Murasaki Shikibu|紫式部","いづれの御時にか、女御、更衣あまたさぶらひたまひける中に"],
  ["『土佐日記』|「土佐日記」 (The Tosa Diary)|《土佐日記》","紀貫之|Ki no Tsurayuki|紀貫之","男もすなる日記といふものを、女もしてみむとてするなり。"],
  ["『平家物語』|「平家物語」 (The Tale of the Heike)|《平家物語》",null,"祇園精舎の鐘の声、諸行無常の響きあり。"],
  ["『方丈記』|「方丈記」 (Hojoki)|《方丈記》","鴨長明|Kamo no Chomei|鴨長明","ゆく河の流れは絶えずして、しかももとの水にあらず。"],
  ["『徒然草』|「徒然草」 (Essays in Idleness)|《徒然草》","兼好法師|Kenko|兼好法師","つれづれなるままに、日暮らし、硯にむかひて"],
  ["『おくのほそ道』|「おくのほそ道」 (The Narrow Road to the Deep North)|《奧之細道》","松尾芭蕉|Matsuo Basho|松尾芭蕉","月日は百代の過客にして、行きかふ年もまた旅人なり。"],
];
const sakuOpen=TB(SAKU.map(r=>[r[2],r[0]]),"「{a}」という書き出しの作品は？|Which work begins 「{a}」?|以「{a}」開頭的作品是？",null,"「{a}」は{b}の書き出し。|「{a}」 is the opening of {b}.|「{a}」是{b}的開頭。");
const sakuAuth=TB(SAKU.filter(r=>r[1]).map(r=>[r[0],r[1]]),"{a}の作者は？|Who wrote {a}?|{a}的作者是？","{b}が書いた作品は？|Which work did {b} write?|{b}寫的作品是？","{a}の作者は{b}。|{a} was written by {b}.|{a}的作者是{b}。");
const T_TK=X(SAKU[0][0]),T_GJ=X(SAKU[2][0]),T_HK=X(SAKU[4][0]),T_TS=X(SAKU[3][0]),T_MK=X(SAKU[1][0]),T_HJ=X(SAKU[5][0]),T_TZ=X(SAKU[6][0]);
const sakuQ=[
  Q("日本の三大随筆に入らないものは？|Which is NOT one of the three great essay collections (zuihitsu) of Japan?|下面哪一部不屬於日本三大隨筆？",SAKU[0][0],
    [[SAKU[1][0],`${T_MK}は清少納言の随筆。三大随筆の一つ。|${T_MK} is Sei Shonagon's essay collection, one of the three.|${T_MK}是清少納言的隨筆，三大隨筆之一。`],[SAKU[5][0],`${T_HJ}は鴨長明の随筆。三大随筆の一つ。|${T_HJ} is Kamo no Chomei's essay, one of the three.|${T_HJ}是鴨長明的隨筆，三大隨筆之一。`],[SAKU[6][0],`${T_TZ}は兼好法師の随筆。三大随筆の一つ。|${T_TZ} is Kenko's essay collection, one of the three.|${T_TZ}是兼好法師的隨筆，三大隨筆之一。`]],
    `${T_TK}は物語。三大随筆は${T_MK}・${T_HJ}・${T_TZ}。|${T_TK} is a tale. The three essays are ${T_MK}, ${T_HJ} and ${T_TZ}.|${T_TK}是物語。三大隨筆是${T_MK}、${T_HJ}、${T_TZ}。`),
  Q("現存する日本最古の物語といわれる作品は？|Which work is said to be the oldest surviving Japanese tale (monogatari)?|據說是現存最古老的日本物語的作品是？",SAKU[0][0],
    [[SAKU[2][0],`${T_GJ}は平安時代中ごろの、紫式部の長い物語。|${T_GJ} is Murasaki Shikibu's long tale from the mid-Heian period.|${T_GJ}是平安時代中期紫式部的長篇物語。`],[SAKU[4][0],`${T_HK}は鎌倉時代の軍記物語。|${T_HK} is a war tale from the Kamakura period.|${T_HK}是鎌倉時代的軍記物語。`],[SAKU[3][0],`${T_TS}は紀貫之の日記。|${T_TS} is Ki no Tsurayuki's diary.|${T_TS}是紀貫之的日記。`]],
    `${T_TK}は平安時代のはじめごろにできた、作者のわからない物語。|${T_TK} is an early Heian tale by an unknown author.|${T_TK}是平安時代初期、作者不詳的物語。`),
  Q("『平家物語』を語り伝えたのは？|Who told and passed on 「平家物語」?|將《平家物語》說唱流傳下來的是？","琵琶法師|biwa hoshi (blind monks playing the biwa lute)|琵琶法師",
    [["清少納言|Sei Shonagon|清少納言",`清少納言は${T_MK}の作者。|Sei Shonagon wrote ${T_MK}.|清少納言是${T_MK}的作者。`],["紀貫之|Ki no Tsurayuki|紀貫之",`紀貫之は${T_TS}の作者。|Ki no Tsurayuki wrote ${T_TS}.|紀貫之是${T_TS}的作者。`],["松尾芭蕉|Matsuo Basho|松尾芭蕉","松尾芭蕉は江戸時代の俳人。|Matsuo Basho was an Edo-period haiku poet.|松尾芭蕉是江戶時代的俳句詩人。"]],
    "琵琶法師が琵琶をひきながら語り、広まった。|Biwa hoshi recited it while playing the biwa, and it spread.|琵琶法師一邊彈琵琶一邊說唱，因而流傳。"),
  Q("「諸行無常」の意味は？|What does 「諸行無常」 mean?|「諸行無常」是什麼意思？","すべてのものは移り変わり、いつまでも同じものはない|everything changes; nothing stays the same forever|萬物都在變化，沒有永恆不變的東西",
    [["すべてのものは、いつまでも変わらない|everything stays the same forever|萬物永遠不變","反対の意味。|That is the opposite.|意思正好相反。"],["よい行いをすれば、よい報いがある|good deeds bring good rewards|做好事會有好報","それは「因果応報」に近い考え。|That is closer to 「因果応報」 (karma).|那比較接近「因果報應」。"],["強い者が必ず勝つ|the strong always win|強者必勝","『平家物語』は、勢いのある者もいつかはほろびると語る。|「平家物語」 says even the powerful fall in the end.|《平家物語》說的是強盛者終將衰亡。"]],
    "『平家物語』の書き出しにある仏教のことば。|A Buddhist phrase from the opening of 「平家物語」.|出自《平家物語》開頭的佛教用語。"),
  Q("「竹取の翁」の「翁」の意味は？|What does 「翁」 in 「竹取の翁」 mean?|「竹取の翁」的「翁」是什麼意思？","おじいさん|old man|老爺爺",
    [["おばあさん|old woman|老奶奶","おばあさんは「媼（おうな）」。|An old woman is 「媼（おうな）」.|老奶奶是「媼（おうな）」。"],["若者|young man|年輕人","「翁」は年をとった男の人。|「翁」 is an elderly man.|「翁」是年老的男人。"],["子ども|child|小孩","「翁」は年をとった男の人。|「翁」 is an elderly man.|「翁」是年老的男人。"]],
    "竹を取って、いろいろな物を作っていたおじいさん。|An old man who cut bamboo and made things from it.|砍竹子做各種東西的老爺爺。"),
  Q("「竹取の翁といふものありけり」の意味は？|What does 「竹取の翁といふものありけり」 mean?|「竹取の翁といふものありけり」是什麼意思？","竹取の翁という者がいた|there once was a man called the bamboo cutter|從前有個叫竹取翁的人",
    [["竹取の翁という者はいなかった|there was no man called the bamboo cutter|沒有叫竹取翁的人","「ありけり」は「いた」。打ち消しではない。|「ありけり」 means \"there was\"; it is not negative.|「ありけり」是「有過」的意思，不是否定。"],["竹取の翁になりたかった|someone wanted to be the bamboo cutter|想成為竹取翁","「ありけり」は「いた」。|「ありけり」 means \"there was\".|「ありけり」是「有過」的意思。"],["竹取の翁と言った|someone said \"bamboo cutter\"|說了竹取翁","「いふ」は「という」の意味で使われている。|Here 「いふ」 means \"called\".|這裡的「いふ」是「叫做」的意思。"]],
    "「けり」は「〜た（そうだ）」と、昔のことを伝える。|「けり」 tells of the past: \"there was (they say)\".|「けり」表示傳述過去的事：「（據說）曾經…」。"),
  Q("「もと光る竹なむ一筋ありける」の「もと光る」の意味は？|In 「もと光る竹なむ一筋ありける」, what does 「もと光る」 mean?|「もと光る竹なむ一筋ありける」中的「もと光る」是什麼意思？","根もとが光る|glowing at the base|根部發光",
    [["もともと光っている|always glowing|本來就在發光","「もと」は「根もと」のこと。|「もと」 here means \"the base\".|「もと」是「根部」的意思。"],["元気に光る|glowing brightly|有精神地發光","「もと」は「根もと」のこと。|「もと」 here means \"the base\".|「もと」是「根部」的意思。"],["もう一度光る|glowing again|再發光一次","「もと」は「根もと」のこと。|「もと」 here means \"the base\".|「もと」是「根部」的意思。"]],
    "根もとが光る竹が一本あった、という場面。|There was one bamboo stalk glowing at its base.|有一根竹子的根部在發光。"),
  Q("竹の中にいた女の子の大きさは？|How big was the girl found inside the bamboo?|在竹子裡發現的女孩有多大？","三寸（約9cm）ほど|about three sun (about 9 cm)|約三寸（約9公分）",
    [["三尺（約90cm）ほど|about three shaku (about 90 cm)|約三尺（約90公分）","本文は「三寸ばかりなる人」。尺ではない。|The text says 「三寸ばかりなる人」, not shaku.|原文是「三寸ばかりなる人」，不是尺。"],["一寸（約3cm）ほど|about one sun (about 3 cm)|約一寸（約3公分）","本文は「三寸ばかりなる人」。|The text says 「三寸ばかりなる人」.|原文是「三寸ばかりなる人」。"],["翁より大きい|bigger than the old man|比老爺爺還大","本文は「三寸ばかりなる人」。とても小さい。|The text says 「三寸ばかりなる人」: very small.|原文是「三寸ばかりなる人」，非常小。"]],
    "「三寸ばかりなる人、いとうつくしうてゐたり」。一寸は約3cm。|「三寸ばかりなる人、いとうつくしうてゐたり」. One sun is about 3 cm.|「三寸ばかりなる人、いとうつくしうてゐたり」。一寸約3公分。"),
  Q("かぐや姫が最後に帰っていったのは？|Where did Kaguya-hime finally return to?|輝夜姬最後回到了哪裡？","月の都|the capital on the moon|月亮上的都城",
    [["竜宮城|the Dragon Palace|龍宮","竜宮城は「浦島太郎」に出てくる。|The Dragon Palace is from 「浦島太郎」.|龍宮出自《浦島太郎》。"],["鬼ヶ島|Onigashima (ogre island)|鬼島","鬼ヶ島は「桃太郎」に出てくる。|Onigashima is from 「桃太郎」.|鬼島出自《桃太郎》。"],["海の向こうの国|a land across the sea|大海另一邊的國家","かぐや姫は月の世界の人だった。|Kaguya-hime came from the moon.|輝夜姬是月亮世界的人。"]],
    "かぐや姫は月の世界の人で、最後は月からの迎えとともに帰っていく。|She was from the moon and left with those who came to take her back.|輝夜姬是月亮世界的人，最後隨著來接她的人回到月亮。"),
];
const c1=[...kanaQ,...ruleQ], c2=kogo, c3=[...sakuOpen,...sakuAuth,...sakuQ];
/* ========== 中2・中3（学習指導要領 平成29年告示 国語）。日本語だけ（ほかの言語では単元を出さない）。教科書の文章は使わない。
   D：1行「A｜B｜ひとこと」の表　　M：1行「問題｜答え｜誤答1｜理由1｜誤答2｜理由2｜誤答3｜理由3｜解き方」　　CL：文の中のことばを、決まった種類に分ける ========== */
const U23=(()=>{
const LNS=s=>s.trim().split("\n").map(l=>l.trim().split("｜"));
const D=(s,ab="「{a}」の意味は？",ba="次の意味のことばは？<br>{b}",why="「{a}」：{b}。")=>TB(LNS(s),ab,ba,why);
const M=s=>LNS(s).map(r=>Q(r[0],r[1],[[r[2],r[3]],[r[4],r[5]],[r[6],r[7]]],r[8]));
// CL(問い, {種類:見分け方}, "文｜種類｜ひとこと")：文の中の【 】が問われていることば
const CL=(q,kinds,s)=>LNS(s).map(r=>()=>{ const t=r[0].replace(/【(.*?)】/g,'<u>$1</u>'),qq=`${q}<br>${t}`; return {q:qq,ans:r[1],wrongs:shuf(Object.keys(kinds).filter(k=>k!==r[1])).slice(0,3).map(v=>({v,why:`${v}は、${kinds[v]}`})),exp:`${r[1]}は、${kinds[r[1]]}${r[2]?" "+r[2]:""}`,tf:v=>`${qq}<br>→ ${v}`,kind:"word"}; });
const YM=["「{a}」の読みは？",null,"「{a}」は「{b}」と読む。"];
// 書き分け：「文（＿＿）｜答え｜誤答1｜意味1｜誤答2｜意味2｜答えの意味」
const KW=s=>LNS(s).map(r=>()=>({q:"＿＿に入る漢字は？<br>"+r[0],ans:r[1],wrongs:[[r[2],r[3]],[r[4],r[5]]].map(([v,w])=>({v,why:`「${v}」は、${w}`})),exp:`「${r[1]}」は、${r[6]}`,tf:v=>`＿＿に入る漢字は<br>${r[0]}<br>→ ${v}`,kind:"word"}));

/* ----- 中2 ----- */
const a1=D(`慰める｜なぐさめる
促す｜うながす
妨げる｜さまたげる
漂う｜ただよう
伴う｜ともなう
滞る｜とどこおる
著しい｜いちじるしい
鮮やか｜あざやか
緩やか｜ゆるやか
潔い｜いさぎよい
赴く｜おもむく
陥る｜おちいる
頻繁｜ひんぱん
貢献｜こうけん
克服｜こくふく
遂行｜すいこう
遮断｜しゃだん
措置｜そち
抑揚｜よくよう
克明｜こくめい
凝縮｜ぎょうしゅく
哀愁｜あいしゅう
繁盛｜はんじょう
風情｜ふぜい`,...YM);
const a2=KW(`問題の解決を＿＿。｜図る｜計る｜時間や数をかぞえること。｜測る｜長さや深さを調べること。｜計画し、実現しようとすること。
会社の発展に＿＿。｜努める｜勤める｜会社などで働くこと。｜務める｜役目を受けもつこと。｜努力すること。
司会を＿＿。｜務める｜努める｜努力すること。｜勤める｜会社などで働くこと。｜役目を受けもつこと。
税金を＿＿。｜納める｜治める｜国や地域を支配すること。｜修める｜学問などを身につけること。｜お金や品物をわたすこと。
学問を＿＿。｜修める｜収める｜中に入れること、手に入れること。｜治める｜国や地域を支配すること。｜学んで身につけること。
危険を＿＿。｜冒す｜犯す｜罪になることをすること。｜侵す｜ほかの領土や権利に入りこむこと。｜無理をして行うこと。
絵画を＿＿する。｜鑑賞｜観賞｜草花や景色を見て楽しむこと。｜干渉｜ほかの人のことに口を出すこと。｜芸術作品を味わうこと。
利益を＿＿する。｜追求｜追究｜学問などで明らかにしようとすること。｜追及｜責任や罪を問いつめること。｜手に入れようと追い求めること。
真理を＿＿する。｜追究｜追求｜利益や理想を追い求めること。｜追及｜責任や罪を問いつめること。｜深く調べて明らかにしようとすること。
責任を＿＿する。｜追及｜追求｜利益や理想を追い求めること。｜追究｜深く調べて明らかにしようとすること。｜問いつめること。
身元を＿＿する。｜保証｜保障｜権利や安全を守ること。｜補償｜損害をつぐなうこと。｜まちがいないと請け合うこと。
国の安全を＿＿する。｜保障｜保証｜まちがいないと請け合うこと。｜補償｜損害をつぐなうこと。｜責任をもって守ること。
左右＿＿の図形。｜対称｜対象｜目標や相手となるもの。｜対照｜比べること、ちがいがはっきりしていること。｜つり合っていること。
中学生を＿＿とした本。｜対象｜対称｜つり合っていること。｜対照｜比べること、ちがいがはっきりしていること。｜目標や相手となるもの。`);
const a3=[...D(`準備｜用意
欠点｜短所
永久｜永遠
賛成｜同意
突然｜不意
手段｜方法
関心｜興味
原料｜材料
冷静｜沈着
進歩｜発展`,"「{a}」の類義語（似た意味の語）は？",null,"「{a}」と「{b}」は類義語。"),
...D(`抽象｜具体
原因｜結果
需要｜供給
義務｜権利
主観｜客観
絶対｜相対
理想｜現実
拡大｜縮小
生産｜消費
能動｜受動
延長｜短縮
革新｜保守
単純｜複雑
積極｜消極
容易｜困難`,"「{a}」の対義語（反対の意味の語）は？","「{b}」の対義語は？","「{a}」と「{b}」は対義語。")];
const a4=[...D(`温故知新｜昔のことを学び、新しい知識や考えを得ること
臨機応変｜その場の変化に応じて、適切に行動すること
試行錯誤｜失敗をくり返しながら、解決に近づくこと
起死回生｜だめになりかけた状態を立て直すこと
付和雷同｜自分の考えがなく、ほかの人に同調すること
大器晩成｜大人物は、時間をかけて大成すること
本末転倒｜大事なこととそうでないことを取りちがえること
我田引水｜自分に都合のよいように言ったりしたりすること
言語道断｜言葉で言えないほどひどいこと
針小棒大｜小さなことを大げさに言うこと
一朝一夕｜わずかな期間
千差万別｜いろいろなちがいがあること`),
...D(`白羽の矢が立つ｜多くの中から特に選ばれる
お茶をにごす｜いいかげんなことを言って、その場をごまかす
肩を持つ｜一方の味方をする
気が置けない｜遠慮がいらず、親しくできる｜「油断できない」ではない。
腰を折る｜話などを途中でさえぎる
手に余る｜自分の力ではどうにもできない
舌を巻く｜とても感心しておどろく
眉をひそめる｜心配や不快な気持ちで顔をしかめる`)];
const KS={"五段活用":"「ない」をつけると、直前がア段の音になる（書く→書かない）。","上一段活用":"「ない」をつけると、直前がイ段の音になる（起きる→起きない）。","下一段活用":"「ない」をつけると、直前がエ段の音になる（食べる→食べない）。","カ行変格活用":"「来る」だけ。","サ行変格活用":"「する」と「〜する」だけ。"};
const a5=CL("下線の動詞の活用の種類は？",KS,`手紙を【書く】。｜五段活用
朝早く【起きる】。｜上一段活用
ごはんを【食べる】。｜下一段活用
友達が【来る】。｜カ行変格活用
部屋を【掃除する】。｜サ行変格活用
公園で【遊ぶ】。｜五段活用｜遊ばない。
映画を【見る】。｜上一段活用｜見ない。
戸を【開ける】。｜下一段活用｜開けない。
家に【帰る】。｜五段活用｜帰らない。「る」で終わるが五段。
服を【着る】。｜上一段活用｜着ない。
紙を【切る】。｜五段活用｜切らない。
毎日【勉強する】。｜サ行変格活用
早く【寝る】。｜下一段活用｜寝ない。
駅まで【走る】。｜五段活用｜走らない。
木の葉が【落ちる】。｜上一段活用｜落ちない。
先生に【答える】。｜下一段活用｜答えない。`);
const KK={"未然形":"「ない」「う・よう」などに続く形。","連用形":"「ます」「た・て」や用言などに続く形。","終止形":"言い切る形。「と」「から」などにも続く。","連体形":"「とき」「こと」「の」などに続く形。","仮定形":"「ば」に続く形。","命令形":"命令して言い切る形。"};
const a6=CL("下線の語の活用形は？",KK,`まだ本を【読ま】ない。｜未然形
毎日本を【読み】ます。｜連用形
毎日本を【読む】。｜終止形
本を【読む】とき、眼鏡をかける。｜連体形
本を【読め】ば分かる。｜仮定形
早く【読め】。｜命令形
もう朝ごはんを【食べ】た。｜連用形
一緒に【行こ】う。｜未然形｜「う」に続く。
早く【起きろ】。｜命令形
雨が【降れ】ば中止だ。｜仮定形
雨が【降る】ので、かさを持つ。｜連体形｜「ので」は連体形に続く。
雨が【降る】から、かさを持つ。｜終止形｜「から」は終止形に続く。
友達が【来】ない。｜未然形｜「こない」と読む。
犬が【走っ】て来た。｜連用形｜促音便。
今日は【寒かっ】た。｜連用形｜形容詞の連用形。
もっと【安けれ】ば買う。｜仮定形｜形容詞の仮定形。
【静かな】部屋で休む。｜連体形｜形容動詞が体言に続く形。
部屋が【静かに】なる。｜連用形｜形容動詞が用言に続く形。`);
const a7=[...CL("下線の動詞は、どちら？",{"自動詞":"動作の対象（〜を）がいらない動詞。","他動詞":"「〜を」の形で、動作の対象をともなう動詞。","可能動詞":"「〜できる」の意味をもつ下一段の動詞。"},`窓が【開く】。｜自動詞
窓を【開ける】。｜他動詞
火が【消える】。｜自動詞
火を【消す】。｜他動詞
人が【集まる】。｜自動詞
人を【集める】。｜他動詞
英語の本が【読める】。｜可能動詞
速く【走れる】。｜可能動詞`),
...CL("下線の語の品詞は？",{"動詞":"動作や存在を表し、言い切りがウ段の音。","形容詞":"性質や状態を表し、言い切りが「い」。","形容動詞":"性質や状態を表し、言い切りが「だ・です」。","連体詞":"体言だけを修飾し、活用しない。","副詞":"おもに用言を修飾し、活用しない。"},`とても【おいしい】。｜形容詞
海が【きれいだ】。｜形容動詞
【大きな】木がある。｜連体詞｜「大きい」は形容詞、「大きな」は連体詞。
【ゆっくり】歩く。｜副詞
机の上に本が【ある】。｜動詞
【ある】日のこと。｜連体詞｜「ある」が「日」だけを修飾している。
夜の町は【静かだ】。｜形容動詞
空が【青い】。｜形容詞
【もっと】食べたい。｜副詞
【この】本を読む。｜連体詞`)];
const KG={"尊敬語":"相手や話題の人の動作を高める言い方。","謙譲語":"自分や身内の動作をへりくだって言い、相手を高める言い方。","丁寧語":"「です・ます・ございます」で、聞き手に丁寧に言う言い方。"};
const a8=[...CL("下線の敬語の種類は？",KG,`先生が【いらっしゃる】。｜尊敬語
私が【うかがいます】。｜謙譲語
こちらが駅【です】。｜丁寧語
お客様が【召し上がる】。｜尊敬語
先生に本を【いただく】。｜謙譲語
先生が本を【くださる】。｜尊敬語
私が荷物を【お持ちする】。｜謙譲語｜「お〜する」は謙譲語。
先生が【お話しになる】。｜尊敬語｜「お〜になる」は尊敬語。
作品を【拝見する】。｜謙譲語
トイレは右に【ございます】。｜丁寧語`).map(f=>()=>{ const g=f(); g.wrongs.push({v:"敬語ではない",why:"相手への敬意や丁寧さを表しています。"}); return g; }),
...D(`言う｜おっしゃる
食べる｜召し上がる
見る｜ご覧になる
する｜なさる
行く・来る・いる｜いらっしゃる
くれる｜くださる`,"「{a}」の尊敬語は？","尊敬語「{b}」のもとの語は？","「{a}」の尊敬語は「{b}」。"),
...D(`言う｜申す
食べる・もらう｜いただく
見る｜拝見する
する｜いたす
行く・聞く｜うかがう
いる｜おる`,"「{a}」の謙譲語は？","謙譲語「{b}」のもとの語は？","「{a}」の謙譲語は「{b}」。"),
...M(`正しい敬語は？｜先生が教室にいらっしゃる｜先生が教室に参る｜「参る」は謙譲語なので、先生の動作には使えません。｜先生が教室におる｜「おる」は謙譲語（丁重語）です。｜先生が教室にうかがう｜「うかがう」は謙譲語です。｜目上の人の動作には尊敬語を使う。
正しい敬語は？｜母がそう申しておりました｜お母さんがそうおっしゃっていました｜身内の動作に尊敬語は使いません。｜母がそうおっしゃいました｜「おっしゃる」は尊敬語です。｜お母様がそう言われました｜身内を高める言い方はしません。｜よその人に身内のことを話すときは、謙譲語を使う。
「どうぞ、料理を＿＿ください」に入るのは？｜召し上がって｜いただいて｜「いただく」は謙譲語なので、相手の動作には使えません。｜食べられて｜「どうぞ〜ください」には「召し上がって」が合います。｜頂戴して｜「頂戴する」は謙譲語です。｜相手の動作なので尊敬語。`)];
const a9=[...D(`枕草子｜清少納言
徒然草｜兼好法師
平家物語｜作者未詳（琵琶法師が語り伝えた）
源氏物語｜紫式部
方丈記｜鴨長明
おくのほそ道｜松尾芭蕉`,"『{a}』の作者は？","作者が{b}の作品は？","『{a}』の作者：{b}。"),
...D(`枕草子｜春はあけぼの。
平家物語｜祇園精舎の鐘の声、諸行無常の響きあり。
徒然草｜つれづれなるままに、日暮らし、硯に向かひて、
方丈記｜ゆく河の流れは絶えずして、しかも、もとの水にあらず。
おくのほそ道｜月日は百代の過客にして、行きかふ年もまた旅人なり。`,"『{a}』の書き出しは？","次の書き出しの作品は？<br>{b}","『{a}』の書き出し：{b}"),
...D(`いみじ｜程度がはなはだしい、すばらしい
をかし｜趣がある
あはれなり｜しみじみと心を動かされる
うつくし｜かわいらしい
つれづれなり｜することがなく退屈だ
やうやう｜だんだん
つとめて｜早朝
ゆかし｜見たい、聞きたい、知りたい
あやし｜不思議だ、身分が低い
おはす｜いらっしゃる`),
...M(`『平家物語』の「諸行無常」の意味は？｜すべてのものは移り変わり、同じ状態は続かない｜すべてのものは永遠に変わらない｜意味が逆です。「無常」は変わらないものはないこと。｜努力すれば必ず成功する｜努力についての言葉ではありません。｜強い者はずっと栄える｜「盛者必衰」（栄える者も必ずおとろえる）とも語られます。｜軍記物語の中心にある、仏教の考え方。
「扇も射よげには見えたり」のように、「ぞ・なむ・や・か・こそ」で文末が変わるきまりは？｜係り結び｜掛詞｜掛詞は、1つの語に2つの意味をもたせる技法です。｜枕詞｜枕詞は、決まった語の前に置く言葉です。｜返り点｜返り点は、漢文を読む順を示す記号です。｜「ぞ・なむ・や・か」は連体形、「こそ」は已然形で結ぶ。`)];
const a10=[...D(`起句｜うたい起こす
承句｜前の内容を受けて展開する
転句｜場面や内容を大きく変える
結句｜全体をまとめて結ぶ`,"絶句の「{a}」の役割は？","絶句で、次の役割の句は？<br>{b}"),
...D(`五言絶句｜五字の句が四句
七言絶句｜七字の句が四句
五言律詩｜五字の句が八句
七言律詩｜七字の句が八句`,"「{a}」の形式は？","次の形式の漢詩は？<br>{b}"),
...M(`漢詩で、対応する2つの句を同じ組み立てで並べる技法は？｜対句｜倒置｜倒置は、言葉の順を入れかえる技法です。｜体言止め｜体言止めは、名詞で終える技法です。｜比喩｜比喩は、たとえる技法です。｜律詩では、第三・四句と第五・六句を対句にするのがきまり。
漢詩で、句の終わりを同じひびきの字でそろえることは？｜押韻｜対句｜対句は、組み立ての似た句を並べることです。｜訓読｜訓読は、漢文を日本語として読むことです。｜送り仮名｜送り仮名は、読みを助ける片仮名です。｜五言詩は偶数句末、七言詩は第一句末と偶数句末が原則。
「春眠暁を覚えず」で始まる漢詩「春暁」の作者は？｜孟浩然｜杜甫｜杜甫の作品には「春望」があります。｜李白｜李白の作品には「静夜思」などがあります。｜孔子｜孔子は思想家で、言行は『論語』にまとめられました。｜唐の時代の詩人。
「国破れて山河在り」で始まる漢詩「春望」の作者は？｜杜甫｜李白｜李白は「詩仙」とよばれた、同じ唐の詩人です。｜孟浩然｜孟浩然の作品には「春暁」があります。｜白居易｜白居易の作品には「長恨歌」があります。｜五言律詩。`)];

/* ----- 中3 ----- */
const b1=D(`携わる｜たずさわる
培う｜つちかう
覆す｜くつがえす
紛れる｜まぎれる
免れる｜まぬかれる｜「まぬがれる」とも読む。
顧みる｜かえりみる
諭す｜さとす
施す｜ほどこす
滑らか｜なめらか
厳か｜おごそか
健やか｜すこやか
費やす｜ついやす
緻密｜ちみつ
普遍｜ふへん
示唆｜しさ
矛盾｜むじゅん
把握｜はあく
潜在｜せんざい
均衡｜きんこう
享受｜きょうじゅ
臨む｜のぞむ
唯一｜ゆいいつ
体裁｜ていさい
建立｜こんりゅう`,...YM);
const JG={"似た意味の漢字を重ねる":"増加（増える・加わる）、豊富など。","反対の意味の漢字を重ねる":"売買（売る・買う）、強弱など。","上の字が下の字を修飾する":"青空（青い空）、再会（再び会う）など。","下の字が上の字の目的や対象になる":"読書（書を読む）、登山（山に登る）など。","主語と述語の関係":"地震（地が震える）、国立（国が立てる）など。"};
const b2=CL("下線の熟語の構成は？",JG,`【温暖】｜似た意味の漢字を重ねる
【永久】｜似た意味の漢字を重ねる
【岩石】｜似た意味の漢字を重ねる
【往復】｜反対の意味の漢字を重ねる｜往く・復（かえ）る。
【明暗】｜反対の意味の漢字を重ねる
【勝敗】｜反対の意味の漢字を重ねる
【曲線】｜上の字が下の字を修飾する｜曲がった線。
【国歌】｜上の字が下の字を修飾する｜国の歌。
【激増】｜上の字が下の字を修飾する｜激しく増える。
【着席】｜下の字が上の字の目的や対象になる｜席に着く。
【握手】｜下の字が上の字の目的や対象になる｜手を握る。
【消火】｜下の字が上の字の目的や対象になる｜火を消す。
【日没】｜主語と述語の関係｜日が没する。
【頭痛】｜主語と述語の関係｜頭が痛い。
【県営】｜主語と述語の関係｜県が営む。`);
const JS={"格助詞":"おもに体言につき、下の語との関係を示す（が・の・を・に・へ・と・より・から・で・や）。","接続助詞":"おもに活用する語につき、前後をつなぐ（ば・ので・のに・から・けれど・ながら など）。","副助詞":"いろいろな語につき、意味をそえる（は・も・さえ・まで・ばかり・だけ など）。","終助詞":"おもに文の終わりにつき、気持ちを表す（か・ね・よ・な など）。"};
const b3=[...CL("下線の助詞の種類は？",JS,`弟【が】走る。｜格助詞
駅【まで】行く。｜副助詞
雨が降った【ので】、中止だ。｜接続助詞
早く行こう【よ】。｜終助詞
友達【と】遊ぶ。｜格助詞
疲れた【けれど】、がんばる。｜接続助詞
子ども【さえ】知っている。｜副助詞
これは何です【か】。｜終助詞
暑い【から】窓を開ける。｜接続助詞｜理由を表し、活用する語についている。
学校【から】帰る。｜格助詞｜体言につき、起点を表す。
音楽を聞き【ながら】歩く。｜接続助詞
十分【だけ】待つ。｜副助詞`),
...CL("下線の「の」のはたらきは？",{"主語を示す":"「が」に言いかえられる。","連体修飾語をつくる":"体言と体言をつなぎ、「〜の〇〇」となる。","体言の代わりをする":"「もの」「こと」に言いかえられる。","質問や断定の気持ちを表す":"文の終わりにつく終助詞。"},`母【の】作ったケーキ。｜主語を示す｜母が作った。
母【の】かばん。｜連体修飾語をつくる
走る【の】が好きだ。｜体言の代わりをする｜走ることが好きだ。
どこへ行く【の】。｜質問や断定の気持ちを表す
桜【の】咲くころ。｜主語を示す｜桜が咲く。
赤い【の】をください。｜体言の代わりをする｜赤いものをください。`)];
const RR={"受け身":"「〜に…される」という意味。","可能":"「〜することができる」という意味。","自発":"「自然に〜される」という意味。","尊敬":"「お〜になる」と言いかえられる。"};
const b4=[...CL("下線の「れる・られる」の意味は？",RR,`先生にほめ【られる】。｜受け身
犬に追いかけ【られる】。｜受け身
このきのこは食べ【られる】。｜可能
朝五時に起き【られる】。｜可能
昔のことが思い出さ【れる】。｜自発
故郷の母が案じ【られる】。｜自発
先生が教室に来【られる】。｜尊敬
お客様が話さ【れる】。｜尊敬`),
...CL("下線の「ない」の種類は？",{"助動詞":"動詞につき、「ぬ」に言いかえられる。","形容詞":"「存在しない」の意味で、1語で文節をつくれる。","補助形容詞":"直前に「は」を入れられる（高くはない）。","形容詞の一部":"「少ない」「危ない」のように、切りはなせない。"},`本を読ま【ない】。｜助動詞｜読まぬ。
時間が【ない】。｜形容詞
この山は高く【ない】。｜補助形容詞｜高くはない。
客が少【ない】。｜形容詞の一部
まだ分から【ない】。｜助動詞｜分からぬ。
道が危【ない】。｜形容詞の一部
部屋はきれいで【ない】。｜補助形容詞｜きれいではない。
お金が【ない】。｜形容詞`),
...D(`た（だ）｜過去・完了・存続・確認
う・よう｜推量・意志・勧誘
まい｜打ち消しの推量・打ち消しの意志
たい・たがる｜希望
せる・させる｜使役
ようだ｜推定・比喩（たとえ）・例示
だ・です｜断定
ます｜丁寧`,"助動詞「{a}」の意味は？","次の意味をもつ助動詞は？<br>{b}"),
...CL("下線の「そうだ」「ようだ」の意味は？",{"様態":"「そのように見える」という意味。「降りそうだ」のように、動詞の連用形などにつく。","伝聞":"「人から聞いた」という意味。「降るそうだ」のように、終止形につく。","比喩":"「まるで〜のようだ」とたとえる意味。","推定":"「どうやら〜らしい」という意味。"},`今にも雨が降り【そうだ】。｜様態
明日は雨が降る【そうだ】。｜伝聞
まるで夢の【ようだ】。｜比喩
どうやら留守の【ようだ】。｜推定`)];
const b5=[...D(`万葉集｜現存する日本最古の歌集。力強く素朴な歌風
古今和歌集｜最初の勅撰和歌集。優美で繊細な歌風
新古今和歌集｜鎌倉時代の勅撰和歌集。余情を重んじた歌風`,"『{a}』の特徴は？","次の特徴の歌集は？<br>{b}","『{a}』：{b}。").map(f=>()=>{ const g=f(); g.wrongs.push(g.ans.endsWith("集")?{v:"おくのほそ道",why:"『おくのほそ道』は、松尾芭蕉の俳諧紀行文です。"}:{v:"江戸時代の俳諧を集めたもの",why:"3つとも、俳諧ではなく和歌の歌集です。"}); return g; }),
...D(`枕詞｜決まった語の前に置く、ふつう五音の言葉
掛詞｜1つの言葉に2つの意味をもたせる
序詞｜ある語を導くために前に置く、音数に決まりのない言葉
体言止め｜句や歌の終わりを名詞で結ぶ
縁語｜ある言葉と関係の深い言葉を使う`,"和歌の技法「{a}」とは？","次の説明の、和歌の技法は？<br>{b}"),
...D(`ひさかたの｜光・天・空
あしひきの｜山
たらちねの｜母
ちはやぶる｜神
しろたへの｜衣・袖
ぬばたまの｜黒・夜`,"枕詞「{a}」がかかる語は？","「{b}」にかかる枕詞は？","「{a}」は「{b}」などにかかる。"),
...M(`短歌の音数は？｜五・七・五・七・七｜五・七・五｜それは俳句です。｜七・七・七・五｜都々逸などの形です。｜五・七・七｜片歌の形です。｜三十一音なので「みそひともじ」ともいう。
短歌や俳句で、意味の切れめを何という？｜句切れ｜季語｜季語は、季節を表す言葉です。｜字余り｜字余りは、音数が決まりより多いことです。｜切れ字｜切れ字は「や・かな・けり」など、感動の中心を表す言葉です。｜「。」をつけられるところで切れる。`)];
const b6=[...D(`菜の花・桜・蛙｜春
五月雨・向日葵・蟬｜夏
名月・天の川・紅葉｜秋
雪・枯野・大根｜冬`,"俳句の季語「{a}」の季節は？","{b}の季語の組み合わせは？","{a}は{b}の季語。"),
...D(`松尾芭蕉｜古池や蛙飛びこむ水の音
与謝蕪村｜菜の花や月は東に日は西に
小林一茶｜雀の子そこのけそこのけお馬が通る
正岡子規｜柿くへば鐘が鳴るなり法隆寺`,"{a}の俳句は？","次の俳句の作者は？<br>{b}"),
...M(`「夏草や兵どもが夢の跡」がよまれた場所は？｜平泉｜立石寺｜立石寺では「閑さや岩にしみ入る蟬の声」をよみました。｜松島｜この句は、奥州藤原氏の栄えた平泉でよまれました。｜江戸｜旅の出発地です。｜『おくのほそ道』。藤原氏三代の栄えとはかなさを思う。
「天の川」の季節は？｜秋｜夏｜七夕のころですが、旧暦では秋なので秋の季語です。｜春｜春の季語ではありません。｜冬｜冬の季語ではありません。｜旧暦では7〜9月が秋。
「閑さや岩にしみ入る蟬の声」の切れ字は？｜や｜に｜「に」は助詞で、切れ字ではありません。｜の｜「の」は助詞で、切れ字ではありません。｜声｜「声」は体言止めです。｜切れ字：や・かな・けり など。
『おくのほそ道』の「月日は百代の過客にして」の「過客」の意味は？｜旅人｜商人｜月日を、永遠に旅を続ける人にたとえています。｜友人｜月日を、永遠に旅を続ける人にたとえています。｜先祖｜月日を、永遠に旅を続ける人にたとえています。｜人生を旅ととらえている。`)];
// 縦書きの漢文。返り点は字の左下に小さく書く
const KT=a=>`<br><svg class="fig" viewBox="0 0 90 ${a.length*36+8}" width="90" height="${a.length*36+8}" xmlns="http://www.w3.org/2000/svg">${a.map(([c,m],i)=>`<text x="48" y="${i*36+28}" text-anchor="middle" class="lb" style="font-size:24px">${c}</text>${m?`<text x="29" y="${i*36+37}" text-anchor="middle" class="xs" style="font-size:13px">${m}</text>`:""}`).join("")}</svg>`;
const b7=[...D(`レ点｜すぐ下の1字を先に読み、上の字に返る
一・二点｜2字以上をへだてて、下から上に返る
上・下点｜一・二点をはさんで、さらに上に返る
送り仮名｜漢字の右下に片仮名で書く、助詞や活用語尾
書き下し文｜漢文を、漢字仮名交じりの日本語の文に直したもの
置き字｜訓読のときに読まない字｜「而」「於」など。`),
...[[["読","レ"],["書",""],"書を読む",["読むは書なり","書は読まれず","読みて書く"],"レ点なので「書」→「読」の順。"],[["登","レ"],["山",""],"山に登る",["登るは山なり","山は登らず","登りて山あり"],"レ点なので「山」→「登」の順。"]].map(([x,y,a,ws,e])=>()=>({q:"次の漢文の書き下し文は？<br>"+KT([x,y]),ans:a,wrongs:ws.map(v=>({v,why:"レ点は、すぐ下の字を先に読んで上に返る印です。書かれていない「〜なり」「〜ず」「〜て」の意味は加えません。"})),exp:e,tf:v=>"次の漢文を書き下すと<br>"+KT([x,y])+"<br>→ "+v,kind:"word"})),
...[[[["A","二"],["B",""],["C","一"]],"B → C → A"],[[["A","レ"],["B","レ"],["C",""]],"C → B → A"],[[["A",""],["B","レ"],["C",""]],"A → C → B"],[[["A","二"],["B",""],["C",""],["D","一"]],"B → C → D → A"]].map(([a,ans])=>()=>{ const ls=a.map(x=>x[0]),seen=new Set([ans]),ws=[]; for(const o of shuf([ls.slice(),ls.slice().reverse(),[ls[0],...ls.slice(1).reverse()],[...ls.slice(1).reverse(),ls[0]],[ls[1],ls[0],...ls.slice(2)],[ls[ls.length-1],...ls.slice(0,-1)]])){ const v=o.join(" → "); if(!seen.has(v)&&ws.length<3){ seen.add(v); ws.push({v,why:"上から順に読み、返り点のついた字はあとまわしにします。レ点は下の1字から、一・二点は一のあとに二へ返ります。"}); } }
  return {q:"返り点にしたがって読むと、どの順？<br>"+KT(a),ans,wrongs:ws,exp:`読む順は ${ans}。`,tf:v=>"返り点にしたがって読む順は<br>"+KT(a)+"<br>→ "+v,kind:"word"}; }),
...D(`学びて時に之を習ふ、亦説ばしからずや｜学んだことを折にふれて復習するのは、うれしいことだ
故きを温めて新しきを知れば、以て師たるべし｜昔のことを学んで新しい考えを得れば、人の師となれる
学びて思はざれば則ち罔し｜学ぶだけで自分で考えないと、理解がはっきりしない
己の欲せざる所は人に施すこと勿かれ｜自分がしてほしくないことは、人にもしてはならない
過ちて改めざる、是を過ちと謂ふ｜まちがえても直さないことが、本当のまちがいだ`,"『論語』の「{a}」の意味は？","次の意味の『論語』の言葉は？<br>{b}"),
...M(`『論語』は、だれの言行をまとめたもの？｜孔子｜孟子｜孟子は孔子の教えを受けついだ人です。｜老子｜老子は道家の思想家です。｜李白｜李白は唐の詩人です。｜弟子たちがまとめた。儒教の大切な書物。
「百聞は一見に如かず」の意味は？｜何度も聞くより、一度見るほうがよく分かる｜一度聞けば、見なくても分かる｜意味が逆です。｜百回見ても分からない｜「一見」は1回見ることです。｜人の話はよく聞くべきだ｜聞くことより、見ることをすすめています。｜「如かず」は「及ばない」の意味。`)];
const b8=[...D(`夏目漱石｜『坊っちゃん』『吾輩は猫である』
森鷗外｜『舞姫』『高瀬舟』
芥川龍之介｜『羅生門』『鼻』
太宰治｜『走れメロス』『人間失格』
樋口一葉｜『たけくらべ』
島崎藤村｜『破戒』、詩集『若菜集』
宮沢賢治｜『銀河鉄道の夜』『注文の多い料理店』
川端康成｜『伊豆の踊子』『雪国』
志賀直哉｜『暗夜行路』『城の崎にて』
与謝野晶子｜歌集『みだれ髪』
石川啄木｜歌集『一握の砂』
高村光太郎｜詩集『道程』『智恵子抄』`,"{a}の作品は？","{b}の作者は？"),
...CL("下線の表現技法は？",{"直喩":"「ようだ」「みたいだ」などを使ってたとえる。","隠喩":"「ようだ」などを使わずにたとえる。","擬人法":"人でないものを人のように表す。","倒置":"ふつうの言葉の順を入れかえる。","体言止め":"文や行の終わりを名詞で結ぶ。"},`【雪のように白い花】が咲く。｜直喩
【彼は歩く辞書だ】。｜隠喩
【風がささやく】。｜擬人法
【忘れない、あの日のことを】。｜倒置
【丘の上に光る一番星】。｜体言止め
【空が泣いている】。｜擬人法
【人生は旅だ】。｜隠喩
【まるで鏡みたいな湖】だ。｜直喩
【行こう、海へ】。｜倒置`)];

const mkU=(id,gr,n,ref,ps)=>({id,s:"jpn",g:"y"+gr,n:{ja:n,en:n,"zh-Hant":n},gr:String(gr),k:"math",ref,parts:ps.map((_,i)=>i+1),pn:Object.fromEntries(ps.map((p,i)=>[i+1,p[0]])),sk:Object.fromEntries(ps.map((p,i)=>[i+1,p[1]]))});
return [
 mkU("kotoba2",2,"漢字・語句（中2）","〔知識及び技能〕(1) 漢字・語彙",[["漢字の読み",a1],["漢字の書き分け",a2],["類義語・対義語",a3],["四字熟語・慣用句",a4]]),
 mkU("bunpo2",2,"文法（中2）","〔知識及び技能〕(1) 文や文章、言葉遣い",[["動詞の活用の種類",a5],["活用形",a6],["自動詞・他動詞、品詞",a7],["敬語",a8]]),
 mkU("koten2",2,"古典（中2）","〔知識及び技能〕(3) 我が国の言語文化",[["古文の作品と古語",a9],["漢詩",a10]]),
 mkU("kotoba3",3,"漢字・熟語（中3）","〔知識及び技能〕(1) 漢字・語彙",[["漢字の読み",b1],["熟語の構成",b2]]),
 mkU("bunpo3",3,"文法（中3）","〔知識及び技能〕(1) 文や文章",[["助詞",b3],["助動詞とまぎらわしい語",b4]]),
 mkU("koten3",3,"古典・文学（中3）","〔知識及び技能〕(3) 我が国の言語文化",[["和歌",b5],["俳句",b6],["漢文と論語",b7],["近代文学と表現技法",b8]]),
];
})();
/* ========== かなづかい変換（組み合わせカードと同じ遊び：歴史的仮名遣い ↔ 現代仮名遣い） ========== */
const KPAIR=r=>[r[0],r[1],r[3].map(k=>X(RSHORT[k])).join("・")];
const KSETS=[
  ["ハ行の音|The 「は」 row|ハ行的音",KANA.filter(r=>r[3].join()==="ha")],
  ["ゐ・ゑ・を／ぢ・づ／くわ|ゐ・ゑ・を / ぢ・づ / くわ|ゐ・ゑ・を／ぢ・づ／くわ",KANA.filter(r=>["wo","dz","kwa"].includes(r[3][0])&&r[3].length===1)],
  ["母音が続く音（au・iu・eu）|Vowel pairs (au, iu, eu)|連續母音（au、iu、eu）",KANA.filter(r=>r[3].some(k=>["au","iu","eu"].includes(k)))],
  ["まとめ|Review: all|總複習",KANA],
];
/* ========== カルタ（読み札を見て、組になる取り札を取る） ========== */
const KOTOH=[["猿も木から","落ちる"],["石の上にも","三年"],["急がば","回れ"],["塵も積もれば","山となる"],["二兎を追う者は","一兎をも得ず"],["情けは人の","ためならず"],["猫に","小判"],["豚に","真珠"],["花より","だんご"],["犬も歩けば","棒に当たる"],["早起きは","三文の徳"],["好きこそものの","上手なれ"],["案ずるより","産むがやすし"],["七転び","八起き"],["百聞は","一見にしかず"],["良薬は","口に苦し"],["能ある鷹は","爪を隠す"],["転ばぬ先の","杖"],["雨降って","地固まる"],["笑う門には","福来たる"],["井の中の蛙","大海を知らず"],["覆水","盆に返らず"]];
const kmean=w=>{ const k=KOTO.find(r=>r[0]===w); return k?X(k[1]):""; };
const KX=r=>[X(r[0]),X(r[1]),r[2]?X(r[2]):""];
const KARS=[
  ["ことわざ（前半→後半）|Proverbs (first half → second half)|諺語（前半→後半）",KOTOH.map(r=>[r[0],r[1],kmean(r[0]+r[1])?`${r[0]}${r[1]}：${kmean(r[0]+r[1])}`:""])],
  ["漢字の読み|Reading kanji|漢字的讀音",YOMI.map(r=>[r[0],r[1],r[3]])],
  ["ことわざ→意味|Proverbs → meaning|諺語→意思",KOTO.map(KX)],
  ["慣用句→意味|Idioms → meaning|慣用語→意思",KANYO.map(KX)],
  ["四字熟語→意味|Four-character idioms → meaning|四字成語→意思",YOJI.map(KX)],
  ["古語→意味|Classical words → meaning|古語→意思",KOGO.map(KX)],
  ["古典の書き出し→作品|Opening lines → work|古典開頭→作品",SAKU.map(r=>[r[2],X(r[0]),r[1]?X(r[1]):""])],
  ["作品→作者|Works → authors|作品→作者",SAKU.filter(r=>r[1]).map(r=>[X(r[0]),X(r[1]),""])],
];
/* ========== 単元 ========== */
const units=[
 {id:"kanji",s:"jpn",g:"kotoba",n:{ja:"漢字",en:"Kanji",["zh-Hant"]:"漢字"},gr:"1",k:"math",ref:X("〔知識及び技能〕(1) 漢字|Knowledge and skills (1): kanji|〔知識及技能〕(1) 漢字"),
  parts:[1,2,3],pn:{1:X("中学で習う漢字の読み|Reading kanji|國中漢字的讀音"),2:X("同音異義語|Homophones|同音異義詞"),3:X("同訓異字|Same reading, different kanji|同訓異字")},
  sk:{1:k1,2:k2,3:k3}},
 {id:"goku",s:"jpn",g:"kotoba",n:{ja:"語句",en:"Sayings & idioms",["zh-Hant"]:"語句"},gr:"1",k:"math",ref:X("〔知識及び技能〕(1) 語彙|Knowledge and skills (1): vocabulary|〔知識及技能〕(1) 語彙"),
  parts:[1,2,3,4],pn:{1:X("ことわざ|Proverbs|諺語"),2:X("慣用句|Idioms|慣用語"),3:X("故事成語|Idioms from Chinese stories|典故成語"),4:X("四字熟語|Four-character idioms|四字成語")},
  sk:{1:g1,2:g2,3:g3,4:g4}},
 {id:"bunpo",s:"jpn",g:"bunpo",n:{ja:"文法",en:"Grammar",["zh-Hant"]:"文法"},gr:"1",k:"math",ref:X("〔知識及び技能〕(1) 文や文章|Knowledge and skills (1): sentences|〔知識及技能〕(1) 句子與文章"),
  parts:[1,2,3],pn:{1:X("文節と単語|Bunsetsu & words|文節與單語"),2:X("文の成分|Parts of a sentence|句子成分"),3:X("品詞|Parts of speech|詞性")},
  sk:{1:b1,2:b2,3:b3}},
 {id:"koten",s:"jpn",g:"koten",n:{ja:"古典入門",en:"Classical Japanese",["zh-Hant"]:"古典入門"},gr:"1",k:"math",ref:X("〔知識及び技能〕(3) 我が国の言語文化|Knowledge and skills (3): Japanese literary culture|〔知識及技能〕(3) 日本的語言文化"),
  parts:[1,2,3],pn:{1:X("歴史的仮名遣い|Historical kana spelling|歷史假名拼法"),2:X("古語の意味|Classical words|古語的意思"),3:X("古典の作品|Classical works|古典作品")},
  sk:{1:c1,2:c2,3:c3}},
 {id:"kana",s:"jpn",g:"kana",pair:true,n:{ja:"かなづかい変換",en:"Kana spelling",["zh-Hant"]:"假名拼法轉換"},gr:"1",k:"math",ref:X("歴史的仮名遣い → 現代仮名遣い|Historical → modern kana spelling|歷史假名拼法 → 現代假名拼法"),
  parts:KSETS.map((_,i)=>i+1),pn:Object.fromEntries(KSETS.map((s,i)=>[i+1,X(s[0])])),
  sk:Object.fromEntries(KSETS.map((s,i)=>[i+1,TB(s[1].map(KPAIR),"「{a}」を現代仮名遣いに直すと？|Rewrite 「{a}」 in modern kana spelling.|把「{a}」改成現代假名拼法。",null,"「{a}」は「{b}」と直す。|「{a}」 becomes 「{b}」.|「{a}」改成「{b}」。")])),
  pairs:Object.fromEntries(KSETS.map((s,i)=>[i+1,s[1].map(KPAIR)]))},
 {id:"jkaruta",s:"jpn",g:"karuta",kar:true,n:{ja:"カルタ",en:"Karuta",["zh-Hant"]:"歌留多"},gr:"1",k:"math",ref:X("中1国語の語句・漢字・古典から|From Grade 7 Japanese: words, kanji and classics|國一國語的語句、漢字與古典"),
  parts:KARS.map((_,i)=>i+1),pn:Object.fromEntries(KARS.map((s,i)=>[i+1,X(s[0])])),sk:Object.fromEntries(KARS.map((_,i)=>[i+1,[]])),
  pairs:Object.fromEntries(KARS.map((s,i)=>[i+1,s[1]]))},
];
// 問題を作る（SOC.make と同じ。同音異義語など選択肢が3つの問題もあるので、誤答は2つ以上）
function make(fn){ for(let i=0;i<20;i++){ try{ const g=fn(); if(g&&g.wrongs.length>=2&&!g.wrongs.some(w=>w.v===g.ans)) return g; }catch(e){} } return fn(); }
if(LG===0) units.push(...U23);   // 中2・中3は日本語だけ（55_g23.js）
return {units,make};
})();
