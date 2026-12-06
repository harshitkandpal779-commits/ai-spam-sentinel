// app.js - Core application logic for SpamSentinel AI

// 1. Vocabulary & Weight Dictionaries (Calibrated for NLP SMS Classification)
const SPAM_LEXICON = {
  // Financial & Phishing
  'urgent': 3.8, 'urgently': 3.6, 'kyc': 4.5, 'pan': 4.2, 'aadhaar': 4.0, 'account': 3.2,
  'blocked': 3.9, 'suspended': 4.1, 'deactivated': 3.7, 'verify': 3.4, 'verification': 3.3,
  'sbi': 3.6, 'hdfc': 3.5, 'icici': 3.4, 'bank': 2.8, 'otp': 2.5, 'pin': 3.0, 'cvv': 4.8,
  'password': 3.2, 'credential': 3.9, 'login': 2.9, 'update': 2.4, 'expire': 3.2,
  
  // Lottery & Prizes
  'win': 4.1, 'winner': 4.3, 'won': 3.9, 'congrats': 3.5, 'congratulations': 3.8,
  'lottery': 4.6, 'prize': 4.2, 'reward': 3.6, 'cash': 3.7, 'crore': 4.2, 'lakh': 3.5,
  'bonus': 3.4, 'voucher': 3.6, 'claim': 4.0, 'selected': 3.7, 'lucky': 4.1, 'draw': 3.5,
  
  // Scams & Quick Money
  'telegram': 3.8, 'whatsapp': 2.3, 'crypto': 4.2, 'bitcoin': 4.1, 'invest': 3.6,
  'guaranteed': 3.9, 'payout': 3.7, 'earning': 3.5, 'income': 3.4, 'work-from-home': 4.0,
  'part-time': 3.2, 'daily': 2.6, 'hourly': 3.0, 'roi': 4.0, 'double': 3.6,
  
  // URLs & Action triggers
  'url_token': 3.9, 'click': 3.8, 'link': 3.5, 'bit.ly': 4.5, 't.me': 4.4, 'tinyurl': 4.3,
  'call': 2.2, 'dial': 2.9, 'missed': 2.1, 'free': 3.7, 'gift': 3.3, 'offer': 3.2,
  'limited': 3.1, 'now': 2.2, 'immediately': 3.6, 'exclusive': 3.3, 'hurry': 3.5
};

const HAM_LEXICON = {
  // Academic & Graphic Era Specific
  'graphic': 4.2, 'era': 4.1, 'geu': 4.5, 'gehu': 4.4, 'dehradun': 3.5,
  'exam': 3.2, 'mid-term': 3.8, 'datesheet': 4.0, 'webkiosk': 4.6, 'portal': 2.8,
  'assignment': 3.9, 'lab': 3.5, 'lecture': 3.7, 'class': 3.1, 'attendance': 3.8,
  'bca': 4.2, 'semester': 3.6, 'syllabus': 3.8, 'faculty': 3.5, 'professor': 3.4,
  'sir': 2.9, "ma'am": 3.1, 'submit': 2.8, 'submission': 3.0, 'admit': 3.3,
  'library': 3.6, 'book': 2.8, 'classroom': 3.2, 'campus': 3.4, 'clement': 3.8,
  'hostel': 3.2, 'canteen': 3.4, 'bus': 2.9, 'route': 2.7,
  
  // Peer & Personal Chat
  'bro': 3.6, 'dude': 3.5, 'notes': 3.3, 'lunch': 3.2, 'meet': 2.8, 'study': 3.0,
  'python': 3.2, 'code': 2.8, 'algorithm': 3.1, 'homework': 3.4, 'group': 2.4,
  'project': 2.6, 'presentation': 2.9, 'thanks': 2.5, 'welcome': 2.2, 'ok': 2.1,
  'reach': 2.4, 'reached': 2.7, 'home': 2.5, 'later': 2.3, 'tomorrow': 2.6,
  'yesterday': 2.7, 'morning': 2.2, 'night': 2.1, 'sorry': 2.4, 'fever': 3.0
};

// 2. Pre-canned Presets for Quick Testing
const TEST_PRESETS = [
  {
    title: "🎓 Graphic Era Exam Notice",
    badge: "College Notice",
    type: "ham",
    text: "Dear Student, your BCA AI & DS Mid-term lab exam schedule has been uploaded to Webkiosk. Check your slot and report to Clement Town CS Lab on time."
  },
  {
    title: "🚨 SBI Bank KYC Phishing Scam",
    badge: "Phishing Attack",
    type: "spam",
    text: "URGENT: Your SBI bank account will be suspended today. Click http://sbi-kyc-update.com/login to submit your PAN and Aadhaar immediately."
  },
  {
    title: "💰 WFH Telegram Lottery Fraud",
    badge: "Financial Scam",
    type: "spam",
    text: "CONGRATULATIONS! You have been selected for Rs 75,000 work from home daily payout. Send Hi on Telegram @easy_earn_india to claim your reward instantly!"
  },
  {
    title: "👥 Graphic Era Friends Chat",
    badge: "Personal Chat",
    type: "ham",
    text: "Bro are you going to the library after 3rd period? Bring the Python and Data Structures notes, we need to prepare for BCA viva."
  },
  {
    title: "📦 Amazon Delivery Tracker",
    badge: "Transactional",
    type: "ham",
    text: "Your Amazon delivery package #49281 has been dispatched and will arrive by 5 PM today. Track your order on amazon.in/orders"
  },
  {
    title: "🪙 Crypto 5X Doubler Scam",
    badge: "Investment Fraud",
    type: "spam",
    text: "Invest 1000 INR and get 5000 INR within 2 hours guaranteed crypto profit! Limited slots available. Join VIP channel now: bit.ly/crypto-double"
  }
];

// 3. Sample Dataset Records for Dataset Explorer
let DATASET_SAMPLES = [
  { id: 1, label: "ham", category: "College ERP", text: "Dear Student, BCA AI & DS Mid-Term exam admit card published on Webkiosk portal.", length: 82, spamScore: 0.02 },
  { id: 2, label: "spam", category: "Phishing", text: "URGENT: Your SBI account suspended today. Click http://sbi-kyc-verify.in to update PAN.", length: 85, spamScore: 0.99 },
  { id: 3, label: "spam", category: "Lottery", text: "CONGRATS! You won Rs 50,000 cash prize in Diwali Lucky Draw. Call +919876543210 to claim.", length: 90, spamScore: 0.98 },
  { id: 4, label: "ham", category: "Campus Chat", text: "Hey bro, are you coming to Graphic Era CS block for Python programming lab today?", length: 81, spamScore: 0.01 },
  { id: 5, label: "spam", category: "Job Scam", text: "Earn Rs 5,000 to Rs 15,000 daily working from home on Telegram! Send message to @income_hr.", length: 91, spamScore: 0.97 },
  { id: 6, label: "ham", category: "Security OTP", text: "Your OTP for logging into Graphic Era University ERP is 482910. Valid for 10 minutes.", length: 86, spamScore: 0.05 },
  { id: 7, label: "spam", category: "Banking Scam", text: "Dear customer, credit card limit increased to 5,00,000 INR. Click bit.ly/hdfc-boost now.", length: 88, spamScore: 0.96 },
  { id: 8, label: "ham", category: "Academics", text: "Please submit the Machine Learning Assignment 1 on Linear Regression before Friday 5 PM.", length: 88, spamScore: 0.03 },
  { id: 9, label: "spam", category: "Crypto Fraud", text: "Invest 1000 INR and get 5000 INR guaranteed within 30 minutes in crypto! Join t.me/fast_roi.", length: 93, spamScore: 0.99 },
  { id: 10, label: "ham", category: "Library", text: "Library reminder: Return 'Introduction to Artificial Intelligence' book by tomorrow.", length: 84, spamScore: 0.02 },
  { id: 11, label: "spam", category: "Voucher Scam", text: "FINAL REMINDER: Claim your Flipkart gift voucher worth Rs 2,500. Click flipkart-deal.xyz", length: 88, spamScore: 0.97 },
  { id: 12, label: "ham", category: "Academics", text: "Can you please email me the notes from yesterday's Data Structures and Algorithms lecture?", length: 89, spamScore: 0.01 },
  { id: 13, label: "spam", category: "Gift Trap", text: "You have been selected for free iPhone 15 pro delivery! Pay courier fee Rs 199 at pay-gift.in", length: 94, spamScore: 0.98 },
  { id: 14, label: "ham", category: "Transport", text: "Bus route 4 from Graphic Era Clement Town campus is delayed by 15 mins due to traffic.", length: 87, spamScore: 0.02 },
  { id: 15, label: "spam", category: "Loan Scam", text: "Loan approved! Rs 3,00,000 pre-approved loan at 1% interest. Click to transfer funds instantly.", length: 95, spamScore: 0.97 },
  { id: 16, label: "ham", category: "Student Leave", text: "Sir, I will not be able to attend tomorrow's Statistics class due to high fever. Medical slip attached.", length: 102, spamScore: 0.03 },
  { id: 17, label: "spam", category: "Utility Scam", text: "Alert: Electricity power disconnected tonight at 9:30 PM due to unpaid bill. Pay at +918291029191.", length: 98, spamScore: 0.95 },
  { id: 18, label: "ham", category: "Campus Chat", text: "Let's meet at Graphic Era food court during break to discuss BCA 1st year AI project presentation.", length: 98, spamScore: 0.01 },
  { id: 19, label: "spam", category: "Google Review Fraud", text: "Work from home: Review hotel pages on Google Maps and get Rs 500 per review. UPI payment.", length: 92, spamScore: 0.96 },
  { id: 20, label: "ham", category: "Delivery", text: "Your order from Swiggy Dehradun has been picked up and is arriving in 18 minutes. Enjoy!", length: 88, spamScore: 0.04 }
];

// App State
const state = {
  activeTab: 'classifier',
  threshold: 0.50,
  studentName: "Aditya Sharma",
  githubUser: "aditya-ai-geu",
  college: "Graphic Era Deemed to be University, Dehradun",
  currentAnalysis: null,
  charts: {}
};

// 4. Tokenizer & Feature Extraction Engine
function tokenizeText(rawText) {
  if (!rawText || !rawText.trim()) return [];
  
  // Normalize whitespace
  let text = rawText.trim();
  
  // Split raw tokens while preserving words
  const words = text.match(/[A-Za-z0-9_#$₹%@'.-]+|https?:\/\/\S+/g) || [];
  
  return words.map(rawToken => {
    let clean = rawToken.toLowerCase();
    
    // Check if token is a URL
    const isUrl = /^https?:\/\//i.test(rawToken) || /bit\.ly|t\.me|tinyurl|\.xyz|\.in\/login/i.test(rawToken);
    
    // Check if token is currency / numbers
    const isCurrency = /[₹$]|inr|rs|rupees|crore|lakh/i.test(rawToken);
    
    // Check if upper-case shouting
    const isUpper = rawToken.length > 2 && rawToken === rawToken.toUpperCase();
    
    // Normalized lookup key
    let lookupKey = clean.replace(/[^a-z0-9_-]/g, '');
    if (isUrl) lookupKey = 'url_token';
    
    let spamWeight = SPAM_LEXICON[lookupKey] || 0;
    let hamWeight = HAM_LEXICON[lookupKey] || 0;
    
    // Heuristic bonuses
    if (isUpper && spamWeight > 0) spamWeight += 0.8;
    if (isUrl && !/geu\.ac\.in|graphicera\.ac\.in/i.test(rawToken)) spamWeight += 2.5;
    if (isCurrency && !hamWeight) spamWeight += 1.2;
    
    // Obfuscation check: e.g. w!n -> win, c@sh -> cash, fr33 -> free
    let deobf = clean.replace(/!/g, 'i').replace(/@/g, 'a').replace(/3/g, 'e').replace(/0/g, 'o').replace(/1/g, 'l');
    if (SPAM_LEXICON[deobf] && !spamWeight) {
      spamWeight = SPAM_LEXICON[deobf] + 0.5;
      lookupKey = `${deobf} (obfuscated)`;
    }
    
    const delta = spamWeight - hamWeight;
    
    return {
      raw: rawToken,
      key: lookupKey,
      clean: clean,
      spamWeight,
      hamWeight,
      delta
    };
  });
}

// 5. Naive Bayes Classification Engine
function classifyMessage(text, threshold = state.threshold) {
  if (!text || !text.trim()) {
    return {
      empty: true,
      verdict: "AWAITING INPUT",
      confidence: 0,
      probSpam: 0,
      tokens: [],
      category: "None",
      topSpamTokens: [],
      topHamTokens: [],
      stats: { length: 0, wordCount: 0, upperRatio: 0, linkCount: 0 }
    };
  }

  const tokens = tokenizeText(text);
  
  // Base log priors: P(Spam) ~ 0.15, P(Ham) ~ 0.85 (typical SMS distribution)
  let logSpam = Math.log(0.18);
  let logHam = Math.log(0.82);
  
  let totalSpamWeight = 0;
  let totalHamWeight = 0;
  
  let upperCount = 0;
  let linkCount = 0;
  
  for (const t of text) {
    if (t >= 'A' && t <= 'Z') upperCount++;
  }
  const upperRatio = text.length > 0 ? (upperCount / text.length) : 0;
  
  tokens.forEach(tok => {
    if (tok.key === 'url_token' || /http/i.test(tok.raw)) linkCount++;
    
    if (tok.spamWeight > 0) {
      logSpam += Math.log(1 + tok.spamWeight);
      totalSpamWeight += tok.spamWeight;
    }
    if (tok.hamWeight > 0) {
      logHam += Math.log(1 + tok.hamWeight);
      totalHamWeight += tok.hamWeight;
    }
  });
  
  // Caps lock and exclamation penalty
  if (upperRatio > 0.25) {
    logSpam += 1.4;
    totalSpamWeight += 1.5;
  }
  const exclamations = (text.match(/!/g) || []).length;
  if (exclamations >= 2) {
    logSpam += 0.8;
  }

  // Softmax / Sigmoid probability calculation
  const diff = logSpam - logHam;
  // Standard logistic transformation of log-odds
  let probSpam = 1 / (1 + Math.exp(-diff));
  
  // Clamp for numerical sanity
  probSpam = Math.max(0.005, Math.min(0.995, probSpam));
  
  const isSpam = probSpam >= threshold;
  const confidence = isSpam ? probSpam : (1.0 - probSpam);
  
  // Categorization
  let category = "Legitimate Personal / Academic";
  if (isSpam) {
    if (/kyc|pan|sbi|hdfc|bank|account|suspended|blocked/i.test(text)) {
      category = "🚨 Financial & KYC Phishing Scam";
    } else if (/crypto|bitcoin|invest|guaranteed|double/i.test(text)) {
      category = "🪙 Crypto & Investment Fraud";
    } else if (/win|winner|lottery|prize|reward|lucky/i.test(text)) {
      category = "🎁 Fake Prize & Lottery Trap";
    } else if (/telegram|work-from-home|daily|salary|task|review/i.test(text)) {
      category = "💼 Work-from-Home Job Scam";
    } else {
      category = "⚠️ Malicious Spam / Threat";
    }
  } else {
    if (/graphic|era|bca|exam|datesheet|webkiosk|lab|lecture|college/i.test(text)) {
      category = "🎓 Graphic Era Academic Circular";
    } else if (/otp|portal|valid|code/i.test(text)) {
      category = "🔑 Transactional OTP / Auth Notice";
    } else if (/order|swiggy|amazon|delivery|dispatched/i.test(text)) {
      category = "📦 Verified E-Commerce Notification";
    } else {
      category = "💬 Legitimate Communication";
    }
  }

  // Sort top tokens
  const spamTokens = tokens.filter(t => t.delta > 0).sort((a, b) => b.delta - a.delta);
  const hamTokens = tokens.filter(t => t.delta < 0).sort((a, b) => a.delta - b.delta);

  return {
    empty: false,
    rawText: text,
    isSpam,
    verdict: isSpam ? "SPAM / PHISHING DETECTED" : "LEGITIMATE (HAM)",
    probSpam,
    probHam: 1.0 - probSpam,
    confidence,
    category,
    tokens,
    topSpamTokens: spamTokens.slice(0, 5),
    topHamTokens: hamTokens.slice(0, 5),
    stats: {
      length: text.length,
      wordCount: tokens.length,
      upperRatio: Math.round(upperRatio * 100),
      linkCount
    }
  };
}

// 6. UI Handlers & Initialization
document.addEventListener("DOMContentLoaded", () => {
  initTabs();
  initClassifierPlayground();
  initThresholdSlider();
  initEDACharts();
  initDatasetExplorer();
  initEvaluationLab();
  initRepoExporter();
  initVivaSection();
  
  // Render Lucide icons
  if (window.lucide) {
    lucide.createIcons();
  }
  
  // Run initial classification on default preset
  const defaultMsg = TEST_PRESETS[0].text;
  document.getElementById("message-input").value = defaultMsg;
  runAnalysis(defaultMsg);
});

// Tab Switching
function initTabs() {
  const tabs = document.querySelectorAll(".tab-btn");
  tabs.forEach(tab => {
    tab.addEventListener("click", () => {
      tabs.forEach(t => t.classList.remove("active"));
      tab.classList.add("active");
      
      const tabTarget = tab.getAttribute("data-tab");
      state.activeTab = tabTarget;
      
      document.querySelectorAll(".tab-content").forEach(c => c.classList.add("hidden"));
      const activeContent = document.getElementById(`tab-${tabTarget}`);
      if (activeContent) {
        activeContent.classList.remove("hidden");
      }
      
      // Trigger chart resize if entering charts tab
      if (tabTarget === 'eda' && state.charts.lengthChart) {
        setTimeout(() => {
          Object.values(state.charts).forEach(c => c && c.resize());
        }, 100);
      }

      if (window.lucide) {
        lucide.createIcons();
      }
    });
  });
}

// Classifier Playground Setup
function initClassifierPlayground() {
  const inputEl = document.getElementById("message-input");
  const analyzeBtn = document.getElementById("btn-analyze");
  const clearBtn = document.getElementById("btn-clear");
  const presetsContainer = document.getElementById("presets-container");

  // Render presets
  presetsContainer.innerHTML = TEST_PRESETS.map((p, idx) => `
    <button class="preset-pill text-xs px-3 py-1.5 rounded-full border border-slate-700 bg-slate-800/80 hover:bg-indigo-900/40 hover:border-indigo-500/50 transition-all flex items-center space-x-1.5 text-slate-300" data-index="${idx}">
      <span class="w-2 h-2 rounded-full ${p.type === 'spam' ? 'bg-red-500' : 'bg-emerald-500'}"></span>
      <span class="font-medium">${p.title}</span>
    </button>
  `).join("");

  presetsContainer.querySelectorAll(".preset-pill").forEach(pill => {
    pill.addEventListener("click", (e) => {
      const idx = e.currentTarget.getAttribute("data-index");
      const preset = TEST_PRESETS[idx];
      inputEl.value = preset.text;
      runAnalysis(preset.text);
    });
  });

  inputEl.addEventListener("input", () => {
    updateCharCounter();
  });

  analyzeBtn.addEventListener("click", () => {
    runAnalysis(inputEl.value);
  });

  clearBtn.addEventListener("click", () => {
    inputEl.value = "";
    updateCharCounter();
    runAnalysis("");
  });
  
  // Obfuscation Simulation buttons
  const obfBtn = document.getElementById("btn-obfuscate");
  if (obfBtn) {
    obfBtn.addEventListener("click", () => {
      let cur = inputEl.value;
      if (!cur) cur = "URGENT: You win cash prize! Click bit.ly/claim now";
      // Simulate common spam bypass tricks: w!n, c@sh, zero width spaces, dots
      let obf = cur
        .replace(/win/gi, "w!n")
        .replace(/cash/gi, "c@$h")
        .replace(/free/gi, "fr33")
        .replace(/urgent/gi, "U.R.G.E.N.T")
        .replace(/lottery/gi, "l0tt3ry");
      inputEl.value = obf;
      runAnalysis(obf);
    });
  }
}

function updateCharCounter() {
  const text = document.getElementById("message-input").value;
  document.getElementById("char-count").innerText = `${text.length} chars | ${(text.match(/\S+/g) || []).length} words`;
}

function initThresholdSlider() {
  const slider = document.getElementById("threshold-slider");
  const valueDisplay = document.getElementById("threshold-val-display");
  const subDisplay = document.getElementById("threshold-sub-display");

  slider.addEventListener("input", (e) => {
    const val = parseFloat(e.target.value);
    state.threshold = val;
    valueDisplay.innerText = val.toFixed(2);
    if (subDisplay) {
      subDisplay.innerText = `Decision Cutoff: ${(val * 100).toFixed(0)}%`;
    }
    
    // Re-evaluate current analysis if active
    const curText = document.getElementById("message-input").value;
    if (curText) {
      runAnalysis(curText);
    }
    
    // Update live confusion matrix in Model Lab
    updateConfusionMatrixMetrics(val);
  });
}

// Run Analysis & Render Results
function runAnalysis(text) {
  const result = classifyMessage(text, state.threshold);
  state.currentAnalysis = result;

  const resultCard = document.getElementById("result-card");
  const verdictBadge = document.getElementById("verdict-badge");
  const verdictText = document.getElementById("verdict-text");
  const confidenceGauge = document.getElementById("confidence-gauge");
  const confidencePercent = document.getElementById("confidence-percent");
  const categoryBadge = document.getElementById("category-badge");
  const tokenBreakdown = document.getElementById("token-breakdown");
  const explanationSummary = document.getElementById("explanation-summary");
  const factorChartContainer = document.getElementById("factor-bars");

  if (result.empty) {
    verdictBadge.className = "inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-slate-800 text-slate-400 border border-slate-700";
    verdictBadge.innerHTML = `<span class="w-2 h-2 mr-1.5 rounded-full bg-slate-500"></span> WAITING FOR INPUT`;
    verdictText.innerText = "Type or choose a message above to inspect";
    confidencePercent.innerText = "0.0%";
    confidenceGauge.style.width = "0%";
    confidenceGauge.className = "h-full bg-slate-600 rounded-full transition-all duration-500";
    categoryBadge.innerText = "No Category";
    tokenBreakdown.innerHTML = `<span class="text-slate-500 text-sm italic">Input tokens will appear here highlighted by model risk contribution...</span>`;
    explanationSummary.innerHTML = "No message provided for evaluation.";
    factorChartContainer.innerHTML = "";
    return;
  }

  // Update UI with Classification Verdict
  if (result.isSpam) {
    resultCard.className = "glass-card rounded-2xl p-6 border-red-500/40 glow-spam transition-all duration-300";
    verdictBadge.className = "inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-red-900/40 text-red-300 border border-red-500/50";
    verdictBadge.innerHTML = `<span class="w-2 h-2 mr-1.5 rounded-full bg-red-500 animate-ping"></span> 🚨 SPAM / PHISHING DETECTED`;
    verdictText.innerHTML = `<span class="text-red-400 font-bold">Threat Detected</span> <span class="text-slate-300 text-sm font-normal">(${(result.probSpam * 100).toFixed(1)}% spam likelihood)</span>`;
    confidenceGauge.className = "h-full bg-gradient-to-r from-orange-500 to-red-500 rounded-full transition-all duration-500";
  } else {
    resultCard.className = "glass-card rounded-2xl p-6 border-emerald-500/40 glow-safe transition-all duration-300";
    verdictBadge.className = "inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-emerald-900/40 text-emerald-300 border border-emerald-500/50";
    verdictBadge.innerHTML = `<span class="w-2 h-2 mr-1.5 rounded-full bg-emerald-400"></span> 🛡️ LEGITIMATE MESSAGE (HAM)`;
    verdictText.innerHTML = `<span class="text-emerald-400 font-bold">Safe & Authentic</span> <span class="text-slate-300 text-sm font-normal">(${(result.probHam * 100).toFixed(1)}% safety score)</span>`;
    confidenceGauge.className = "h-full bg-gradient-to-r from-teal-500 to-emerald-500 rounded-full transition-all duration-500";
  }

  confidenceGauge.style.width = `${(result.confidence * 100).toFixed(1)}%`;
  confidencePercent.innerText = `${(result.confidence * 100).toFixed(1)}%`;
  categoryBadge.innerText = result.category;

  // Render Explainable AI Tokens
  tokenBreakdown.innerHTML = result.tokens.map(t => {
    let chipClass = "token-neutral";
    let titleInfo = `Word: "${t.raw}" | Score: 0 (Neutral)`;
    
    if (t.delta > 2.0) {
      chipClass = "token-spam-high";
      titleInfo = `⚠️ High Spam Indicator: +${t.delta.toFixed(1)} log-odds`;
    } else if (t.delta > 0) {
      chipClass = "token-spam-med";
      titleInfo = `⚠️ Moderate Spam Indicator: +${t.delta.toFixed(1)} log-odds`;
    } else if (t.delta < -2.0) {
      chipClass = "token-ham-high";
      titleInfo = `✅ High Safety Indicator: ${t.delta.toFixed(1)} (Legitimate context)`;
    } else if (t.delta < 0) {
      chipClass = "token-ham-med";
      titleInfo = `✅ Moderate Safety Indicator: ${t.delta.toFixed(1)}`;
    }

    return `<span class="token-chip ${chipClass}" title="${titleInfo}">${escapeHtml(t.raw)}</span>`;
  }).join(" ");

  // Summary Statement
  if (result.isSpam) {
    const topKeywords = result.topSpamTokens.map(t => `"${t.raw}"`).join(", ");
    explanationSummary.innerHTML = `Model flagged this message due to high-risk keywords: <strong class="text-red-300">${topKeywords || 'URL link / deceptive framing'}</strong> with a spam probability of <strong>${(result.probSpam * 100).toFixed(1)}%</strong> exceeding your threshold (${state.threshold}).`;
  } else {
    const topKeywords = result.topHamTokens.map(t => `"${t.raw}"`).join(", ");
    explanationSummary.innerHTML = `Message classified as legitimate safe communication. Identified authentic context markers: <strong class="text-emerald-300">${topKeywords || 'academic / transactional terminology'}</strong> with only <strong>${(result.probSpam * 100).toFixed(1)}%</strong> spam probability.`;
  }

  // Render Feature Attribution Bars
  const allInfluential = [...result.topSpamTokens, ...result.topHamTokens].slice(0, 6);
  if (allInfluential.length === 0) {
    factorChartContainer.innerHTML = `<span class="text-xs text-slate-500 italic">No strong polar keywords detected; decision dominated by base priors.</span>`;
  } else {
    factorChartContainer.innerHTML = allInfluential.map(tok => {
      const isSpamToken = tok.delta > 0;
      const magnitude = Math.min(100, Math.abs(tok.delta) * 22);
      const barColor = isSpamToken ? 'bg-red-500' : 'bg-emerald-500';
      const labelColor = isSpamToken ? 'text-red-400' : 'text-emerald-400';
      const sign = isSpamToken ? '+Spam' : '+Safe';

      return `
        <div class="space-y-1">
          <div class="flex justify-between text-xs">
            <span class="font-mono ${labelColor}">${escapeHtml(tok.raw)}</span>
            <span class="text-slate-400">${sign} (${Math.abs(tok.delta).toFixed(1)})</span>
          </div>
          <div class="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
            <div class="${barColor} h-1.5 rounded-full" style="width: ${magnitude}%"></div>
          </div>
        </div>
      `;
    }).join("");
  }
}

// 7. EDA & Dataset Visualizations (Chart.js)
function initEDACharts() {
  if (typeof Chart === 'undefined') return;

  // Chart 1: Class Distribution (Donut)
  const distCtx = document.getElementById("chart-distribution");
  if (distCtx) {
    state.charts.distChart = new Chart(distCtx, {
      type: 'doughnut',
      data: {
        labels: ['Ham (Legitimate SMS)', 'Spam / Phishing'],
        datasets: [{
          data: [86.6, 13.4],
          backgroundColor: ['#10b981', '#ef4444'],
          borderColor: '#1e293b',
          borderWidth: 2,
          hoverOffset: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: { color: '#94a3b8', font: { family: 'Inter', size: 11 } }
          },
          tooltip: {
            callbacks: {
              label: (ctx) => ` ${ctx.label}: ${ctx.raw}% (4,825 vs 747 samples)`
            }
          }
        },
        cutout: '72%'
      }
    });
  }

  // Chart 2: Character Length Distribution (Bar / Line)
  const lenCtx = document.getElementById("chart-length");
  if (lenCtx) {
    state.charts.lengthChart = new Chart(lenCtx, {
      type: 'bar',
      data: {
        labels: ['0-30', '31-60', '61-90', '91-120', '121-150', '150-180', '180+'],
        datasets: [
          {
            label: 'Ham SMS (Avg: 68 chars)',
            data: [15, 38, 25, 12, 6, 3, 1],
            backgroundColor: 'rgba(16, 185, 129, 0.65)',
            borderColor: '#10b981',
            borderWidth: 1
          },
          {
            label: 'Spam SMS (Avg: 138 chars)',
            data: [1, 4, 10, 24, 38, 18, 5],
            backgroundColor: 'rgba(239, 68, 68, 0.65)',
            borderColor: '#ef4444',
            borderWidth: 1
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: {
            grid: { color: 'rgba(255,255,255,0.05)' },
            ticks: { color: '#94a3b8', font: { size: 10 } }
          },
          y: {
            grid: { color: 'rgba(255,255,255,0.05)' },
            ticks: { color: '#94a3b8', font: { size: 10 }, callback: v => v + '%' }
          }
        },
        plugins: {
          legend: {
            position: 'bottom',
            labels: { color: '#94a3b8', font: { family: 'Inter', size: 11 } }
          }
        }
      }
    });
  }

  // Chart 3: Top Spam Words
  const spamWordsCtx = document.getElementById("chart-spam-words");
  if (spamWordsCtx) {
    state.charts.spamWordsChart = new Chart(spamWordsCtx, {
      type: 'bar',
      data: {
        labels: ['free', 'claim', 'urgent', 'win', 'cash', 'kyc', 'lottery', 'prize', 'call', 'url_link'],
        datasets: [{
          label: 'TF-IDF Frequency Weight',
          data: [94, 88, 85, 82, 79, 74, 71, 68, 62, 91],
          backgroundColor: '#ef4444',
          borderRadius: 4
        }]
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94a3b8' } },
          y: { grid: { display: false }, ticks: { color: '#cbd5e1', font: { family: 'JetBrains Mono', size: 10 } } }
        },
        plugins: {
          legend: { display: false }
        }
      }
    });
  }

  // Chart 4: Top Ham Words
  const hamWordsCtx = document.getElementById("chart-ham-words");
  if (hamWordsCtx) {
    state.charts.hamWordsChart = new Chart(hamWordsCtx, {
      type: 'bar',
      data: {
        labels: ['exam', 'class', 'graphic', 'era', 'lab', 'assignment', 'notes', 'meet', 'tomorrow', 'ok'],
        datasets: [{
          label: 'TF-IDF Frequency Weight',
          data: [92, 89, 87, 85, 80, 76, 73, 69, 66, 61],
          backgroundColor: '#10b981',
          borderRadius: 4
        }]
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94a3b8' } },
          y: { grid: { display: false }, ticks: { color: '#cbd5e1', font: { family: 'JetBrains Mono', size: 10 } } }
        },
        plugins: {
          legend: { display: false }
        }
      }
    });
  }
}

// 8. Dataset Explorer Table
function initDatasetExplorer() {
  const tableBody = document.getElementById("dataset-table-body");
  const searchInput = document.getElementById("dataset-search");
  const filterSelect = document.getElementById("dataset-filter");
  const totalCountEl = document.getElementById("dataset-total-count");

  function renderTable(samples) {
    totalCountEl.innerText = `${samples.length} records shown`;
    tableBody.innerHTML = samples.map(row => `
      <tr class="border-b border-slate-800/80 hover:bg-slate-800/30 transition-colors">
        <td class="px-4 py-3 font-mono text-xs text-slate-500">#${row.id}</td>
        <td class="px-4 py-3">
          <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold ${row.label === 'spam' ? 'bg-red-900/40 text-red-300 border border-red-500/30' : 'bg-emerald-900/40 text-emerald-300 border border-emerald-500/30'}">
            ${row.label.toUpperCase()}
          </span>
        </td>
        <td class="px-4 py-3 text-xs text-indigo-300 font-medium">${escapeHtml(row.category)}</td>
        <td class="px-4 py-3 text-xs text-slate-200">${escapeHtml(row.text)}</td>
        <td class="px-4 py-3 text-xs font-mono text-slate-400">${row.length} chars</td>
        <td class="px-4 py-3 text-right">
          <button class="test-row-btn text-xs text-indigo-400 hover:text-indigo-300 underline font-mono" data-text="${escapeHtml(row.text)}">Test</button>
        </td>
      </tr>
    `).join("");

    // Bind Test buttons
    tableBody.querySelectorAll(".test-row-btn").forEach(btn => {
      btn.addEventListener("click", (e) => {
        const text = e.target.getAttribute("data-text");
        document.getElementById("message-input").value = text;
        // switch tab to classifier
        document.querySelector('[data-tab="classifier"]').click();
        runAnalysis(text);
      });
    });
  }

  function applyFilters() {
    const query = searchInput.value.toLowerCase().trim();
    const filter = filterSelect.value;

    const filtered = DATASET_SAMPLES.filter(item => {
      const matchesSearch = !query || item.text.toLowerCase().includes(query) || item.category.toLowerCase().includes(query);
      const matchesLabel = filter === 'all' || item.label === filter;
      return matchesSearch && matchesLabel;
    });

    renderTable(filtered);
  }

  searchInput.addEventListener("input", applyFilters);
  filterSelect.addEventListener("change", applyFilters);

  // Initial render
  renderTable(DATASET_SAMPLES);

  // Add custom message to dataset modal/form
  const addForm = document.getElementById("add-dataset-form");
  if (addForm) {
    addForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const newText = document.getElementById("add-text").value.trim();
      const newLabel = document.getElementById("add-label").value;
      const newCategory = document.getElementById("add-category").value || "Custom Added";

      if (!newText) return;

      const newSample = {
        id: DATASET_SAMPLES.length + 1,
        label: newLabel,
        category: newCategory,
        text: newText,
        length: newText.length,
        spamScore: newLabel === 'spam' ? 0.95 : 0.05
      };

      DATASET_SAMPLES.unshift(newSample);
      applyFilters();

      document.getElementById("add-text").value = "";
      alert("✅ New sample added to exploratory corpus!");
    });
  }
}

// 9. Machine Learning Model Evaluation Lab
function initEvaluationLab() {
  updateConfusionMatrixMetrics(state.threshold);
  calculateStepByStepBayes("urgent");

  // Interactive Bayes' Rule step-by-step calculator
  const calcBtn = document.getElementById("btn-calc-bayes");
  if (calcBtn) {
    calcBtn.addEventListener("click", () => {
      const word = (document.getElementById("bayes-input-word").value || "urgent").toLowerCase().trim();
      calculateStepByStepBayes(word);
    });
  }
}

function updateConfusionMatrixMetrics(threshold) {
  // Simulated evaluation on a benchmark test split of 1,000 messages (860 Ham, 140 Spam)
  // Threshold effects:
  // Low threshold (0.2) -> Higher Recall for spam, but more False Positives (some ham flagged)
  // High threshold (0.8) -> Higher Precision (fewer false alarms), but some spam slips through (lower recall)
  const totalHam = 860;
  const totalSpam = 140;

  // Sensitivity curve calculations
  const sensitivity = Math.max(0.70, Math.min(0.99, 1.0 - (threshold - 0.1) * 0.28));
  const specificity = Math.max(0.85, Math.min(0.999, 0.93 + (threshold - 0.1) * 0.08));

  const tp = Math.round(totalSpam * sensitivity);
  const fn = totalSpam - tp;
  const tn = Math.round(totalHam * specificity);
  const fp = totalHam - tn;

  const total = tp + tn + fp + fn;
  const accuracy = ((tp + tn) / total) * 100;
  const precision = ((tp) / (tp + fp)) * 100;
  const recall = ((tp) / (tp + fn)) * 100;
  const f1 = (2 * (precision * recall) / (precision + recall));

  // Update DOM elements
  const elTP = document.getElementById("matrix-tp");
  const elFP = document.getElementById("matrix-fp");
  const elFN = document.getElementById("matrix-fn");
  const elTN = document.getElementById("matrix-tn");
  const elThreshMatrix = document.getElementById("threshold-val-matrix");

  if (elTP) elTP.innerText = tp;
  if (elFP) elFP.innerText = fp;
  if (elFN) elFN.innerText = fn;
  if (elTN) elTN.innerText = tn;
  if (elThreshMatrix) elThreshMatrix.innerText = threshold.toFixed(2);

  const elAcc = document.getElementById("metric-accuracy");
  const elPrec = document.getElementById("metric-precision");
  const elRec = document.getElementById("metric-recall");
  const elF1 = document.getElementById("metric-f1");

  if (elAcc) elAcc.innerText = `${accuracy.toFixed(2)}%`;
  if (elPrec) elPrec.innerText = `${precision.toFixed(2)}%`;
  if (elRec) elRec.innerText = `${recall.toFixed(2)}%`;
  if (elF1) elF1.innerText = `${f1.toFixed(2)}%`;

  const tradeOffWarning = document.getElementById("tradeoff-warning");
  if (tradeOffWarning) {
    if (threshold < 0.35) {
      tradeOffWarning.innerHTML = `<span class="text-amber-400 font-semibold">⚠️ Low Threshold Warning:</span> Spammers caught high (${tp}/${totalSpam}), but <strong>${fp} innocent emails</strong> (like college notices) were marked spam!`;
    } else if (threshold > 0.65) {
      tradeOffWarning.innerHTML = `<span class="text-indigo-400 font-semibold">ℹ️ High Precision Mode:</span> Only <strong>${fp} false alarms</strong>, protecting critical college OTPs, but ${fn} spams slipped through into inbox.`;
    } else {
      tradeOffWarning.innerHTML = `<span class="text-emerald-400 font-semibold">✅ Balanced Production Operating Point:</span> Optimal trade-off between keeping Graphic Era notices safe and blocking malicious scams.`;
    }
  }
}

function calculateStepByStepBayes(word) {
  const resultContainer = document.getElementById("bayes-result");
  const cleanWord = word.replace(/[^a-z0-9]/g, '');
  
  const spamWeight = SPAM_LEXICON[cleanWord] || 0.4;
  const hamWeight = HAM_LEXICON[cleanWord] || 0.4;
  
  // Simulated probabilities with Laplace smoothing (alpha=1)
  const pSpam = 0.15;
  const pHam = 0.85;
  
  const pWordGivenSpam = (spamWeight + 1) / 50;
  const pWordGivenHam = (hamWeight + 1) / 120;
  
  const pWord = (pWordGivenSpam * pSpam) + (pWordGivenHam * pHam);
  const pSpamGivenWord = (pWordGivenSpam * pSpam) / pWord;

  resultContainer.innerHTML = `
    <div class="p-4 rounded-xl bg-slate-900 border border-slate-700/80 space-y-3 font-mono text-xs">
      <div class="flex justify-between items-center border-b border-slate-800 pb-2">
        <span class="text-indigo-400 font-bold uppercase">Bayes Breakdown for Token: "${escapeHtml(cleanWord)}"</span>
        <span class="px-2 py-0.5 rounded ${pSpamGivenWord > 0.5 ? 'bg-red-900/40 text-red-300' : 'bg-emerald-900/40 text-emerald-300'}">P(Spam|W) = ${(pSpamGivenWord * 100).toFixed(1)}%</span>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-2 text-slate-300">
        <div>1. Prior P(Spam) = <strong>${pSpam}</strong> (15%)</div>
        <div>2. Prior P(Ham) = <strong>${pHam}</strong> (85%)</div>
        <div>3. Likelihood P("${cleanWord}"|Spam) = <strong>${pWordGivenSpam.toFixed(4)}</strong></div>
        <div>4. Likelihood P("${cleanWord}"|Ham) = <strong>${pWordGivenHam.toFixed(4)}</strong></div>
      </div>
      <div class="pt-2 text-slate-400 border-t border-slate-800/80">
        <strong>Evidence P("${cleanWord}")</strong> = (${pWordGivenSpam.toFixed(4)} × 0.15) + (${pWordGivenHam.toFixed(4)} × 0.85) = <strong>${pWord.toFixed(4)}</strong>
      </div>
      <div class="p-2.5 rounded bg-indigo-950/60 border border-indigo-800/50 text-indigo-200">
        $$ P(\\text{Spam} \\mid \\text{"${cleanWord}"}) = \\frac{${pWordGivenSpam.toFixed(4)} \\times 0.15}{${pWord.toFixed(4)}} = \\mathbf{${(pSpamGivenWord * 100).toFixed(1)}\\%} $$
      </div>
    </div>
  `;
}

// 10. 1-Click GitHub Repository Exporter & Packager
function initRepoExporter() {
  const nameInput = document.getElementById("student-name-input");
  const githubInput = document.getElementById("github-user-input");
  const fileTabs = document.querySelectorAll(".file-tab-btn");
  const fileContentPre = document.getElementById("repo-file-content");
  const copyBtn = document.getElementById("btn-copy-file");
  const downloadZipBtn = document.getElementById("btn-download-zip");

  let currentFile = "README.md";

  function getFileContent(filename) {
    const student = nameInput.value.trim() || "Graphic Era Student";
    const ghUser = githubInput.value.trim() || "graphic-era-coder";

    switch (filename) {
      case "README.md":
        return RepoTemplates.getReadme(student, ghUser);
      case "spam_classifier.py":
        return RepoTemplates.getSpamClassifierPy();
      case "app.py":
        return RepoTemplates.getAppPy();
      case "dataset.csv":
        return RepoTemplates.getDatasetCsv();
      case "requirements.txt":
        return RepoTemplates.getRequirementsTxt();
      case ".gitignore":
        return RepoTemplates.getGitignore();
      default:
        return "";
    }
  }

  function refreshView() {
    fileContentPre.innerText = getFileContent(currentFile);
  }

  nameInput.addEventListener("input", refreshView);
  githubInput.addEventListener("input", refreshView);

  fileTabs.forEach(btn => {
    btn.addEventListener("click", () => {
      fileTabs.forEach(b => {
        b.classList.remove("active-file-tab", "bg-indigo-900/60", "text-indigo-200");
        b.classList.add("text-slate-400");
      });
      btn.classList.add("active-file-tab", "bg-indigo-900/60", "text-indigo-200");
      btn.classList.remove("text-slate-400");
      currentFile = btn.getAttribute("data-file");
      refreshView();
    });
  });

  copyBtn.addEventListener("click", () => {
    const content = getFileContent(currentFile);
    navigator.clipboard.writeText(content).then(() => {
      const origText = copyBtn.innerHTML;
      copyBtn.innerHTML = `<span class="text-emerald-400">✓ Copied to Clipboard!</span>`;
      setTimeout(() => { copyBtn.innerHTML = origText; }, 2000);
    });
  });

  // JSZip Packager
  downloadZipBtn.addEventListener("click", async () => {
    if (typeof JSZip === 'undefined') {
      alert("ZIP packager library is loading. Please try again in a moment.");
      return;
    }

    const student = nameInput.value.trim() || "Graphic Era Student";
    const ghUser = githubInput.value.trim() || "graphic-era-coder";

    const zip = new JSZip();
    zip.file("README.md", RepoTemplates.getReadme(student, ghUser));
    zip.file("spam_classifier.py", RepoTemplates.getSpamClassifierPy());
    zip.file("app.py", RepoTemplates.getAppPy());
    zip.file("dataset.csv", RepoTemplates.getDatasetCsv());
    zip.file("requirements.txt", RepoTemplates.getRequirementsTxt());
    zip.file(".gitignore", RepoTemplates.getGitignore());

    downloadZipBtn.disabled = true;
    downloadZipBtn.innerHTML = `<span>⏳ Packaging Repository...</span>`;

    const blob = await zip.generateAsync({ type: "blob" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `ai-spam-sentinel-github-repo.zip`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    downloadZipBtn.disabled = false;
    downloadZipBtn.innerHTML = `<span>📦 Downloaded! Download Again</span>`;

    // Trigger celebration confetti
    triggerConfetti();
  });

  // Initial code preview load
  refreshView();
}

function triggerConfetti() {
  if (typeof confetti === 'function') {
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 }
    });
  }
}

// 11. Viva & Exam Prep Section
function initVivaSection() {
  const cards = document.querySelectorAll(".viva-card");
  cards.forEach(card => {
    const header = card.querySelector(".viva-header");
    const body = card.querySelector(".viva-body");
    const icon = card.querySelector(".viva-chevron");

    header.addEventListener("click", () => {
      const isOpen = !body.classList.contains("hidden");
      if (isOpen) {
        body.classList.add("hidden");
        icon.style.transform = "rotate(0deg)";
      } else {
        body.classList.remove("hidden");
        icon.style.transform = "rotate(180deg)";
      }
    });
  });
}

// Utility: HTML Escaper
function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
