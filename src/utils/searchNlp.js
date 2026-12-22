// Lightweight, deterministic client-side NLP search & autocomplete engine.
// Handles EN / MR / HI / Hinglish synonyms, crop-to-input intents, prefix matching,
// stopword stripping, and Levenshtein typo correction with zero external API calls.

const STOP_WORDS = new Set([
  'for', 'in', 'on', 'of', 'to', 'the', 'a', 'an', 'and', 'or', 'with', 'near',
  'best', 'good', 'cheap', 'top', 'need', 'want', 'buy', 'show', 'me', 'find',
  'get', 'give', 'please', 'pack', 'size', 'price', 'online', 'ke', 'ki', 'ka',
  'ko', 'se', 'me', 'mein', 'liye', 'wala', 'chahiye', 'de', 'do', 'sathi', 'pahije',
  'आहे', 'साठी', 'पाहिजे', 'द्या', 'के', 'की', 'का', 'को', 'चाहिए', 'में', 'लिए',
]);

// Each group maps everyday farmer terms (EN / Hinglish / MR / HI) to canonical terms
// found in our catalog names, descriptions, usage guides, and specs.
const SYNONYM_GROUPS = [
  ['fertilizer', 'fertilizers', 'fertiliser', 'khat', 'khad', 'खत', 'खते', 'खाद', 'उर्वरक'],
  ['npk', '19:19:19', '191919', 'water soluble', 'drip', 'ठिबक', 'smartek', 'mahadhan'],
  ['urea', 'nitrogen', 'युरिया', 'यूरिया', 'नायट्रोजन', 'नत्र', 'nano'],
  ['dap', 'phosphate', 'phosphorus', 'डीएपी', 'डी.ए.पी', 'स्फुरद', 'basal', 'gromor'],
  ['boron', 'बोरॉन', 'बोरोन', 'bortrac', 'flower drop', 'cracking', 'गळ', 'तडकणे', 'फळ'],
  ['micronutrient', 'micronutrients', 'zinc', 'iron', 'chelated', 'agromin', 'nutrition', 'nutrient', 'सूक्ष्म', 'अन्नद्रव्ये', 'पोषक', 'झिंक'],
  ['medicine', 'medicines', 'दवा', 'दवाई', 'दवाइयाँ', 'औषध', 'औषधे', 'dawa', 'dawai', 'aushadh', 'spray', 'फवारणी', 'छिड़काव'],
  ['insecticide', 'pesticide', 'pesticides', 'keeda', 'kida', 'kide', 'kitaknashak', 'kitnashak', 'कीटक', 'कीटकनाशक', 'कीट', 'कीटनाशक', 'अळी', 'ali', 'worm', 'bollworm', 'borer', 'pest', 'coragen', 'कोराजेन', 'कोराजन'],
  ['fungicide', 'fungus', 'burshi', 'burshinashak', 'phaphund', 'बुरशी', 'बुरशीनाशक', 'फफूंद', 'फफूंदनाशक', 'blight', 'mildew', 'rot', 'wilt', 'leaf spot', 'karpa', 'करपा', 'nativo', 'bavistin', 'नेटिव्हो', 'नेटिवो', 'बाविस्टीन', 'बाविस्टिन'],
  ['herbicide', 'weed', 'weeds', 'weedicide', 'tan', 'tannashak', 'kharpatwar', 'grass', 'gavat', 'तण', 'तणनाशक', 'गवत', 'खरपतवार', 'घास', 'roundup', 'glyphosate', 'राउंडअप'],
  ['seed', 'seeds', 'biyane', 'biya', 'beej', 'bij', 'बियाणे', 'बिया', 'बीज', 'hybrid', 'संकरित', 'हाइब्रिड', 'germination', 'उगवण'],
  ['onion', 'kanda', 'pyaj', 'pyaz', 'कांदा', 'प्याज', 'bhima', 'भीमा'],
  ['tomato', 'tamatar', 'टोमॅटो', 'टमाटर', 'abhinav', 'अभिनव'],
  ['cotton', 'kapus', 'kapas', 'कापूस', 'कपास', 'bt', 'bg-ii', 'bg2', 'bahubali', 'बाहुबली'],
  ['soybean', 'soyabean', 'soya', 'सोयाबीन', 'js-335', 'js335'],
  ['grape', 'grapes', 'draksha', 'angoor', 'द्राक्ष', 'अंगूर'],
  ['sugarcane', 'ganna', 'ऊस', 'गन्ना'],
  ['chilli', 'chili', 'mirchi', 'मिरची', 'मिर्च'],
  ['pomegranate', 'dalimb', 'anar', 'डाळिंब', 'अनार'],
  ['wheat', 'gahu', 'gehu', 'गहू', 'गेहूं'],
  ['paddy', 'rice', 'bhat', 'dhan', 'भात', 'धान'],
  ['banana', 'keli', 'kela', 'केळी', 'केला'],
  ['mango', 'amba', 'aam', 'आंबा', 'आम'],
  ['growth', 'booster', 'tonic', 'वाढ', 'वृद्धि', 'टॉनिक'],
  ['root', 'roots', 'मूळ', 'जड़'],
  ['flower', 'flowering', 'phool', 'ful', 'फूल', 'फुले'],
];

// Clean, normal e-commerce vocabulary used for spelling correction ("Showing results for ...")
const SPELL_VOCAB = [
  'fertilizer', 'fertilizers', 'npk', 'mahadhan', 'smartek', 'iffco', 'nano', 'urea',
  'dap', 'coromandel', 'gromor', 'boron', 'yara', 'bortrac', 'micronutrient', 'aries',
  'agromin', 'zinc', 'insecticide', 'pesticide', 'coragen', 'fmc', 'bollworm', 'borer',
  'fungicide', 'nativo', 'bayer', 'bavistin', 'carbendazim', 'crystal', 'fungus',
  'herbicide', 'roundup', 'glyphosate', 'weed', 'seeds', 'seed', 'tomato', 'syngenta',
  'abhinav', 'cotton', 'mahyco', 'bahubali', 'onion', 'nirmal', 'bhima', 'soybean',
  'eagle', 'kanda', 'tamatar', 'kapus', 'kapas', 'khat', 'khad', 'beej', 'biyane',
  'keeda', 'burshi', 'tan', 'dawa', 'dawai', 'grapes', 'sugarcane', 'chilli', 'pomegranate',
];

const CURATED_SUGGESTIONS = [
  { term: 'npk 19:19:19', label: { en: 'NPK 19:19:19 fertilizer', mr: 'NPK 19:19:19 खत', hi: 'NPK 19:19:19 खाद' }, match: ['npk', 'fertilizer', 'khat', 'drip', '19'] },
  { term: 'nano urea', label: { en: 'Nano Urea liquid', mr: 'नॅनो युरिया लिक्विड', hi: 'नैनो यूरिया लिक्विड' }, match: ['urea', 'nano', 'iffco', 'nitrogen', 'युरिया', 'यूरिया'] },
  { term: 'dap', label: { en: 'DAP 18-46-0 fertilizer', mr: 'डीएपी 18-46-0 खत', hi: 'डीएपी 18-46-0 खाद' }, match: ['dap', 'phosphate', 'basal', 'gromor', 'डीएपी'] },
  { term: 'boron', label: { en: 'Liquid boron for flowering', mr: 'फुलगळीसाठी बोरॉन लिक्विड', hi: 'फूल झड़ने के लिए बोरोन' }, match: ['boron', 'flower', 'drop', 'cracking', 'बोरॉन', 'बोरोन'] },
  { term: 'micronutrient', label: { en: 'Chelated micronutrient mix', mr: 'सूक्ष्म अन्नद्रव्ये मिश्रण', hi: 'सूक्ष्म पोषक तत्व' }, match: ['micro', 'zinc', 'iron', 'agromin', 'nutrition', 'सूक्ष्म'] },
  { term: 'coragen', label: { en: 'Coragen insecticide for borers', mr: 'अळीसाठी कोराजेन कीटकनाशक', hi: 'इल्ली के लिए कोराजन कीटनाशक' }, match: ['keeda', 'kida', 'ali', 'worm', 'borer', 'insecticide', 'pesticide', 'coragen', 'कीटक', 'कीट', 'dawa'] },
  { term: 'fungicide', label: { en: 'Fungicide for blight & mildew', mr: 'बुरशी व करप्यासाठी बुरशीनाशक', hi: 'फफूंद व झुलसा के लिए दवा' }, match: ['fungus', 'fungicide', 'burshi', 'blight', 'mildew', 'nativo', 'bavistin', 'बुरशी', 'फफूंद'] },
  { term: 'herbicide', label: { en: 'Herbicide for weed control', mr: 'तण नियंत्रणासाठी तणनाशक', hi: 'खरपतवार के लिए खरपतवारनाशी' }, match: ['weed', 'herbicide', 'tan', 'grass', 'gavat', 'roundup', 'तण', 'खरपतवार'] },
  { term: 'onion seeds', label: { en: 'Bhima Super red onion seeds', mr: 'भीमा सुपर लाल कांदा बियाणे', hi: 'भीमा सुपर लाल प्याज बीज' }, match: ['onion', 'kanda', 'pyaj', 'seed', 'bhima', 'कांदा', 'प्याज', 'बियाणे', 'बीज'] },
  { term: 'tomato seeds', label: { en: 'Hybrid tomato seeds', mr: 'संकरित टोमॅटो बियाणे', hi: 'हाइब्रिड टमाटर बीज' }, match: ['tomato', 'tamatar', 'seed', 'abhinav', 'syngenta', 'टोमॅटो', 'टमाटर'] },
  { term: 'cotton seeds', label: { en: 'BG-II cotton hybrid seeds', mr: 'बीजी-२ कापूस बियाणे', hi: 'बीजी-2 कपास बीज' }, match: ['cotton', 'kapus', 'kapas', 'seed', 'mahyco', 'कापूस', 'कपास'] },
  { term: 'soybean seeds', label: { en: 'JS-335 certified soybean seeds', mr: 'JS-३३५ सोयाबीन बियाणे', hi: 'JS-335 सोयाबीन बीज' }, match: ['soybean', 'soya', 'soyabean', 'seed', 'js-335', 'सोयाबीन'] },
];

export const POPULAR_SEARCHES = {
  en: ['NPK 19:19:19', 'Nano Urea', 'Onion Seeds', 'Tomato Seeds', 'Coragen', 'Fungicide'],
  mr: ['कांदा बियाणे', 'NPK 19:19:19', 'नॅनो युरिया', 'कोराजेन', 'बुरशीनाशक', 'टोमॅटो बियाणे'],
  hi: ['प्याज बीज', 'NPK 19:19:19', 'नैनो यूरिया', 'कोराजन', 'फफूंदनाशक', 'टमाटर बीज'],
};

const RECENT_KEY = 'akk_recent_searches';

export function getRecentSearches() {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.slice(0, 4) : [];
  } catch {
    return [];
  }
}

export function saveRecentSearch(term) {
  const clean = (term || '').trim();
  if (!clean) return;
  try {
    const existing = getRecentSearches().filter(
      (item) => item.toLowerCase() !== clean.toLowerCase()
    );
    localStorage.setItem(RECENT_KEY, JSON.stringify([clean, ...existing].slice(0, 4)));
  } catch {
    // ignore storage errors
  }
}

export function clearRecentSearches() {
  try {
    localStorage.removeItem(RECENT_KEY);
  } catch {
    // ignore
  }
}

function normalize(text) {
  return (text || '')
    .toString()
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}:\-\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenize(text) {
  const norm = normalize(text);
  if (!norm) return [];
  const rawTokens = norm.split(' ').filter(Boolean);
  const meaningful = rawTokens.filter((tok) => tok.length >= 2 && !STOP_WORDS.has(tok));
  return meaningful.length > 0 ? meaningful : rawTokens;
}

function editDistance(a, b) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  if (Math.abs(a.length - b.length) > 2) return 3;

  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j += 1) dp[0][j] = j;

  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + 1);
      }
    }
  }
  return dp[a.length][b.length];
}

function maxTypoDistance(word) {
  if (word.length <= 3) return 0;
  if (word.length <= 5) return 1;
  return 2;
}

function findSynonymExpansion(token) {
  const expanded = new Set([token]);
  for (const group of SYNONYM_GROUPS) {
    const matches = group.some((word) => {
      if (word === token) return true;
      if (token.length >= 3 && (word.startsWith(token) || (word.length >= 4 && token.startsWith(word)))) {
        return true;
      }
      const maxD = maxTypoDistance(token);
      if (maxD > 0 && /^[\x00-\x7F]+$/.test(token) && /^[\x00-\x7F]+$/.test(word)) {
        return editDistance(token, word) <= 1;
      }
      return false;
    });
    if (matches) {
      group.forEach((w) => expanded.add(w));
    }
  }
  return Array.from(expanded);
}

function spellCorrectToken(token) {
  if (!/^[\x00-\x7F]+$/.test(token) || token.length < 4) return null;
  if (SPELL_VOCAB.includes(token)) return null;
  const maxD = maxTypoDistance(token);
  let best = null;
  let bestDist = maxD + 1;
  for (const word of SPELL_VOCAB) {
    if (word.startsWith(token)) return null; // valid prefix, not a typo
    const d = editDistance(token, word);
    if (d < bestDist) {
      bestDist = d;
      best = word;
    }
  }
  return bestDist <= maxD ? best : null;
}

function getCorrectedQuery(rawQuery) {
  const tokens = tokenize(rawQuery);
  if (tokens.length === 0) return null;
  let changed = false;
  const fixed = tokens.map((tok) => {
    const corr = spellCorrectToken(tok);
    if (corr) {
      changed = true;
      return corr;
    }
    return tok;
  });
  return changed ? fixed.join(' ') : null;
}

function buildProductIndex(product) {
  const titleText = normalize(
    [product.name?.en, product.name?.mr, product.name?.hi].filter(Boolean).join(' ')
  );
  const metaText = normalize(
    [
      product.brand,
      product.sku,
      product.categorySlug,
      product.season,
      product.description,
      product.usage,
      ...Object.values(product.specs || {}),
    ]
      .filter(Boolean)
      .join(' ')
  );
  const combined = `${titleText} ${metaText}`;
  const titleWords = titleText.split(' ').filter((w) => w.length >= 2);
  const metaWords = metaText.split(' ').filter((w) => w.length >= 2);
  return { titleText, metaText, combined, titleWords, metaWords };
}

export function scoreProduct(product, rawQuery) {
  const normQuery = normalize(rawQuery);
  if (!normQuery) return 0;

  const tokens = tokenize(rawQuery);
  const idx = buildProductIndex(product);
  let score = 0;

  // Full phrase match
  if (idx.titleText.includes(normQuery)) score += 90;
  else if (idx.combined.includes(normQuery)) score += 45;

  let matchedTokens = 0;
  for (const tok of tokens) {
    let tokScore = 0;
    const expanded = findSynonymExpansion(tok);

    if (idx.titleWords.some((w) => w === tok)) {
      tokScore = Math.max(tokScore, 45);
    } else if (idx.titleWords.some((w) => w.startsWith(tok))) {
      tokScore = Math.max(tokScore, 34);
    } else if (idx.titleText.includes(tok)) {
      tokScore = Math.max(tokScore, 28);
    }

    if (tokScore === 0 && idx.metaWords.some((w) => w === tok || (tok.length >= 3 && w.startsWith(tok)))) {
      tokScore = Math.max(tokScore, 20);
    }

    // Synonym / Hinglish / MR / HI intent match
    if (tokScore < 28) {
      for (const syn of expanded) {
        if (syn === tok) continue;
        if (idx.titleText.includes(syn)) {
          tokScore = Math.max(tokScore, 24);
          break;
        }
        if (idx.combined.includes(syn)) {
          tokScore = Math.max(tokScore, 14);
        }
      }
    }

    // Typo tolerance against title & brand words
    if (tokScore === 0 && /^[\x00-\x7F]+$/.test(tok)) {
      const maxD = maxTypoDistance(tok);
      if (maxD > 0) {
        if (idx.titleWords.some((w) => editDistance(tok, w) <= maxD)) {
          tokScore = 18;
        } else if (idx.metaWords.some((w) => w.length >= 4 && editDistance(tok, w) <= 1)) {
          tokScore = 10;
        }
      }
    }

    if (tokScore > 0) matchedTokens += 1;
    score += tokScore;
  }

  // Bonus when every token in a multi-word query matches
  if (tokens.length > 1 && matchedTokens === tokens.length) {
    score += 35;
  }

  return matchedTokens > 0 ? score : 0;
}

export function filterAndRankProducts(products, rawQuery) {
  const norm = normalize(rawQuery);
  if (!norm) {
    return {
      products: [...products].sort((a, b) => (b.reviewsCount || 0) - (a.reviewsCount || 0)),
      correctedQuery: null,
    };
  }

  const scored = products
    .map((p) => ({ product: p, score: scoreProduct(p, rawQuery) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return (b.product.reviewsCount || 0) - (a.product.reviewsCount || 0);
    });

  // Check if a spell correction is genuinely helpful (no exact phrase match in top result)
  const correctedQuery = getCorrectedQuery(rawQuery);
  const hasExactTop = scored.some((s) => s.score >= 70);

  return {
    products: scored.map((entry) => entry.product),
    correctedQuery: correctedQuery && !hasExactTop ? correctedQuery : null,
  };
}

export function getSearchSuggestions(rawQuery, products = [], categories = [], language = 'en') {
  const norm = normalize(rawQuery);
  if (!norm) {
    return {
      correctedQuery: null,
      suggestions: [],
      categories: [],
      products: [],
    };
  }

  const tokens = tokenize(rawQuery);
  const { products: rankedProducts, correctedQuery } = filterAndRankProducts(products, rawQuery);

  // Match categories via name + synonym expansion
  const matchedCategories = categories.filter((cat) => {
    const catText = normalize(
      [cat.slug, cat.name?.en, cat.name?.mr, cat.name?.hi, cat.description?.en].filter(Boolean).join(' ')
    );
    return tokens.some((tok) => {
      const expanded = findSynonymExpansion(tok);
      return expanded.some((syn) => catText.includes(syn));
    });
  });

  // Match clean autocomplete phrases from curated map + top product names
  const seen = new Set();
  const suggestions = [];

  for (const item of CURATED_SUGGESTIONS) {
    const label = item.label[language] || item.label.en;
    const hit = tokens.some((tok) => {
      const expanded = findSynonymExpansion(tok);
      return item.match.some((kw) =>
        kw === tok ||
        (tok.length >= 2 && kw.startsWith(tok)) ||
        (kw.length >= 3 && tok.startsWith(kw)) ||
        expanded.some((syn) => kw === syn || (syn.length >= 4 && kw.includes(syn)))
      );
    });
    if (hit && !seen.has(label.toLowerCase())) {
      seen.add(label.toLowerCase());
      suggestions.push({ query: item.term, label });
    }
    if (suggestions.length >= 4) break;
  }

  // Fallback: pull short product phrases if fewer than 3 curated suggestions matched
  if (suggestions.length < 3) {
    for (const p of rankedProducts) {
      const title = p.name?.[language] || p.name?.en || '';
      const shortTitle = title.replace(/\s*\([^)]*\)\s*$/, '').trim();
      if (shortTitle && !seen.has(shortTitle.toLowerCase())) {
        seen.add(shortTitle.toLowerCase());
        suggestions.push({ query: shortTitle, label: shortTitle });
      }
      if (suggestions.length >= 4) break;
    }
  }

  return {
    correctedQuery,
    suggestions,
    categories: matchedCategories.slice(0, 2),
    products: rankedProducts.slice(0, 5),
  };
}
