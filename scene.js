// 遊戲狀態："SETUP" 為進入前的外觀與暱稱設定畫面，"PLAYING" 為 3D 遊樂園探索狀態
let gameState = "SETUP";

// 玩家自訂設定狀態（預設充滿麵包超人元素）
let playerName = "果醬小幫手";
let selectedShirtIdx = 0;
let selectedHairIdx = 0;
let hasHat = true;
let hasBackpack = true;
let hasPet = true;

// 4 種麵包超人角色主題上衣顏色
const shirtOptions = [
  { label: "紅豆麵包紅", hex: 0xf07b7e, css: "#FF6B6B", accent: "#ffe066" },
  { label: "奶油吐司白", hex: 0xfff8e7, css: "#FFF8E7", accent: "#e6a145" },
  { label: "香濃咖哩橘", hex: 0xff9843, css: "#FF9843", accent: "#ffe066" },
  { label: "藍莓細菌紫", hex: 0x8e6ec8, css: "#8E6EC8", accent: "#ffd54f" }
];

// 4 種可愛柔和頭髮顏色
const hairOptions = [
  { label: "烤麵包棕", hex: 0x795548, css: "#795548" },
  { label: "可可豆沙", hex: 0x4e342e, css: "#4E342E" },
  { label: "蜂蜜奶油", hex: 0xf5c26b, css: "#F5C26B" },
  { label: "櫻花果醬", hex: 0xf48fb1, css: "#F48FB1" }
];

// 5 個集章點順序（對應 5 位超人）
const STAMP_HERO_ORDER = [
  { id: "anpanman",    shortName: "麵包" },
  { id: "shokupanman", shortName: "吐司" },
  { id: "currypanman", shortName: "咖哩" },
  { id: "baikinman",   shortName: "細菌" },
  { id: "dokinchan",   shortName: "紅精靈" }
];

const QUESTIONS_PER_HERO = 3;

// 烘焙知識選擇題庫（共 15 題，每位超人 3 題不重複）
const BAKING_QUESTION_BANK = [
  {
    id: "q1",
    question: "製作紅豆麵包時，麵團加入「酵母」的主要作用是什麼？",
    options: [
      "A. 產生二氧化碳讓麵團膨脹變鬆軟",
      "B. 讓麵包表面直接變成深咖啡色",
      "C. 增加紅豆餡的鹹味與硬度",
      "D. 防止烤盤沾黏麵團"
    ],
    answerIndex: 0,
    explanation: "酵母會分解糖分產生二氧化碳與香氣，讓麵包組織鬆軟有彈性。"
  },
  {
    id: "q2",
    question: "烘焙白吐司時，為了讓吐司產生筋性與嚼勁，通常選用哪種麵粉？",
    options: [
      "A. 低筋麵粉（蛋白質約 7%）",
      "B. 高筋麵粉（蛋白質約 12% 以上）",
      "C. 玉米澱粉",
      "D. 糯米粉"
    ],
    answerIndex: 1,
    explanation: "高筋麵粉蛋白質含量高，攪拌後能形成強韌麵筋包覆空氣。"
  },
  {
    id: "q3",
    question: "烤派皮或塔皮時，在麵皮上用叉子戳小洞（打孔）的目的是什麼？",
    options: [
      "A. 讓派皮更容易吸滿水氣變軟",
      "B. 只是為了表面美觀裝飾",
      "C. 釋放水蒸氣，避免烘烤時鼓起變形",
      "D. 縮短烤箱預熱的時間"
    ],
    answerIndex: 2,
    explanation: "打孔能讓受熱產生的水蒸氣順利排出，塔皮才會平整酥脆。"
  },
  {
    id: "q4",
    question: "製作海綿蛋糕打發「蛋白霜」時，為什麼打蛋盆不能沾到油脂或水？",
    options: [
      "A. 會讓蛋糕變成紫色的",
      "B. 油脂會破壞蛋白質表面張力，導致無法打發",
      "C. 會讓砂糖完全無法溶解",
      "D. 會讓烤箱溫度突然降低"
    ],
    answerIndex: 1,
    explanation: "無油無水才能讓蛋白穩定包覆空氣，打出細緻挺立的蛋白霜。"
  },
  {
    id: "q5",
    question: "烤餅乾時，把奶油與砂糖攪打至顏色變淺、體積蓬鬆的步驟稱為什麼？",
    options: [
      "A. 乳化發泡法（糖油拌合法）",
      "B. 水浴蒸烤法",
      "C. 低溫冷藏發酵法",
      "D. 翻糖塑形法"
    ],
    answerIndex: 0,
    explanation: "糖油拌合法能將空氣拌入奶油中，讓烤出來的餅乾口感酥鬆！"
  },
  {
    id: "q6",
    question: "麵團進行「基本發酵」時，最理想的環境條件通常是？",
    options: [
      "A. 溫度約 26～28°C、濕度約 70～75%",
      "B. 冷凍庫 -18°C",
      "C. 烤箱高溫 250°C",
      "D. 乾燥無水分的冷氣房"
    ],
    answerIndex: 0,
    explanation: "適溫與適度濕度能讓酵母最活躍，同時避免麵團表面乾裂。"
  },
  {
    id: "q7",
    question: "在烘焙中，「過篩」麵粉或可可粉的主要好處是什麼？",
    options: [
      "A. 增加麵粉的含水量",
      "B. 去除結塊並混入空氣，使粉類更容易拌勻",
      "C. 讓麵粉變成高筋麵粉",
      "D. 防止奶油融化"
    ],
    answerIndex: 1,
    explanation: "過篩能打散結塊、混入空氣，做出來的蛋糕與餅乾口感更細緻。"
  },
  {
    id: "q8",
    question: "做泡芙時，將水、奶油與麵粉在鍋中加熱糊化並拌入蛋液，這屬於哪類麵糊？",
    options: [
      "A. 燙麵／泡芙麵糊",
      "B. 戚風麵糊",
      "C. 沙布列塔皮",
      "D. 蛋白餅麵糊"
    ],
    answerIndex: 0,
    explanation: "泡芙麵糊透過高溫水分蒸發形成空心結構，烤好後才能填入卡士達醬！"
  },
  {
    id: "q9",
    question: "在麵包配方中，「鹽巴」除了調味之外，對麵團還有什麼重要功能？",
    options: [
      "A. 強化麵筋結構並適度調節酵母發酵速度",
      "B. 讓麵包完全不膨脹",
      "C. 取代砂糖提供甜味",
      "D. 讓烤盤不會發熱"
    ],
    answerIndex: 0,
    explanation: "適量的鹽能緊緻麵筋、防止發酵過度，並提升整體風味。"
  },
  {
    id: "q10",
    question: "製作戚風蛋糕時，出爐後通常需要「倒扣放涼」，原因是什麼？",
    options: [
      "A. 防止蛋糕體因重力下塌回縮",
      "B. 讓表面糖霜流下來",
      "C. 讓蛋糕底部烤得更焦",
      "D. 為了方便脫模切塊"
    ],
    answerIndex: 0,
    explanation: "戚風蛋糕組織輕盈，倒扣能支撐結構、避免熱氣散去時塌陷。"
  },
  {
    id: "q11",
    question: "「梅納反應（Maillard reaction）」主要在烘焙的哪個階段發生並帶來焦香色澤？",
    options: [
      "A. 高溫烘烤時，醣類與胺基酸作用產生褐變與香氣",
      "B. 揉麵剛開始把材料混在一起時",
      "C. 放進冰箱冷藏退冰時",
      "D. 烤好放涼切開時"
    ],
    answerIndex: 0,
    explanation: "梅納反應讓麵包皮與餅乾呈現誘人金黃色與濃郁烘焙香氣。"
  },
  {
    id: "q12",
    question: "為什麼烘焙食譜通常建議使用「秤重（公克）」而不是「量杯（毫升）」量測麵粉？",
    options: [
      "A. 麵粉鬆緊度不同會影響體積，秤重最精準穩定",
      "B. 因為台灣沒有量杯",
      "C. 秤重會讓麵粉變甜",
      "D. 量杯只能量液體不能量固體"
    ],
    answerIndex: 0,
    explanation: "同一杯麵粉舀法不同重量差異很大，用電子秤量測才能每次都成功！"
  },
  {
    id: "q13",
    question: "製作可頌或丹麥麵包時，在麵團中包入奶油反覆摺疊的步驟稱為？",
    options: [
      "A. 開酥（層疊裹油）",
      "B. 焦糖化",
      "C. 燙種",
      "D. 打發"
    ],
    answerIndex: 0,
    explanation: "開酥能形成多層麵皮與奶油層，烘烤時會膨脹出酥脆蜂窩狀組織。"
  },
  {
    id: "q14",
    question: "烤餅乾或麵包時，使用「烘焙紙」或「矽膠墊」的主要好處是什麼？",
    options: [
      "A. 防沾黏、受熱較均勻且方便清潔烤盤",
      "B. 讓麵團在室溫下自動烤熟",
      "C. 增加麵團的酸度",
      "D. 取代烤箱的溫度計"
    ],
    answerIndex: 0,
    explanation: "烘焙紙與矽膠墊能防止底部沾黏或過度上色，也能讓烤盤更好清理。"
  },
  {
    id: "q15",
    question: "麵團在烤焙初期突然快速膨脹的現象，在烘焙中常稱為什麼？",
    options: [
      "A. 爐內跳動（Oven spring）",
      "B. 麵團老化",
      "C. 糖霜結晶",
      "D. 油脂分離"
    ],
    answerIndex: 0,
    explanation: "入爐初期熱力讓氣體與水蒸氣膨脹、酵母短暫活躍，會使麵團明顯長大。"
  }
];

// p5.js DOM 介面元件集合（開局設定畫面）
let uiElements = [];
let nameInput;
let shirtButtons = [];
let hairButtons = [];
let hatToggleBtn;
let backpackToggleBtn;
let petToggleBtn;
let startButton;

// 烘焙選擇題互動狀態與按鈕元件
let activeQuizHero = null;
let activeQuestion = null;
let usedQuestionIds = [];
let quizOptionButtons = [];
let quizNextOrCloseButton = null;
let quizFeedbackText = "";
let quizFeedbackState = "NONE"; // "NONE" | "WRONG" | "STEP_CORRECT" | "STAMP_COMPLETED"
let pendingAdvanceToNextStep = false;

// 集章進度狀態（僅在本次瀏覽器階段保留，需重新整理才會重來）
let heroCorrectCounts = {
  anpanman: 0,
  shokupanman: 0,
  currypanman: 0,
  baikinman: 0,
  dokinchan: 0
};
let stampedHeroes = {}; // 答對 3 題後才集到章

const STORAGE_KEY = "anpanman_bakery_stamp_progress_v1";

// 右上角資訊卡尺寸常數
const INFO_CARD_W = 314;
const INFO_CARD_H = 264;

function getInfoCardPos() {
  return {
    x: width - INFO_CARD_W - 18,
    y: 18
  };
}

// 載入本次分頁的集章與答題進度（重新整理後會重置）
function loadSessionProgress() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (parsed.heroCorrectCounts) {
      heroCorrectCounts = { ...heroCorrectCounts, ...parsed.heroCorrectCounts };
    }
    if (parsed.stampedHeroes) {
      stampedHeroes = { ...parsed.stampedHeroes };
    }
    if (Array.isArray(parsed.usedQuestionIds)) {
      usedQuestionIds = parsed.usedQuestionIds;
    }
  } catch (e) {
    // 忽略儲存讀取例外
  }
}

// 儲存本次分頁的集章與答題進度
function saveSessionProgress() {
  try {
    sessionStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        heroCorrectCounts,
        stampedHeroes,
        usedQuestionIds
      })
    );
  } catch (e) {
    // 忽略儲存寫入例外
  }
}

// p5.js 初始設定函式
function setup() {
  loadSessionProgress();

  let cnv = createCanvas(windowWidth, windowHeight);
  cnv.style("z-index", "2");
  cnv.style("position", "absolute");
  cnv.style("top", "0px");
  cnv.style("left", "0px");

  initThreeScene();
  updateStampMarkersVisual(stampedHeroes);
  createSetupUI();
  createQuizUI();
}

// 抽出下一題尚未出過的烘焙知識選擇題
function pickNextUniqueQuestion() {
  let available = BAKING_QUESTION_BANK.filter((q) => !usedQuestionIds.includes(q.id));
  if (available.length === 0) {
    usedQuestionIds = [];
    available = [...BAKING_QUESTION_BANK];
  }
  const randIdx = floor(random(available.length));
  const chosen = available[randIdx];
  usedQuestionIds.push(chosen.id);
  saveSessionProgress();
  return chosen;
}

// 建立進入遊戲前的完整自訂 UI 元件
function createSetupUI() {
  const cx = width / 2;
  const cy = height / 2;

  nameInput = createInput(playerName);
  nameInput.position(cx - 120, cy - 155);
  nameInput.size(240, 30);
  nameInput.style("font-size", "14px");
  nameInput.style("text-align", "center");
  nameInput.style("border-radius", "12px");
  nameInput.style("border", "2px solid #f48fb1");
  nameInput.style("background-color", "#fffdf7");
  nameInput.style("color", "#5d4037");
  nameInput.style("outline", "none");
  nameInput.style("z-index", "10");
  uiElements.push(nameInput);

  shirtOptions.forEach((opt, idx) => {
    let btn = createButton(opt.label);
    btn.position(cx - 216 + idx * 110, cy - 36);
    btn.size(102, 28);
    btn.style("font-size", "11.5px");
    btn.style("font-weight", "bold");
    btn.style("border-radius", "10px");
    btn.style("cursor", "pointer");
    btn.style("z-index", "10");
    btn.mousePressed(() => {
      selectedShirtIdx = idx;
      refreshSetupButtonStyles();
    });
    shirtButtons.push(btn);
    uiElements.push(btn);
  });

  hairOptions.forEach((opt, idx) => {
    let btn = createButton(opt.label);
    btn.position(cx - 216 + idx * 110, cy + 20);
    btn.size(102, 30);
    btn.style("font-size", "12px");
    btn.style("font-weight", "bold");
    btn.style("border-radius", "10px");
    btn.style("cursor", "pointer");
    btn.style("z-index", "10");
    btn.mousePressed(() => {
      selectedHairIdx = idx;
      refreshSetupButtonStyles();
    });
    hairButtons.push(btn);
    uiElements.push(btn);
  });

  hatToggleBtn = createButton("");
  hatToggleBtn.position(cx - 216, cy + 84);
  hatToggleBtn.size(138, 34);
  hatToggleBtn.style("font-size", "12.5px");
  hatToggleBtn.style("font-weight", "bold");
  hatToggleBtn.style("border-radius", "12px");
  hatToggleBtn.style("cursor", "pointer");
  hatToggleBtn.style("z-index", "10");
  hatToggleBtn.mousePressed(() => {
    hasHat = !hasHat;
    refreshSetupButtonStyles();
  });
  uiElements.push(hatToggleBtn);

  backpackToggleBtn = createButton("");
  backpackToggleBtn.position(cx - 69, cy + 84);
  backpackToggleBtn.size(138, 34);
  backpackToggleBtn.style("font-size", "12.5px");
  backpackToggleBtn.style("font-weight", "bold");
  backpackToggleBtn.style("border-radius", "12px");
  backpackToggleBtn.style("cursor", "pointer");
  backpackToggleBtn.style("z-index", "10");
  backpackToggleBtn.mousePressed(() => {
    hasBackpack = !hasBackpack;
    refreshSetupButtonStyles();
  });
  uiElements.push(backpackToggleBtn);

  petToggleBtn = createButton("");
  petToggleBtn.position(cx + 78, cy + 84);
  petToggleBtn.size(138, 34);
  petToggleBtn.style("font-size", "12.5px");
  petToggleBtn.style("font-weight", "bold");
  petToggleBtn.style("border-radius", "12px");
  petToggleBtn.style("cursor", "pointer");
  petToggleBtn.style("z-index", "10");
  petToggleBtn.mousePressed(() => {
    hasPet = !hasPet;
    refreshSetupButtonStyles();
  });
  uiElements.push(petToggleBtn);

  startButton = createButton("進入麵包超人主題樂園");
  startButton.position(cx - 120, cy + 134);
  startButton.size(240, 42);
  startButton.style("font-size", "15px");
  startButton.style("font-weight", "bold");
  startButton.style("background-color", "#ff8a80");
  startButton.style("color", "#ffffff");
  startButton.style("border", "none");
  startButton.style("border-radius", "21px");
  startButton.style("box-shadow", "0 4px 12px rgba(244, 143, 177, 0.35)");
  startButton.style("cursor", "pointer");
  startButton.style("z-index", "10");
  startButton.mousePressed(startGame);
  uiElements.push(startButton);

  refreshSetupButtonStyles();
}

// 建立烘焙知識選擇題的四個選項按鈕與動作按鈕
function createQuizUI() {
  const cx = width / 2;
  const cy = height / 2;

  for (let i = 0; i < 4; i++) {
    let optBtn = createButton("");
    optBtn.position(cx - 214, cy - 36 + i * 44);
    optBtn.size(428, 36);
    optBtn.style("font-size", "13px");
    optBtn.style("font-weight", "bold");
    optBtn.style("text-align", "left");
    optBtn.style("padding-left", "14px");
    optBtn.style("border-radius", "12px");
    optBtn.style("border", "2px solid #f48fb1");
    optBtn.style("background-color", "#fffdf7");
    optBtn.style("color", "#5d4037");
    optBtn.style("cursor", "pointer");
    optBtn.style("z-index", "12");
    optBtn.mousePressed(() => handleQuizAnswer(i));
    optBtn.hide();
    quizOptionButtons.push(optBtn);
  }

  quizNextOrCloseButton = createButton("下一題");
  quizNextOrCloseButton.position(cx + 122, cy + 148);
  quizNextOrCloseButton.size(92, 30);
  quizNextOrCloseButton.style("font-size", "12.5px");
  quizNextOrCloseButton.style("font-weight", "bold");
  quizNextOrCloseButton.style("border-radius", "15px");
  quizNextOrCloseButton.style("border", "none");
  quizNextOrCloseButton.style("background-color", "#ff8a80");
  quizNextOrCloseButton.style("color", "#ffffff");
  quizNextOrCloseButton.style("cursor", "pointer");
  quizNextOrCloseButton.style("z-index", "12");
  quizNextOrCloseButton.mousePressed(() => {
    if (pendingAdvanceToNextStep && activeQuizHero) {
      pendingAdvanceToNextStep = false;
      activeQuestion = pickNextUniqueQuestion();
      quizFeedbackText = "";
      quizFeedbackState = "NONE";
      resetOptionButtonVisuals();
    } else {
      playerPos.z += 1.3;
      playerTargetPos = null;
      hideQuizModal();
    }
  });
  quizNextOrCloseButton.hide();
}

// 重置四個選項按鈕樣式
function resetOptionButtonVisuals() {
  const cx = width / 2;
  const cy = height / 2;

  quizOptionButtons.forEach((btn, idx) => {
    btn.html(activeQuestion.options[idx]);
    btn.position(cx - 214, cy - 36 + idx * 44);
    btn.style("background-color", "#fffdf7");
    btn.style("color", "#5d4037");
    btn.style("border", "2px solid #f48fb1");
    btn.show();
  });

  quizNextOrCloseButton.position(cx + 122, cy + 148);
  quizNextOrCloseButton.html("離開對話");
  quizNextOrCloseButton.show();
}

// 顯示指定超人的烘焙知識選擇題視窗
function showQuizModal(hero) {
  activeQuizHero = hero;
  pendingAdvanceToNextStep = false;
  quizFeedbackState = "NONE";

  const cx = width / 2;
  const cy = height / 2;
  const isAlreadyStamped = Boolean(stampedHeroes[hero.id]);

  if (isAlreadyStamped) {
    activeQuestion = null;
    quizFeedbackState = "STAMP_COMPLETED";
    quizFeedbackText = "已完成，請前往下一個集章點！";
    quizOptionButtons.forEach((btn) => btn.hide());
    quizNextOrCloseButton.position(cx + 114, cy + 62);
    quizNextOrCloseButton.html("前往下一個");
    quizNextOrCloseButton.show();
    return;
  }

  activeQuestion = pickNextUniqueQuestion();
  quizFeedbackText = "";
  resetOptionButtonVisuals();
}

// 隱藏烘焙知識選擇題視窗
function hideQuizModal() {
  activeQuizHero = null;
  activeQuestion = null;
  pendingAdvanceToNextStep = false;
  quizFeedbackText = "";
  quizFeedbackState = "NONE";
  quizOptionButtons.forEach((btn) => btn.hide());
  if (quizNextOrCloseButton) quizNextOrCloseButton.hide();
}

// 處理玩家點擊烘焙選擇題選項（答錯告知並重答；答對 3 題集 1 章）
function handleQuizAnswer(selectedIdx) {
  if (!activeQuizHero || !activeQuestion) return;
  if (pendingAdvanceToNextStep) return;

  const heroId = activeQuizHero.id;

  if (selectedIdx === activeQuestion.answerIndex) {
    const nextCount = min((heroCorrectCounts[heroId] || 0) + 1, QUESTIONS_PER_HERO);
    heroCorrectCounts[heroId] = nextCount;

    quizOptionButtons.forEach((btn, idx) => {
      if (idx === selectedIdx) {
        btn.style("background-color", "#a5d6a7");
        btn.style("color", "#1b5e20");
        btn.style("border", "2px solid #43a047");
      } else {
        btn.style("background-color", "#f5f5f5");
        btn.style("color", "#9e9e9e");
        btn.style("border", "2px solid #e0e0e0");
      }
    });

    if (nextCount >= QUESTIONS_PER_HERO) {
      stampedHeroes[heroId] = true;
      updateStampMarkersVisual(stampedHeroes);
      saveSessionProgress();

      quizFeedbackState = "STAMP_COMPLETED";
      quizFeedbackText = `太棒了！已答對 3 題並集到印章！已完成，請前往下一個集章點！`;
      pendingAdvanceToNextStep = false;
      quizNextOrCloseButton.html("前往下一個");
    } else {
      saveSessionProgress();
      quizFeedbackState = "STEP_CORRECT";
      quizFeedbackText = `答對第 ${nextCount} / ${QUESTIONS_PER_HERO} 題！${activeQuestion.explanation}`;
      pendingAdvanceToNextStep = true;
      quizNextOrCloseButton.html("下一題 →");
    }
  } else {
    // 答錯：明確告知答錯，並讓玩家重新作答同一題
    quizFeedbackState = "WRONG";
    quizFeedbackText = "答錯囉！請重新作答這一題，再選一次看看吧！";
    quizOptionButtons[selectedIdx].style("background-color", "#ffcdd2");
    quizOptionButtons[selectedIdx].style("color", "#b71c1c");
    quizOptionButtons[selectedIdx].style("border", "2px solid #e57373");
  }
}

// 更新開局設定畫面所有按鈕的視覺選中狀態
function refreshSetupButtonStyles() {
  shirtButtons.forEach((btn, idx) => {
    const opt = shirtOptions[idx];
    btn.style("background-color", opt.css);
    btn.style("color", idx === 1 ? "#5d4037" : "#ffffff");
    btn.style("border", idx === selectedShirtIdx ? "3px solid #5d4037" : "2px solid #ffffff");
  });

  hairButtons.forEach((btn, idx) => {
    const opt = hairOptions[idx];
    btn.style("background-color", opt.css);
    btn.style("color", idx === 2 ? "#5d4037" : "#ffffff");
    btn.style("border", idx === selectedHairIdx ? "3px solid #ffe066" : "2px solid #ffffff");
  });

  hatToggleBtn.html(hasHat ? "帽子：戴麵包帽 ✓" : "帽子：不戴帽子");
  hatToggleBtn.style("background-color", hasHat ? "#ffe57f" : "#fffdf7");
  hatToggleBtn.style("color", "#5d4037");
  hatToggleBtn.style("border", hasHat ? "2px solid #f48fb1" : "2px solid #e0e0e0");

  backpackToggleBtn.html(hasBackpack ? "背包：麵包背包 ✓" : "背包：不背背包");
  backpackToggleBtn.style("background-color", hasBackpack ? "#ffe57f" : "#fffdf7");
  backpackToggleBtn.style("color", "#5d4037");
  backpackToggleBtn.style("border", hasBackpack ? "2px solid #f48fb1" : "2px solid #e0e0e0");

  petToggleBtn.html(hasPet ? "寵物：起司狗狗 ✓" : "寵物：不帶寵物");
  petToggleBtn.style("background-color", hasPet ? "#ffe57f" : "#fffdf7");
  petToggleBtn.style("color", "#5d4037");
  petToggleBtn.style("border", hasPet ? "2px solid #f48fb1" : "2px solid #e0e0e0");
}

// 開始遊戲並根據自訂設定生成 3D 玩家角色與寵物
function startGame() {
  const inputVal = nameInput.value().trim();
  playerName = inputVal.length > 0 ? inputVal : "果醬小幫手";

  gameState = "PLAYING";
  uiElements.forEach((el) => el.hide());

  spawnCustomPlayer({
    shirtColor: shirtOptions[selectedShirtIdx].hex,
    hairColor: hairOptions[selectedHairIdx].hex,
    hasHat: hasHat,
    hasBackpack: hasBackpack,
    hasPet: hasPet
  });
}

// p5.js 主繪圖迴圈
function draw() {
  clear();
  updateThreeScene();

  if (gameState === "SETUP") {
    drawSetupOverlay();
  } else if (gameState === "PLAYING") {
    handlePlayerMovement();
    checkSuperheroProximity();
    drawPlayingHUD();
    drawPlayerInfoCard();
    drawAllCompletedBanner();
    if (activeQuizHero) {
      drawQuizModalCard();
    }
  }
}

// 當 5 個集章點全部完成時，在畫面上方中央顯示可愛完成訊息
function drawAllCompletedBanner() {
  const stampedCount = Object.keys(stampedHeroes).length;
  if (stampedCount < STAMP_HERO_ORDER.length) return;

  const bw = 468;
  const bh = 48;
  const bx = width / 2;
  const by = 44;

  noStroke();
  fill(255, 193, 7, 55);
  rectMode(CENTER);
  rect(bx, by + 3, bw + 8, bh + 6, 25);

  fill(255, 248, 225, 252);
  stroke(255, 138, 61);
  strokeWeight(2.5);
  rect(bx, by, bw, bh, 22);

  noStroke();
  fill(216, 90, 112);
  textAlign(CENTER, CENTER);
  textSize(14);
  textStyle(BOLD);
  text("太棒啦！5 個集章點全部集滿！按重新整理即可再玩一次！", bx, by);
  rectMode(CORNER);
}

// 繪製右上角精緻「玩家角色設定與即時資訊」卡片
function drawPlayerInfoCard() {
  const pos = getInfoCardPos();
  const x = pos.x;
  const y = pos.y;

  noStroke();
  fill(180, 120, 140, 34);
  rect(x + 3, y + 5, INFO_CARD_W, INFO_CARD_H, 20);

  fill(255, 253, 247, 246);
  stroke(244, 143, 177);
  strokeWeight(2.2);
  rect(x, y, INFO_CARD_W, INFO_CARD_H, 20);

  noStroke();
  fill(93, 64, 55);
  textAlign(LEFT, CENTER);
  textSize(14.5);
  textStyle(BOLD);
  text("玩家角色設定與即時資訊", x + 16, y + 24);

  stroke(248, 205, 220);
  strokeWeight(1.2);
  line(x + 14, y + 43, x + INFO_CARD_W - 14, y + 43);

  const shirtOpt = shirtOptions[selectedShirtIdx];
  const hairOpt = hairOptions[selectedHairIdx];

  const accessories = [];
  if (hasHat) accessories.push("麵包帽");
  if (hasBackpack) accessories.push("麵包背包");
  if (hasPet) accessories.push("起司狗狗");
  const accessoryText = accessories.length > 0 ? accessories.join("、") : "無配件";

  const actionStatus = activeQuizHero
    ? `正在與${activeQuizHero.name}問答`
    : playerTargetPos
    ? "正在前往目標點..."
    : "自由探索中";

  const zoomRatio = (24 / max(viewSize, 1)).toFixed(2);

  noStroke();
  textAlign(LEFT, TOP);
  textSize(12.5);

  const row1Y = y + 54;
  fill(121, 85, 72);
  textStyle(NORMAL);
  text("角色暱稱：", x + 16, row1Y);
  fill(216, 90, 112);
  textStyle(BOLD);
  text(playerName, x + 90, row1Y);

  const row2Y = y + 76;
  fill(121, 85, 72);
  textStyle(NORMAL);
  text("上衣顏色：", x + 16, row2Y);
  fill(shirtOpt.css);
  stroke(93, 64, 55);
  strokeWeight(1.2);
  ellipse(x + 97, row2Y + 7, 12, 12);
  noStroke();
  fill(93, 64, 55);
  textStyle(BOLD);
  text(shirtOpt.css, x + 108, row2Y);

  const row3Y = y + 98;
  fill(121, 85, 72);
  textStyle(NORMAL);
  text("頭髮顏色：", x + 16, row3Y);
  fill(hairOpt.css);
  stroke(93, 64, 55);
  strokeWeight(1.2);
  ellipse(x + 97, row3Y + 7, 12, 12);
  noStroke();
  fill(93, 64, 55);
  textStyle(BOLD);
  text(hairOpt.css, x + 108, row3Y);

  const row4Y = y + 120;
  fill(121, 85, 72);
  textStyle(NORMAL);
  text("穿戴配件：", x + 16, row4Y);
  fill(46, 125, 155);
  textStyle(BOLD);
  text(accessoryText, x + 90, row4Y, INFO_CARD_W - 104, 20);

  stroke(248, 205, 220);
  strokeWeight(1.2);
  line(x + 14, y + 144, x + INFO_CARD_W - 14, y + 144);

  const row5Y = y + 154;
  fill(121, 85, 72);
  textStyle(NORMAL);
  text("目前位置：", x + 16, row5Y);
  fill(93, 64, 55);
  textStyle(BOLD);
  text(getCurrentZoneName(playerPos.x, playerPos.z), x + 90, row5Y, INFO_CARD_W - 104, 20);

  const row6Y = y + 176;
  fill(121, 85, 72);
  textStyle(NORMAL);
  text("即時座標：", x + 16, row6Y);
  fill(93, 64, 55);
  textStyle(BOLD);
  text(`X: ${playerPos.x.toFixed(1)} , Z: ${playerPos.z.toFixed(1)}`, x + 90, row6Y);

  const row7Y = y + 198;
  fill(121, 85, 72);
  textStyle(NORMAL);
  text("行動狀態：", x + 16, row7Y);
  fill(46, 125, 155);
  textStyle(BOLD);
  text(actionStatus, x + 90, row7Y);

  noStroke();
  fill(141, 110, 99);
  textSize(11.5);
  textStyle(NORMAL);
  text(`攝影機視角：${camPitchDeg.toFixed(0)}°  ｜  縮放倍率：${zoomRatio}x`, x + 16, y + 228);
}

// 偵測玩家是否靠近任一位超人
function checkSuperheroProximity() {
  const nearHero = getNearbySuperhero(playerPos.x, playerPos.z, 2.35);
  if (nearHero) {
    if (!activeQuizHero) {
      playerTargetPos = null;
      if (targetMarkerMesh) targetMarkerMesh.visible = false;
      showQuizModal(nearHero);
    }
  } else {
    if (activeQuizHero !== null) {
      hideQuizModal();
    }
  }
}

// 繪製烘焙知識選擇題對話卡片（含每超人 3 題進度、答錯重答提示與答完 3 題完成提示）
function drawQuizModalCard() {
  if (!activeQuizHero) return;

  const cx = width / 2;
  const cy = height / 2;
  const cardW = 478;
  const cardH = 358;
  const heroId = activeQuizHero.id;
  const correctCount = heroCorrectCounts[heroId] || 0;
  const isStamped = Boolean(stampedHeroes[heroId]);

  noStroke();
  fill(180, 120, 140, 38);
  rectMode(CENTER);
  rect(cx + 3, cy + 5, cardW, cardH, 26);

  fill(255, 253, 247, 253);
  stroke(244, 143, 177);
  strokeWeight(3);
  rect(cx, cy, cardW, cardH, 24);
  rectMode(CORNER);

  noStroke();
  fill(216, 90, 112);
  textAlign(CENTER, CENTER);
  textSize(18.5);
  textStyle(BOLD);
  text(`${activeQuizHero.name} 集章問答（${correctCount} / ${QUESTIONS_PER_HERO} 題）`, cx, cy - 144);

  // 繪製 3 顆小星星／圓點代表這一位超人的 3 題進度
  for (let s = 0; s < QUESTIONS_PER_HERO; s++) {
    const sx = cx - 34 + s * 34;
    const sy = cy - 118;
    if (s < correctCount) {
      fill(255, 138, 61);
      stroke(230, 105, 30);
      strokeWeight(1.5);
    } else {
      fill(255, 245, 235);
      stroke(255, 138, 61);
      strokeWeight(1.5);
    }
    ellipse(sx, sy, 14, 14);
  }

  if (isStamped && !activeQuestion) {
    noStroke();
    fill(255, 138, 61);
    textAlign(CENTER, CENTER);
    textSize(17);
    textStyle(BOLD);
    text("已完成，請前往下一個集章點！", cx, cy - 30);

    fill(109, 93, 87);
    textSize(13);
    textStyle(NORMAL);
    text("你已經成功答對這位超人的 3 題烘焙挑戰並集到印章囉～", cx, cy + 6);
    return;
  }

  if (activeQuestion) {
    noStroke();
    fill(93, 64, 55);
    textSize(13.5);
    textStyle(BOLD);
    textAlign(LEFT, TOP);
    text(activeQuestion.question, cx - 212, cy - 96, 424, 54);
  }

  if (quizFeedbackState === "WRONG") {
    const bx = cx - 198;
    const by = cy + 163;
    fill(255, 107, 107);
    noStroke();
    ellipse(bx, by, 22, 22);

    stroke(255);
    strokeWeight(2.4);
    line(bx - 4.5, by - 4.5, bx + 4.5, by + 4.5);
    line(bx + 4.5, by - 4.5, bx - 4.5, by + 4.5);

    noStroke();
    fill(198, 40, 40);
    textSize(12);
    textStyle(BOLD);
    textAlign(LEFT, CENTER);
    text(quizFeedbackText, bx + 15, by);
  } else if (quizFeedbackState === "STEP_CORRECT") {
    noStroke();
    fill(46, 125, 50);
    textSize(12);
    textStyle(BOLD);
    textAlign(LEFT, TOP);
    text(quizFeedbackText, cx - 212, cy + 146, 324, 38);
  } else if (quizFeedbackState === "STAMP_COMPLETED") {
    noStroke();
    fill(230, 105, 30);
    textSize(12);
    textStyle(BOLD);
    textAlign(LEFT, TOP);
    text(quizFeedbackText, cx - 212, cy + 146, 324, 38);
  }
}

// 繪製單件可愛衣服插畫（用於選角畫面讓玩家直接看衣服樣式）
function drawShirtIllustration(centerX, centerY, shirtOpt, isSelected) {
  push();
  translate(centerX, centerY);

  if (isSelected) {
    fill(255, 243, 176, 220);
    stroke(93, 64, 55);
    strokeWeight(2.5);
    rectMode(CENTER);
    rect(0, 0, 84, 54, 12);
    rectMode(CORNER);
  }

  fill(shirtOpt.css);
  stroke(93, 64, 55);
  strokeWeight(2);

  beginShape();
  vertex(-15, -14);
  vertex(-30, -4);
  vertex(-23, 7);
  vertex(-14, 1);
  endShape(CLOSE);

  beginShape();
  vertex(15, -14);
  vertex(30, -4);
  vertex(23, 7);
  vertex(14, 1);
  endShape(CLOSE);

  beginShape();
  vertex(-15, -14);
  vertex(15, -14);
  vertex(15, 18);
  vertex(-15, 18);
  endShape(CLOSE);

  noFill();
  stroke(93, 64, 55);
  strokeWeight(2);
  arc(0, -14, 14, 10, 0, PI);

  fill(shirtOpt.accent);
  stroke(93, 64, 55);
  strokeWeight(1.5);
  ellipse(0, 4, 11, 11);

  pop();
}

// 繪製設定畫面背景遮罩、4 件衣服插畫與卡片
function drawSetupOverlay() {
  fill(255, 246, 214, 120);
  noStroke();
  rect(0, 0, width, height);

  const cardW = 490;
  const cardH = 445;
  fill(255, 253, 247, 252);
  stroke(244, 143, 177);
  strokeWeight(3);
  rectMode(CENTER);
  rect(width / 2, height / 2, cardW, cardH, 24);
  rectMode(CORNER);

  noStroke();
  fill(216, 90, 112);
  textAlign(CENTER, CENTER);
  textSize(22);
  textStyle(BOLD);
  text("麵包超人主題樂園 3D 角色設定", width / 2, height / 2 - 196);

  fill(109, 93, 87);
  textSize(13);
  textStyle(BOLD);
  text("1. 輸入遊客暱稱：", width / 2, height / 2 - 168);
  text("2. 選擇上衣顏色（看衣服樣式挑選）：", width / 2, height / 2 - 108);

  shirtOptions.forEach((opt, idx) => {
    const ix = width / 2 - 165 + idx * 110;
    const iy = height / 2 - 68;
    drawShirtIllustration(ix, iy, opt, idx === selectedShirtIdx);
  });

  noStroke();
  fill(109, 93, 87);
  textSize(13);
  textStyle(BOLD);
  text("3. 選擇頭髮顏色：", width / 2, height / 2 + 6);
  text("4. 選擇配件與寵物（點擊切換）：", width / 2, height / 2 + 70);
}

// 取得玩家目前所在的麵包超人系列園區名稱
function getCurrentZoneName(x, z) {
  for (let i = 0; i < ISLANDS.length; i++) {
    const isl = ISLANDS[i];
    if (Math.abs(x - isl.x) <= isl.w / 2 && Math.abs(z - isl.z) <= isl.d / 2) {
      return isl.name;
    }
  }
  return "黃色欄杆景觀天橋";
}

// 繪製左上角可愛「打勾集章進度卡」、5 位超人名牌與玩家頭頂暱稱
function drawPlayingHUD() {
  const stampedCount = Object.keys(stampedHeroes).length;

  noStroke();
  fill(180, 120, 140, 28);
  rect(19, 20, 342, 182, 20);

  fill(255, 253, 247, 245);
  stroke(244, 143, 177);
  strokeWeight(2.2);
  rect(16, 16, 342, 182, 18);

  noStroke();
  fill(216, 90, 112);
  textAlign(LEFT, TOP);
  textSize(14.5);
  textStyle(BOLD);
  text(`集章打勾進度：${stampedCount} / 5 個章（每章答對 3 題）`, 28, 25);

  // 繪製 5 顆可愛集章打勾徽章與各超人答題進度
  STAMP_HERO_ORDER.forEach((item, idx) => {
    const bx = 46 + idx * 63;
    const by = 63;
    const isStamped = Boolean(stampedHeroes[item.id]);
    const count = heroCorrectCounts[item.id] || 0;

    if (isStamped) {
      fill(255, 138, 61);
      stroke(230, 105, 30);
      strokeWeight(2);
      ellipse(bx, by, 26, 26);

      stroke(255);
      strokeWeight(2.6);
      line(bx - 5, by, bx - 1, by + 4);
      line(bx - 1, by + 4, bx + 6, by - 4);
    } else {
      fill(255, 245, 235);
      stroke(255, 138, 61);
      strokeWeight(2);
      ellipse(bx, by, 26, 26);

      noStroke();
      fill(230, 105, 30);
      textSize(10);
      textStyle(BOLD);
      textAlign(CENTER, CENTER);
      text(`${count}/3`, bx, by);
    }

    noStroke();
    fill(93, 64, 55);
    textSize(10.5);
    textStyle(BOLD);
    textAlign(CENTER, TOP);
    text(item.shortName, bx, by + 15);
  });

  textAlign(LEFT, TOP);
  fill(109, 93, 87);
  textSize(11.5);
  textStyle(NORMAL);
  text(`• 靠近超人答對 3 題集 1 章（答錯需重答、集滿顯示前往下一個）`, 28, 111);
  text(`• 滑鼠左鍵點擊地面：角色自動走過去（不穿牆）`, 28, 131);
  text(`• 滑鼠左鍵按住拖曳：旋轉攝影機水平角度`, 28, 151);
  text(`• 滑鼠上下移動 / 滾輪：調整仰角與縮放（需重新整理重玩）`, 28, 171);

  if (threeCamera) {
    heroCharacters.forEach((hero) => {
      let hPos = new THREE.Vector3(hero.x, 2.35, hero.z);
      hPos.project(threeCamera);
      if (hPos.z < 1) {
        let sx = (hPos.x * 0.5 + 0.5) * width;
        let sy = (-hPos.y * 0.5 + 0.5) * height;
        let isStamped = Boolean(stampedHeroes[hero.id]);
        let count = heroCorrectCounts[hero.id] || 0;
        let tag = isStamped
          ? `${hero.name} ✓ 已完成`
          : `${hero.name}（${count}/3 題）`;

        textSize(12);
        textStyle(BOLD);
        let tw = textWidth(tag) + 18;
        fill(isStamped ? "#ff8a3d" : "#f07b7e");
        rectMode(CENTER);
        rect(sx, sy, tw, 22, 11);
        fill(255);
        textAlign(CENTER, CENTER);
        text(tag, sx, sy);
        rectMode(CORNER);
      }
    });

    if (playerMesh) {
      let headPos = new THREE.Vector3(playerPos.x, 2.05, playerPos.z);
      headPos.project(threeCamera);

      let screenX = (headPos.x * 0.5 + 0.5) * width;
      let screenY = (-headPos.y * 0.5 + 0.5) * height;

      textSize(13);
      textStyle(BOLD);
      let labelText = `${playerName}`;
      let boxW = textWidth(labelText) + 18;
      fill(93, 64, 55, 200);
      rectMode(CENTER);
      rect(screenX, screenY, boxW, 24, 12);
      fill(255, 236, 130);
      textAlign(CENTER, CENTER);
      text(labelText, screenX, screenY);
      rectMode(CORNER);
    }
  }
}

// 檢查座標 (x, z) 是否在任一板塊或橋樑的可走範圍內
function isInsideWalkableBounds(x, z) {
  const edgePad = 0.65;

  for (let i = 0; i < ISLANDS.length; i++) {
    const isl = ISLANDS[i];
    const minX = isl.x - isl.w / 2 + edgePad;
    const maxX = isl.x + isl.w / 2 - edgePad;
    const minZ = isl.z - isl.d / 2 + edgePad;
    const maxZ = isl.z + isl.d / 2 - edgePad;

    if (x >= minX && x <= maxX && z >= minZ && z <= maxZ) {
      return true;
    }
  }

  for (let j = 0; j < BRIDGES.length; j++) {
    const b = BRIDGES[j];
    const halfLen = b.length / 2 + 0.5;
    const halfWid = b.width / 2 - 0.45;

    if (b.horizontal) {
      if (Math.abs(x - b.x) <= halfLen && Math.abs(z - b.z) <= halfWid) {
        return true;
      }
    } else {
      if (Math.abs(x - b.x) <= halfWid && Math.abs(z - b.z) <= halfLen) {
        return true;
      }
    }
  }

  return false;
}

// 檢查特定位置 (x, z) 是否可通行（既在可走地面內，又不與建築物或超人碰撞）
function canWalkTo(x, z) {
  return isInsideWalkableBounds(x, z) && !collidesWithBuilding(x, z, 0.52);
}

// 處理玩家移動
function handlePlayerMovement() {
  if (!playerMesh || !playerRig) return;
  const moveSpeed = 0.14;
  let dx = 0;
  let dz = 0;

  if (keyIsDown(LEFT_ARROW) || keyIsDown(65)) { dx -= moveSpeed; playerTargetPos = null; }
  if (keyIsDown(RIGHT_ARROW) || keyIsDown(68)) { dx += moveSpeed; playerTargetPos = null; }
  if (keyIsDown(UP_ARROW) || keyIsDown(87)) { dz -= moveSpeed; playerTargetPos = null; }
  if (keyIsDown(DOWN_ARROW) || keyIsDown(83)) { dz += moveSpeed; playerTargetPos = null; }

  if (playerTargetPos) {
    const toTargetX = playerTargetPos.x - playerPos.x;
    const toTargetZ = playerTargetPos.z - playerPos.z;
    const dist = Math.hypot(toTargetX, toTargetZ);

    if (dist > 0.16) {
      dx = (toTargetX / dist) * moveSpeed;
      dz = (toTargetZ / dist) * moveSpeed;
    } else {
      playerPos.x = playerTargetPos.x;
      playerPos.z = playerTargetPos.z;
      playerTargetPos = null;
      if (targetMarkerMesh) targetMarkerMesh.visible = false;
    }
  } else if (targetMarkerMesh && targetMarkerMesh.visible) {
    targetMarkerMesh.visible = false;
  }

  let moved = false;

  if (dx !== 0 || dz !== 0) {
    playerMesh.rotation.y = Math.atan2(dx, dz);

    if (dx !== 0 && canWalkTo(playerPos.x + dx, playerPos.z)) {
      playerPos.x += dx;
      moved = true;
    }

    if (dz !== 0 && canWalkTo(playerPos.x, playerPos.z + dz)) {
      playerPos.z += dz;
      moved = true;
    }

    if (!moved && playerTargetPos) {
      playerTargetPos = null;
      if (targetMarkerMesh) targetMarkerMesh.visible = false;
    }
  }

  if (moved) {
    playerWalkPhase += 0.22;
    animateLimbs(playerRig, playerWalkPhase);
    playerMesh.position.set(playerPos.x, Math.abs(Math.sin(playerWalkPhase)) * 0.05, playerPos.z);
  } else {
    animateLimbs(playerRig, 0);
    playerMesh.position.set(playerPos.x, 0, playerPos.z);
  }
}

// 滑鼠上下移動：視角由 50 度到 20 度變化
function mouseMoved() {
  camPitchDeg = map(mouseY, 0, height, 50, 20, true);
  updateCameraTransform();
}

// 滑鼠左鍵按下：記錄起始位置
function mousePressed() {
  if (mouseButton === LEFT) {
    isDragging = true;
    dragMoved = false;
    prevMouseX = mouseX;
  }
}

// 滑鼠左鍵按住拖曳：旋轉攝影機水平角度並同步更新仰角
function mouseDragged() {
  if (isDragging && mouseButton === LEFT) {
    let deltaX = mouseX - prevMouseX;
    if (Math.abs(deltaX) > 2) {
      dragMoved = true;
    }
    camAngleH -= deltaX * 0.008;
    prevMouseX = mouseX;

    camPitchDeg = map(mouseY, 0, height, 50, 20, true);
    updateCameraTransform();
  }
}

// 滑鼠左鍵放開：若未拖曳旋轉視角且未點在 UI 卡片上，則移動玩家到點擊的位置上
function mouseReleased() {
  if (mouseButton === LEFT && !dragMoved && gameState === "PLAYING") {
    const infoPos = getInfoCardPos();
    const inLeftHud = mouseX < 366 && mouseY < 206;
    const inTopBanner =
      Object.keys(stampedHeroes).length >= STAMP_HERO_ORDER.length &&
      Math.abs(mouseX - width / 2) < 245 &&
      mouseY < 75;
    const inRightInfoCard =
      mouseX >= infoPos.x - 6 &&
      mouseX <= infoPos.x + INFO_CARD_W + 6 &&
      mouseY >= infoPos.y - 6 &&
      mouseY <= infoPos.y + INFO_CARD_H + 6;
    const inQuizCard =
      activeQuizHero !== null &&
      Math.abs(mouseX - width / 2) < 248 &&
      Math.abs(mouseY - height / 2) < 188;

    if (!inLeftHud && !inTopBanner && !inRightInfoCard && !inQuizCard) {
      setPlayerTargetFromScreenClick(mouseX, mouseY);
    }
  }
  isDragging = false;
  dragMoved = false;
}

// 滑鼠滾輪：調整 viewSize 縮放
function mouseWheel(event) {
  viewSize += event.delta * 0.015;
  viewSize = constrain(viewSize, 8, 48);
  updateCameraTransform();
  return false;
}

// 視窗大小改變時同步更新畫布大小
function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  resizeThreeScene(windowWidth, windowHeight);
}