/* قسمها — Qasmaha
   قسّم حساب أوردر الدليفري بين الصحاب
   المطور: عمر رامي
   ملف واحد، من غير مكتبات، شغال أوفلاين في وضع الكتابة اليدوية. */
(function () {
  'use strict';

  /* ============================================================
     الإعدادات — كل اسم التطبيق هنا في مكان واحد
     ============================================================ */
  var CONFIG = {
    name: 'كل واحد بحسابه',
    latin: 'KolWahed',
    tagline: 'حساب الأوردر بين الصحاب',
    currency: 'ج.م',
    version: '1.0.0',
    developer: 'عمر رامي',
    developerPhone: '01112147554',
    developerPhoneIntl: '+201112147554',
    /* وسيط Google Apps Script اللي على حساب عمر — مفتاح Gemini عنده هناك */
    proxyUrl: 'https://script.google.com/macros/s/AKfycbw6KYsatsOUwUlnc8TG8o2A8aoPFoZ2BBlzsU-huqcgwTHnIODXAseo0KOHfxO6G-Pw/exec'
  };

  var LS_KEY = 'qasmaha.v1';

  /* ============================================================
     أدوات صغيرة
     ============================================================ */
  function $(sel, root) { return (root || document).querySelector(sel); }

  function ce(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt !== undefined && txt !== null) e.textContent = txt;
    return e;
  }

  function uid() { return 'x' + Math.random().toString(36).slice(2, 9); }

  /* أيقونات SVG بسيطة — أوضح من الإيموجي وبتشتغل على كل الأجهزة */
  var ICONS = {
    paste: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="4" width="12" height="17" rx="2.6"/><path d="M9.2 4.6V3.6A1.6 1.6 0 0 1 10.8 2h2.4a1.6 1.6 0 0 1 1.6 1.6v1"/><path d="M9 10.5h6M9 14.5h4"/></svg>',
    camera: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 8.6h2.7l1.3-2h9l1.3 2h2.7A1.6 1.6 0 0 1 22 10.2v7.4a1.6 1.6 0 0 1-1.6 1.6H3.6A1.6 1.6 0 0 1 2 17.6v-7.4a1.6 1.6 0 0 1 1.5-1.6Z"/><circle cx="12" cy="13.6" r="3.4"/></svg>',
    mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2.2" width="6" height="11.6" rx="3"/><path d="M5.4 11.4a6.6 6.6 0 0 0 13.2 0"/><path d="M12 18v3.6"/></svg>',
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.2v11.6"/><path d="m7.6 7.6 4.4-4.4 4.4 4.4"/><path d="M5 13.4v6a1.6 1.6 0 0 0 1.6 1.6h10.8a1.6 1.6 0 0 0 1.6-1.6v-6"/></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="8.4" y="8.4" width="11.8" height="11.8" rx="2.6"/><path d="M15.6 8.4V5.6A1.6 1.6 0 0 0 14 4H5.6A1.6 1.6 0 0 0 4 5.6V14a1.6 1.6 0 0 0 1.6 1.6h2.8"/></svg>',
    move: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h13"/><path d="m13.5 4.5 3.5 3.5-3.5 3.5"/><path d="M20 16H7"/><path d="m10.5 12.5-3.5 3.5 3.5 3.5"/></svg>',
    pen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15.5 4.5 19.5 8.5"/><path d="M4 20l1.2-4.3L16.4 4.5a1.8 1.8 0 0 1 2.5 0l.6.6a1.8 1.8 0 0 1 0 2.5L8.3 18.8Z"/></svg>'
  };

  function icon(name, cls) {
    var s = ce('span', 'ic' + (cls ? ' ' + cls : ''));
    s.innerHTML = ICONS[name] || '';
    return s;
  }


  function toNum(v) {
    var n = Number(v);
    if (!isFinite(n)) return 0;
    return n;
  }

  function fmt(n) {
    n = toNum(n);
    var neg = n < 0;
    var s = (Math.round(Math.abs(n) * 100) / 100).toString();
    var p = s.split('.');
    p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return (neg ? '-' : '') + p.join('.');
  }

  function money(n) { return fmt(n) + ' ' + CONFIG.currency; }

  function toast(msg) {
    var t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.classList.remove('show'); }, 2600);
  }

  var BUSY_MSGS = [
    'بقرا الأوردر…',
    'بشوف مين طلب إيه…',
    'بحسب الأسعار…',
    'بظبط التوصيل والخدمة…',
    'ثانية واحدة وخلصنا…'
  ];
  var busyTimer = null;

  function busy(on, msg) {
    var b = $('#busy');
    if (!on) {
      b.hidden = true;
      clearInterval(busyTimer);
      busyTimer = null;
      return;
    }
    var txt = $('#busyText');
    var i = 0;
    txt.textContent = msg || BUSY_MSGS[0];
    b.hidden = false;
    clearInterval(busyTimer);
    busyTimer = setInterval(function () {
      i = (i + 1) % BUSY_MSGS.length;
      txt.textContent = BUSY_MSGS[i];
    }, 2200);
  }

  function online() {
    return typeof navigator.onLine === 'boolean' ? navigator.onLine : true;
  }

  /* ============================================================
     الأرقام العربي والإنجليزي
     ============================================================ */
  var AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
  var FA_DIGITS = '۰۱۲۳۴۵۶۷۸۹';

  function normDigits(s) {
    var out = '';
    for (var i = 0; i < s.length; i++) {
      var ch = s[i];
      var a = AR_DIGITS.indexOf(ch);
      var f = FA_DIGITS.indexOf(ch);
      if (a >= 0) out += String(a);
      else if (f >= 0) out += String(f);
      else if (ch === '\u066B') out += '.';       /* الفاصلة العشرية العربي */
      else if (ch === '\u066C') out += ',';       /* فاصل الآلاف العربي */
      else if (ch === '×' || ch === '✕' || ch === '✖' || ch === '٭') out += 'x';
      else if (ch === '\u0640' || ch === '\u200e' || ch === '\u200f' || ch === '\u202a' || ch === '\u202b' || ch === '\u202c') out += '';
      else out += ch;
    }
    return out;
  }

  /* يستخرج رقم من نص: "١٢٠" أو "120" أو "1,200.50" */
  function parseNum(str) {
    if (str === undefined || str === null) return 0;
    var s = normDigits(String(str));
    var m = s.match(/-?\d[\d,]*(?:\.\d+)?/);
    if (!m) return 0;
    var v = m[0].replace(/,/g, '');
    var n = parseFloat(v);
    return isFinite(n) ? n : 0;
  }

  function firstNum(str) {
    var s = normDigits(String(str || ''));
    var m = s.match(/\d[\d,]*(?:\.\d+)?/);
    if (!m) return null;
    var n = parseFloat(m[0].replace(/,/g, ''));
    return isFinite(n) ? n : null;
  }

  function lastNum(str) {
    var s = normDigits(String(str || ''));
    var all = s.match(/\d[\d,]*(?:\.\d+)?/g);
    if (!all || !all.length) return null;
    var n = parseFloat(all[all.length - 1].replace(/,/g, ''));
    return isFinite(n) ? n : null;
  }

  function allNums(str) {
    var s = normDigits(String(str || ''));
    var all = s.match(/\d[\d,]*(?:\.\d+)?/g) || [];
    return all.map(function (x) { return parseFloat(x.replace(/,/g, '')); })
      .filter(function (n) { return isFinite(n); });
  }

  /* ============================================================
     الحالة
     ============================================================ */
  var state = {
    step: 'input',                 /* input | review | split */
    title: '',
    people: [],
    extras: { delivery: 0, service: 0, tax: 0, discount: 0 },
    mode: 'prop'                   /* prop | equal */
  };

  function newPerson(name) {
    return { id: uid(), name: name || '', items: [] };
  }
  function newItem(name, qty, price) {
    return { id: uid(), name: name || '', qty: qty === undefined ? 1 : qty, price: price === undefined ? 0 : price };
  }

  function save() {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify({
        at: Date.now(),
        title: state.title,
        people: state.people,
        extras: state.extras,
        mode: state.mode
      }));
    } catch (e) { /* التخزين مقفول */ }
  }

  function loadSaved() {
    try {
      var raw = localStorage.getItem(LS_KEY);
      if (!raw) return null;
      var s = JSON.parse(raw);
      if (!s || !s.people || !s.people.length) return null;
      return s;
    } catch (e) { return null; }
  }

  function clearSaved() {
    try { localStorage.removeItem(LS_KEY); } catch (e) {}
  }

  function applySaved(s) {
    state.title = s.title || '';
    state.people = (s.people || []).map(function (p) {
      return {
        id: p.id || uid(),
        name: p.name || '',
        items: (p.items || []).map(function (it) {
          return newItem(it.name, toNum(it.qty) || 1, toNum(it.price));
        })
      };
    });
    state.extras = {
      delivery: toNum(s.extras && s.extras.delivery),
      service: toNum(s.extras && s.extras.service),
      tax: toNum(s.extras && s.extras.tax),
      discount: toNum(s.extras && s.extras.discount)
    };
    state.mode = s.mode === 'equal' ? 'equal' : 'prop';
  }

  /* ============================================================
     قارئ الأوردر بالقواعد — شغال من غير نت ومن غير AI
     ============================================================ */
  var EXTRA_PATTERNS = [
    { key: 'total', re: /(الاجمالي|الإجمالي|اجمالي|إجمالي|المجموع|مجموع|توتال|total)/ },
    { key: 'discount', re: /(خصم|كوبون|اوفر|أوفر|عرض|discount|coupon|voucher)/ },
    { key: 'delivery', re: /(توصيل|دليفري|ديليفري|ديلفري|دليفرى|شحن|موصل|delivery)/ },
    { key: 'service', re: /(خدمة|خدمه|سيرفس|service)/ },
    { key: 'tax', re: /(ضريبة|ضريبه|ضرايب|ضرائب|tax|vat)/ }
  ];

  var NOISE_RE = /^(اوردر|أوردر|طلبات|الطلبات|اوردر جروب|أوردر جروب|فاتورة|حساب|المطعم|restaurant|order|#|رقم الاوردر)/;

  var EMOJI_RE = /[\u2190-\u21FF\u2300-\u27BF\u2B00-\u2BFF\uFE0F\u200D\u20E3]|[\uD800-\uDBFF][\uDC00-\uDFFF]/g;

  function cleanName(s) {
    var t = String(s || '')
      .replace(EMOJI_RE, ' ')
      .replace(/[*_~•·\-–—:：>»«]/g, ' ')
      .replace(/^(من|with|from)\s+/i, '')
      .replace(/[()\[\]{}]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    t = t.replace(/^\d+\s*[-.)]?\s*/, '').trim();
    if (t.length > 24) t = t.slice(0, 24).trim();
    return t;
  }

  /* يقسم سطر الطلبات لعناصر على + أو , أو ، */
  function splitItems(part) {
    return String(part || '')
      .split(/\s*\+\s*|\s*[,،]\s*|؛|;/)
      .map(function (x) { return x.trim(); })
      .filter(function (x) { return x.length > 0; });
  }

  /* عنصر واحد: "2 شاورما فراخ 65" → {name, qty, price} */
  function parseItemChunk(chunk) {
    var raw = normDigits(chunk).replace(/(ج\.?\s?م|جنيه|جم|EGP|LE)\b/gi, ' ').trim();
    if (!raw) return null;

    var qty = 1;
    var lineTotal = null;

    /* "= 130" معناها إجمالي السطر */
    var eq = raw.split('=');
    if (eq.length > 1) {
      lineTotal = lastNum(eq[1]);
      raw = eq[0];
    }

    /* كمية بشكل 2x أو x2 أو "عدد 2" أو "٢ قطعة" */
    var mx = raw.match(/(?:^|\s)(\d+)\s*x\s*/i) || raw.match(/\s*x\s*(\d+)(?:\s|$)/i);
    if (mx) {
      qty = parseInt(mx[1], 10) || 1;
      raw = raw.replace(mx[0], ' ');
    } else {
      var mo = raw.match(/عدد\s*(\d+)/);
      if (mo) { qty = parseInt(mo[1], 10) || 1; raw = raw.replace(mo[0], ' '); }
      var mp = raw.match(/(\d+)\s*(?:قطعة|قطعه|قطع|حبة|حبه|حبات|plate|pcs)\b/i);
      if (mp) { qty = parseInt(mp[1], 10) || 1; raw = raw.replace(mp[0], ' '); }
    }

    var nums = allNums(raw);
    var price = 0;

    if (lineTotal !== null) {
      price = qty > 0 ? lineTotal / qty : lineTotal;
      raw = raw.replace(/[\d][\d,.]*\s*$/, ' ');
      var ln = lastNum(raw);
      if (ln !== null && nums.length > 1) raw = raw.replace(new RegExp(String(ln).replace('.', '\\.') + '\\s*$'), ' ');
    } else if (nums.length >= 2) {
      /* رقم أول صغير (1-9) والرقم الأخير أكبر → الأول كمية والآخر سعر الوحدة */
      var a = nums[0], b = nums[nums.length - 1];
      if (a <= 12 && b > a && /^\s*\d+\s+/.test(raw)) {
        qty = Math.max(1, Math.round(a));
        price = b;
        raw = raw.replace(/^\s*\d+\s+/, ' ');
        raw = raw.replace(new RegExp(b.toString().replace('.', '\\.') + '\\s*$'), ' ');
      } else {
        price = b;
        raw = raw.replace(new RegExp(b.toString().replace('.', '\\.') + '\\s*$'), ' ');
      }
    } else if (nums.length === 1) {
      price = nums[0];
      raw = raw.replace(new RegExp(nums[0].toString().replace('.', '\\.') + '\\s*$'), ' ');
    }

    var name = raw.replace(/\s+/g, ' ').replace(/^[\s\-:،,]+|[\s\-:،,]+$/g, '').trim();
    if (!name && !price) return null;
    if (!name) name = 'حاجة';

    return newItem(name, qty, Math.round(price * 100) / 100);
  }

  /* قارئ الأوردر من نص: بيرجع {people, extras, total, priced, source} */
  function parseOrderText(text) {
    var lines = normDigits(String(text || ''))
      .split(/\r?\n/)
      .map(function (l) { return l.trim(); })
      .filter(function (l) { return l.length > 0; });

    var people = [];
    var extras = { delivery: 0, service: 0, tax: 0, discount: 0 };
    var total = 0;
    var cur = null;
    var loose = [];

    lines.forEach(function (line) {
      var t = line.replace(/^[\s>*•·\-–—]+/, '').trim();
      if (!t) return;
      if (NOISE_RE.test(t) && !/[:：]/.test(t)) return;

      /* سطر زيادات (توصيل/خدمة/ضريبة/خصم/إجمالي) */
      var low = t.toLowerCase();
      var isExtra = false;
      for (var i = 0; i < EXTRA_PATTERNS.length; i++) {
        var p = EXTRA_PATTERNS[i];
        if (p.re.test(low)) {
          /* ما نعتبرهاش زيادة لو السطر فيه اسم شخص ونقطتين وعناصر */
          var hasPerson = /[:：]/.test(t) && cleanName(t.split(/[:：]/)[0]).length > 1 && !/\d/.test(t.split(/[:：]/)[0]);
          if (hasPerson && p.key !== 'total') break;
          var v = lastNum(t);
          if (v === null) v = 0;
          if (p.key === 'total') total = v;
          else extras[p.key] = Math.abs(v);
          isExtra = true;
          break;
        }
      }
      if (isExtra) return;

      /* سطر فيه اسم شخص: "احمد: 2 شاورما 65 + كولا 15" */
      var mm = t.match(/^(.{1,30}?)\s*[:：]\s*(.+)$/);
      if (mm && !/\d/.test(mm[1]) && cleanName(mm[1]).length > 0) {
        var nm = cleanName(mm[1]);
        if (nm && !/^(الطلبات|طلبات|الاوردر|الأوردر)$/.test(nm)) {
          cur = { id: uid(), name: nm, items: [] };
          people.push(cur);
          splitItems(mm[2]).forEach(function (chunk) {
            var it = parseItemChunk(chunk);
            if (it) cur.items.push(it);
          });
          return;
        }
      }

      /* سطر طلبات بس (تكملة لآخر شخص) */
      var chunks = splitItems(t);
      var got = [];
      chunks.forEach(function (chunk) {
        var it = parseItemChunk(chunk);
        if (it) got.push(it);
      });
      if (got.length) {
        if (cur) cur.items = cur.items.concat(got);
        else loose = loose.concat(got);
      }
    });

    if (!people.length && loose.length) {
      people.push({ id: uid(), name: 'الأوردر', items: loose });
    } else if (people.length && loose.length) {
      people[0].items = people[0].items.concat(loose);
    }

    /* نضيف أي اسم من غير طلبات لوحده؟ لأ — نسيبها للمراجعة */

    var priced = 0;
    var itemsCount = 0;
    people.forEach(function (p) {
      p.items.forEach(function (it) {
        itemsCount++;
        if (toNum(it.price) > 0) priced++;
      });
    });

    return {
      people: people,
      extras: extras,
      total: total,
      priced: priced,
      itemsCount: itemsCount,
      source: 'rules'
    };
  }

  /* ============================================================
     القراءة بالذكاء الاصطناعي (Gemini عن طريق وسيط Apps Script)
     ============================================================ */
  var AI_INSTRUCTIONS = [
    'انت بتقرا أوردر دليفري مكتوب بالمصري جوه شات جروب (أو صورة سكرين شوت من تطبيق دليفري).',
    'المطلوب: تطلع كل واحد وطلبه وسعره.',
    'قواعد مهمة:',
    '1) رجّع JSON بس، من غير أي كلام حواليه، ومن غير ```.',
    '2) الشكل بالظبط:',
    '{"people":[{"name":"اسم الشخص","items":[{"name":"اسم الأكل","qty":1,"price":65}]}],"delivery":0,"service":0,"tax":0,"discount":0,"total":0}',
    '3) price = سعر الوحدة الواحدة بالجنيه. لو الرقم في السطر إجمالي لكمية (زي "2 شاورما = 130") اقسمه على الكمية.',
    '4) qty = الكمية (لو مش مكتوبة خليها 1).',
    '5) delivery = التوصيل، service = رسوم الخدمة، tax = الضريبة، discount = الخصم. اللي مش موجود خليه 0.',
    '6) total = الإجمالي اللي مكتوب في الأوردر لو موجود، وإلا 0.',
    '7) الأرقام لاتينية (0-9) مش عربية.',
    '8) لو شخص طلب حاجة من غير سعر مكتوب، حط price 0 — ما تخترعش أسعار.',
    '9) ما تدمجش شخصين في شخص واحد، وما تحطش أسماء وهمية.',
    '10) لو فيه شخص قال "أنا مش هكل" أو "مش عايز حاجة" سيبه من غير items.'
  ].join('\n');

  function cleanAiText(t) {
    var s = String(t || '');
    s = s.replace(/```(?:json)?/gi, '').replace(/```/g, '');
    var i = s.indexOf('{');
    var j = s.lastIndexOf('}');
    if (i >= 0 && j > i) s = s.slice(i, j + 1);
    return s.trim();
  }

  function aiCall(payload, timeoutMs) {
    var ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctl) ctl.abort(); }, timeoutMs || 60000);
    return fetch(CONFIG.proxyUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
      redirect: 'follow',
      signal: ctl ? ctl.signal : undefined
    }).then(function (r) {
      clearTimeout(timer);
      return r.text();
    }).then(function (txt) {
      var j;
      try { j = JSON.parse(txt); } catch (e) { throw new Error('رد غير مفهوم من الوسيط'); }
      if (j && j.error) throw new Error((j.error && j.error.message) || 'خطأ من الوسيط');
      var parts = (j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts) || [];
      var out = parts.map(function (p) { return p.text || ''; }).join('').trim();
      if (!out) throw new Error('مفيش رد');
      return out;
    });
  }

  /* input: {text} أو {image: base64} */
  function aiParse(input) {
    var parts = [];
    var ask = 'اقرا الأوردر اللي جاي ورجّع JSON بس بالشكل المطلوب.';
    if (input.text) ask += '\n\nالأوردر:\n' + input.text;
    parts.push({ text: ask });
    if (input.image) {
      parts.push({ text: 'الأوردر جاي في الصورة اللي تحت (سكرين شوت).' });
      parts.push({ inline_data: { mime_type: 'image/jpeg', data: input.image } });
    }
    var body = {
      contents: [{ role: 'user', parts: parts }],
      systemInstruction: { parts: [{ text: AI_INSTRUCTIONS }] },
      generationConfig: {
        temperature: 0,
        maxOutputTokens: 3000,
        responseMimeType: 'application/json'
      }
    };

    return aiCall(body, input.image ? 75000 : 55000).then(function (txt) {
      var j;
      try { j = JSON.parse(cleanAiText(txt)); } catch (e) { throw new Error('مقدرتش أقرا رد الـAI'); }
      var people = [];
      (j.people || []).forEach(function (p) {
        var nm = cleanName(p && p.name);
        var items = [];
        ((p && p.items) || []).forEach(function (it) {
          var iname = String((it && it.name) || '').trim();
          if (!iname) return;
          items.push(newItem(iname, Math.max(1, Math.round(toNum(it.qty) || 1)), Math.round(toNum(it.price) * 100) / 100));
        });
        if (!nm && !items.length) return;
        people.push({ id: uid(), name: nm || 'حد', items: items });
      });
      var priced = 0, itemsCount = 0;
      people.forEach(function (p) {
        p.items.forEach(function (it) { itemsCount++; if (toNum(it.price) > 0) priced++; });
      });
      return {
        people: people,
        extras: {
          delivery: Math.abs(toNum(j.delivery)),
          service: Math.abs(toNum(j.service)),
          tax: Math.abs(toNum(j.tax)),
          discount: Math.abs(toNum(j.discount))
        },
        total: Math.abs(toNum(j.total)),
        priced: priced,
        itemsCount: itemsCount,
        source: 'ai'
      };
    });
  }

  /* صورة → JPEG صغيرة base64 */
  function fileToJpeg(file, maxSide) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        try {
          var m = maxSide || 1400;
          var w = img.naturalWidth || img.width;
          var h = img.naturalHeight || img.height;
          var sc = Math.min(1, m / Math.max(w, h));
          var cw = Math.max(1, Math.round(w * sc));
          var ch = Math.max(1, Math.round(h * sc));
          var cv = document.createElement('canvas');
          cv.width = cw; cv.height = ch;
          var ctx = cv.getContext('2d');
          ctx.fillStyle = '#fff';
          ctx.fillRect(0, 0, cw, ch);
          ctx.drawImage(img, 0, 0, cw, ch);
          var data = cv.toDataURL('image/jpeg', 0.85);
          URL.revokeObjectURL(url);
          resolve({ dataUrl: data, base64: data.split(',')[1] });
        } catch (e) {
          URL.revokeObjectURL(url);
          reject(e);
        }
      };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('الصورة مش مقروءة')); };
      img.src = url;
    });
  }

  /* ============================================================
     الحساب
     ============================================================ */
  function personSub(p) {
    return (p.items || []).reduce(function (s, it) {
      return s + (toNum(it.qty) || 0) * (toNum(it.price) || 0);
    }, 0);
  }

  function totals() {
    var itemsTotal = state.people.reduce(function (s, p) { return s + personSub(p); }, 0);
    var e = state.extras;
    var extrasTotal = (toNum(e.delivery) || 0) + (toNum(e.service) || 0) + (toNum(e.tax) || 0) - (toNum(e.discount) || 0);
    return { itemsTotal: itemsTotal, extrasTotal: extrasTotal, total: itemsTotal + extrasTotal };
  }

  /* القسمة: أقرب جنيه لكل واحد، وأي فرق على أكبر نصيب */
  function split() {
    var t = totals();
    var T = Math.round(t.total);
    var people = state.people;
    var out = { total: T, itemsTotal: t.itemsTotal, extrasTotal: t.extrasTotal, rows: [], remainder: 0, exactSum: t.total };

    if (!people.length) return out;

    var weights = people.map(function (p) {
      if (state.mode === 'equal') return 1;
      var s = personSub(p);
      return s > 0 ? s : 0;
    });
    var wsum = weights.reduce(function (a, b) { return a + b; }, 0);
    if (wsum <= 0) {
      weights = people.map(function () { return 1; });
      wsum = people.length;
    }

    var exact = weights.map(function (w) { return wsum ? (T * w) / wsum : 0; });
    var rounded = exact.map(function (x) { return Math.round(x); });
    var sumR = rounded.reduce(function (a, b) { return a + b; }, 0);
    var diff = T - sumR;

    var adjustedIdx = -1;
    if (diff !== 0) {
      /* الفرق على أكبر نصيب */
      var best = -1, bestVal = -Infinity;
      rounded.forEach(function (v, i) { if (v > bestVal) { bestVal = v; best = i; } });
      if (best >= 0) {
        rounded[best] += diff;
        adjustedIdx = best;
      }
    }

    out.rows = people.map(function (p, i) {
      return {
        id: p.id,
        name: p.name || ('شخص ' + (i + 1)),
        itemsSub: personSub(p),
        final: rounded[i],
        extrasShare: rounded[i] - personSub(p),
        exact: exact[i],
        adjusted: i === adjustedIdx && diff !== 0
      };
    });
    out.remainder = diff;
    return out;
  }

  /* ============================================================
     نص المشاركة
     ============================================================ */
  function shareText() {
    var s = split();
    var lines = [];
    var title = (state.title || '').trim();
    lines.push('🧾 قسمة الأوردر' + (title ? ' — ' + title : ''));
    lines.push('━━━━━━━━━━━━━━');
    lines.push('🍽️ الأكل: ' + money(s.itemsTotal));
    var e = state.extras;
    if (toNum(e.delivery)) lines.push('🛵 توصيل: ' + money(e.delivery));
    if (toNum(e.service)) lines.push('🧾 خدمة: ' + money(e.service));
    if (toNum(e.tax)) lines.push('💰 ضريبة: ' + money(e.tax));
    if (toNum(e.discount)) lines.push('🎟️ خصم: -' + money(e.discount));
    lines.push('📊 الإجمالي: ' + money(s.total));
    lines.push('');
    s.rows.forEach(function (r) {
      if (r.final === 0 && r.itemsSub === 0) {
        lines.push('👤 ' + r.name + ': مش طالب حاجة');
        return;
      }
      lines.push('👤 ' + r.name + ': ' + money(r.final));
      var its = (state.people.filter(function (p) { return p.id === r.id; })[0] || {}).items || [];
      if (its.length) {
        var names = its.map(function (it) {
          return it.name + (toNum(it.qty) > 1 ? ' ×' + toNum(it.qty) : '');
        }).join('، ');
        lines.push('   ' + names);
      }
    });
    lines.push('');
    lines.push(state.mode === 'equal'
      ? '➗ التوصيل والخدمة والضريبة اتقسموا بالتساوي على الكل.'
      : '➗ التوصيل والخدمة والضريبة اتقسموا بالنسبة للي كل واحد طلبه.');
    if (s.remainder !== 0) lines.push('ℹ️ اتعمل تقريب: الفرق اتحط على أكبر نصيب عشان المجموع يطابق الإجمالي.');
    lines.push('');
    lines.push('— ' + CONFIG.name + ' · تصميم وبرمجة ' + CONFIG.developer);
    return lines.join('\n');
  }

  function copyText(txt) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(txt).catch(function () { return legacyCopy(txt); });
    }
    return Promise.resolve(legacyCopy(txt));
  }

  function legacyCopy(txt) {
    var ta = document.createElement('textarea');
    ta.value = txt;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
  }

  /* ============================================================
     واجهة الإدخال
     ============================================================ */
  var ui = { tab: 'paste', text: '', image: null, transcript: '', rec: null, recOn: false };

  function stepsBar() {
    var box = $('#steps');
    box.innerHTML = '';
    var idx = state.step === 'input' ? 0 : state.step === 'review' ? 1 : 2;
    for (var i = 0; i < 3; i++) {
      var s = ce('i');
      if (i < idx) s.className = 'done';
      if (i === idx) s.className = 'on';
      box.appendChild(s);
    }
  }

  function go(step) {
    state.step = step;
    render();
    window.scrollTo(0, 0);
  }

  function render() {
    stepsBar();
    $('#btnReset').hidden = !(state.step === 'input' && !state.people.length);
    if (state.step === 'review') renderReview();
    else if (state.step === 'split') renderSplit();
    else if (state.step === 'about') renderAbout();
    else renderInput();
  }

  /* ---------- عن التطبيق ---------- */
  function renderAbout() {
    var main = $('#main');
    main.innerHTML = '';
    var prev = state.stepBack || 'input';

    var card = ce('div', 'card center');
    var im = ce('img');
    im.src = 'icon-192.png';
    im.width = 76; im.height = 76;
    im.alt = '';
    im.className = 'aboutIcon';
    card.appendChild(im);
    var t = ce('h2', 'big center', CONFIG.name);
    t.style.marginTop = '10px';
    card.appendChild(t);
    card.appendChild(ce('p', 'sub center', CONFIG.tagline));
    main.appendChild(card);

    var who = ce('div', 'card');
    who.appendChild(ce('h3', 'sec', 'عن التطبيق'));
    who.appendChild(ce('p', 'small', 'بتقسّم حساب أوردر الدليفري بين الصحاب: كل واحد بيدفع اللي طلبه، والتوصيل والخدمة والضريبة داخلين في القسمة.'));

    var l1 = ce('p', 'credit');
    l1.appendChild(document.createTextNode('تصميم وبرمجة '));
    l1.appendChild(ce('b', null, CONFIG.developer));
    who.appendChild(l1);

    var l2 = ce('p', 'credit');
    var a = ce('a', null, CONFIG.developerPhone);
    a.href = 'tel:' + CONFIG.developerPhoneIntl;
    l2.appendChild(a);
    who.appendChild(l2);

    who.appendChild(ce('p', 'small', 'الإصدار ' + CONFIG.version));
    main.appendChild(who);

    var priv = ce('div', 'card');
    priv.appendChild(ce('h3', 'sec', 'خصوصيتك'));
    priv.appendChild(ce('p', 'small', 'كل حاجة بتتحفظ على تليفونك بس — مفيش حسابات ولا سيرفر بيخزن أوردراتك. لو استخدمت القراءة الذكية (صورة أو نص ملخبط)، النص أو الصورة بيتبعتوا لخدمة Google Gemini عشان تتقرا، وبس.'));
    main.appendChild(priv);

    var shareApp = ce('button', 'btn');
    shareApp.type = 'button';
    shareApp.appendChild(icon('share'));
    shareApp.appendChild(document.createTextNode('ابعت التطبيق لصحابك'));
    shareApp.onclick = function () {
      var url = location.href.split('#')[0];
      var msg = CONFIG.name + ' — ' + CONFIG.tagline + '\n' + url;
      if (navigator.share) {
        navigator.share({ text: msg }).catch(function (e) {
          if (e && e.name === 'AbortError') return;
          copyText(msg).then(function () { toast('اتنسخ لينك التطبيق ✓'); });
        });
      } else {
        copyText(msg).then(function () { toast('اتنسخ لينك التطبيق ✓'); });
      }
    };
    main.appendChild(shareApp);

    var back = ce('button', 'btn plain', '↩ رجوع');
    back.type = 'button';
    back.onclick = function () { go(prev); };
    main.appendChild(back);
  }

  var EXAMPLE = [
    'أوردر جروب 🍔',
    'أحمد: شاورما فراخ ×2 65 + كولا 15',
    'محمود: برجر دبل 90 + بطاطس 25',
    'سارة: سلطة سيزر 55 + عصير مانجا 30',
    'كريم: شاورما لحمة 75',
    'نور: برجر فراخ 80 + بطاطس 25',
    'توصيل 25',
    'خدمة 12',
    'ضريبة 14'
  ].join('\n');

  function renderInput() {
    var main = $('#main');
    main.innerHTML = '';

    var saved = loadSaved();
    if (saved && saved.people && saved.people.length) {
      var rc = ce('div', 'resume');
      var rp = ce('p');
      rp.appendChild(document.createTextNode('فيه أوردر محفوظ (' + saved.people.length + ' أشخاص)'));
      rp.appendChild(ce('span', null, 'تقدر تكمّل عليه أو تبدأ من الأول'));
      rc.appendChild(rp);
      var rb = ce('button', 'btn small', 'كمّل');
      rb.type = 'button';
      rb.onclick = function () {
        applySaved(saved);
        save();
        go('review');
      };
      rc.appendChild(rb);
      main.appendChild(rc);
    }

    var h = ce('h2', 'big');
    h.appendChild(document.createTextNode('قسّم الأوردر '));
    h.appendChild(ce('em', null, 'من غير وجع دماغ'));
    main.appendChild(h);
    main.appendChild(ce('p', 'sub', 'الصق الأوردر، صوّر الشات، أو قوله بصوتك — وقسمها يقولك كل واحد بيدفع كام بالظبط، والتوصيل والخدمة والضريبة داخلين في الحساب.'));

    /* التابات */
    var methods = ce('div', 'methods');
    var TABS = [
      { k: 'paste', icon: 'paste', label: 'الصق الأوردر' },
      { k: 'photo', icon: 'camera', label: 'صورة' },
      { k: 'voice', icon: 'mic', label: 'قولّه بصوتك' }
    ];
    TABS.forEach(function (t) {
      var b = ce('button', 'method' + (ui.tab === t.k ? ' on' : ''));
      b.type = 'button';
      b.appendChild(icon(t.icon));
      b.appendChild(document.createTextNode(t.label));
      b.onclick = function () {
        if (ui.recOn) stopRec();
        ui.tab = t.k;
        renderInput();
      };
      methods.appendChild(b);
    });
    main.appendChild(methods);

    var panel = ce('div', 'card');
    main.appendChild(panel);

    if (ui.tab === 'paste') {
      var ta = ce('textarea');
      ta.id = 'orderText';
      ta.placeholder = 'الصق هنا الأوردر زي ما هو في الشات…\nمثال:\nأحمد: شاورما ×2 65\nمحمود: برجر 90\nتوصيل 25';
      ta.value = ui.text;
      ta.setAttribute('aria-label', 'نص الأوردر');
      ta.oninput = function () { ui.text = ta.value; };
      panel.appendChild(ta);
      var hint = ce('p', 'hint', 'لو الأوردر فيه أسعار، قسمها هيحسب على طول من غير نت.');
      panel.appendChild(hint);
      var ex = ce('button', 'btn plain small', 'جرّب مثال');
      ex.type = 'button';
      ex.style.marginTop = '10px';
      ex.onclick = function () { ui.text = EXAMPLE; ta.value = EXAMPLE; };
      panel.appendChild(ex);
    }

    if (ui.tab === 'photo') {
      var lab = ce('label', 'drop' + (ui.image ? ' has' : ''));
      var fi = ce('input');
      fi.type = 'file';
      fi.accept = 'image/*';
      fi.style.display = 'none';
      fi.onchange = function () {
        var f = fi.files && fi.files[0];
        if (!f) return;
        busy(true, 'بجهز الصورة…');
        fileToJpeg(f, 1400).then(function (r) {
          busy(false);
          ui.image = { dataUrl: r.dataUrl, base64: r.base64, name: f.name || 'صورة' };
          renderInput();
        }).catch(function () {
          busy(false);
          toast('مقدرتش أقرا الصورة، جرب واحدة تانية');
        });
      };
      if (ui.image) {
        var im = ce('img');
        im.src = ui.image.dataUrl;
        im.alt = 'صورة الأوردر';
        lab.appendChild(im);
        lab.appendChild(ce('span', null, 'دوس تغيير لو عايز صورة تانية'));
      } else {
        var ph = ce('span', 'dropIcon');
        ph.innerHTML = ICONS.camera;
        lab.appendChild(ph);
        lab.appendChild(ce('span', null, 'صوّر الشات أو اختار سكرين شوت من الصور'));
      }
      lab.appendChild(fi);
      panel.appendChild(lab);
      panel.appendChild(ce('p', 'hint', 'أحسن نتيجة لو الصورة واضحة وفيها أسماء الناس والأسعار.'));
    }

    if (ui.tab === 'voice') {
      var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      var mic = ce('button', 'mic' + (ui.recOn ? ' rec' : ''));
      mic.innerHTML = ICONS.mic;
      mic.type = 'button';
      if (!SR) {
        mic.disabled = true;
        panel.appendChild(mic);
        panel.appendChild(ce('p', 'hint', 'المتصفح ده مش بيدعم الكلام. استخدم اللصق أو الصورة — أو اكتب الأوردر بإيدك.'));
      } else {
        mic.onclick = function () { ui.recOn ? stopRec() : startRec(); };
        panel.appendChild(mic);
        var tr = ce('div', 'transcript', ui.transcript);
        tr.id = 'transcript';
        panel.appendChild(tr);
        panel.appendChild(ce('p', 'hint', ui.recOn ? 'بتسمعك… اتكلم عادي ولما تخلص دوس تاني.' : 'دوس المايك واتكلم: "أحمد شاورما اتنين بخمسة وستين، محمود برجر بتسعين، توصيل خمسة وعشرين".'));
      }
    }

    var cta = ce('button', 'btn', 'قسّم الأوردر');
    cta.type = 'button';
    cta.id = 'btnParse';
    cta.onclick = startParse;
    main.appendChild(cta);

    var manual = ce('button', 'btn plain');
    manual.appendChild(icon('pen'));
    manual.appendChild(document.createTextNode('أو اكتب الأوردر بإيدك'));
    manual.type = 'button';
    manual.onclick = function () {
      state.people = [newPerson('أنا')];
      state.people[0].items.push(newItem('', 1, 0));
      state.extras = { delivery: 0, service: 0, tax: 0, discount: 0 };
      state.title = '';
      go('review');
    };
    main.appendChild(manual);

    main.appendChild(ce('p', 'hint center', 'على الآيفون: Safari → مشاركة → إضافة إلى الشاشة الرئيسية، ويبقى زي التطبيق.'));
  }

  /* ---------- الكلام ---------- */
  function startRec() {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;
    try {
      var rec = new SR();
      rec.lang = 'ar-EG';
      rec.continuous = true;
      rec.interimResults = true;
      var base = ui.transcript ? ui.transcript + ' ' : '';
      rec.onresult = function (ev) {
        var finalTxt = '';
        var interim = '';
        for (var i = ev.resultIndex; i < ev.results.length; i++) {
          var r = ev.results[i];
          if (r.isFinal) finalTxt += r[0].transcript;
          else interim += r[0].transcript;
        }
        if (finalTxt) base += finalTxt + ' ';
        ui.transcript = (base + interim).replace(/\s+/g, ' ');
        var box = $('#transcript');
        if (box) box.textContent = ui.transcript;
      };
      rec.onerror = function (e) {
        ui.recOn = false;
        renderInput();
        if (e && e.error === 'not-allowed') toast('لازم تسمح للمتصفح بالميكروفون');
        else if (e && e.error === 'no-speech') toast('مسمعتش حاجة، جرب تاني');
      };
      rec.onend = function () {
        ui.recOn = false;
        var box = $('#transcript');
        var mics = $('.mic');
        if (box) box.textContent = ui.transcript;
        if (mics) mics.classList.remove('rec');
      };
      rec.start();
      ui.rec = rec;
      ui.recOn = true;
      renderInput();
    } catch (e) {
      toast('الميكروفون مش شغال هنا');
    }
  }

  function stopRec() {
    ui.recOn = false;
    try { if (ui.rec) ui.rec.stop(); } catch (e) {}
    ui.rec = null;
    renderInput();
  }

  /* ---------- تنفيذ القراءة ---------- */
  function applyParsed(res) {
    state.people = (res.people || []).map(function (p) {
      return {
        id: p.id || uid(),
        name: p.name || '',
        items: (p.items || []).map(function (it) { return newItem(it.name, it.qty, it.price); })
      };
    });
    state.extras = {
      delivery: toNum(res.extras && res.extras.delivery),
      service: toNum(res.extras && res.extras.service),
      tax: toNum(res.extras && res.extras.tax),
      discount: toNum(res.extras && res.extras.discount)
    };
    state.parsedTotal = toNum(res.total);
    state.source = res.source || 'rules';
  }

  function startParse() {
    var tab = ui.tab;
    if (tab === 'photo' && !ui.image) { toast('اختار صورة الأول'); return; }
    var text = (tab === 'voice' ? ui.transcript : ui.text).trim();
    if (tab !== 'photo' && !text) { toast('اكتب أو قول الأوردر الأول'); return; }

    if (ui.recOn) stopRec();
    var btn = $('#btnParse');
    if (btn) btn.disabled = true;
    busy(true, tab === 'photo' ? 'ببص على الصورة…' : 'بقرا الأوردر…');

    var job;
    if (tab === 'photo') {
      job = aiParse({ image: ui.image.base64 });
    } else {
      var r = parseOrderText(text);
      var strong = r.people.length >= 2 && r.priced > 0;
      if (strong || !online()) {
        job = Promise.resolve(r);
      } else {
        /* النص مش واضح كفاية → نجرب الـAI، ولو وقع نرجع للقواعد */
        job = aiParse({ text: text }).then(function (ai) {
          if (ai.people.length >= r.people.length && ai.itemsCount > 0) return ai;
          return r;
        }).catch(function () { return r; });
      }
    }

    job.then(function (res) {
      busy(false);
      if (btn) btn.disabled = false;
      if (!res || !res.people || !res.people.length || !res.itemsCount) {
        toast('مقدرتش أفهم الأوردر — اكتبه بإيدك أحسن');
        return;
      }
      applyParsed(res);
      save();
      go('review');
    }).catch(function (err) {
      busy(false);
      if (btn) btn.disabled = false;
      var msg = 'مقدرتش أقرا الأوردر. ';
      if (!online()) msg += 'النت واقف — اكتبه بإيدك أو جرب لما يرجع.';
      else if (tab === 'photo') msg += 'جرب صورة أوضح، أو اكتبه بإيدك.';
      else msg += 'جرب تاني، أو اكتبه بإيدك.';
      toast(msg);
      console.error(err);
    });
  }

  /* ============================================================
     شاشة المراجعة
     ============================================================ */
  function avatarOf(name) {
    var n = String(name || '').trim();
    return n ? n[0] : '؟';
  }

  function renderReview() {
    var main = $('#main');
    main.innerHTML = '';

    main.appendChild(ce('h2', 'big', 'راجع الأوردر'));
    main.appendChild(ce('p', 'sub', 'عدّل أي حاجة: الاسم، الكمية، السعر. مفيش حاجة نهائية غير لما تدوس "كمّل للقسمة".'));
    if (state.source === 'ai') {
      main.appendChild(ce('p', 'hint', 'القراءة دي بالذكاء الاصطناعي — راجع الأسماء والأسعار قبل ما تكمّل.'));
    }

    if (!state.people.length) state.people.push(newPerson('أنا'));

    state.people.forEach(function (p, pi) {
      var card = ce('div', 'person');
      card.setAttribute('data-pid', p.id);

      var head = ce('div', 'phead');
      var av = ce('span', 'avatar', avatarOf(p.name));
      head.appendChild(av);

      var nameIn = ce('input');
      nameIn.type = 'text';
      nameIn.className = 'pname';
      nameIn.value = p.name || '';
      nameIn.placeholder = 'اسم الشخص';
      nameIn.setAttribute('aria-label', 'اسم الشخص');
      nameIn.oninput = function () {
        p.name = nameIn.value;
        av.textContent = avatarOf(p.name);
        save();
        updateReviewTotals();
      };
      head.appendChild(nameIn);

      var delP = ce('button', 'del', '✕');
      delP.type = 'button';
      delP.title = 'شيل الشخص';
      delP.onclick = function () {
        if (p.items.length && !confirm('تشيل ' + (p.name || 'الشخص') + ' وطلباته؟')) return;
        state.people = state.people.filter(function (x) { return x.id !== p.id; });
        save();
        renderReview();
      };
      head.appendChild(delP);
      card.appendChild(head);

      var itemsBox = ce('div', 'items');
      p.items.forEach(function (it) {
        itemsBox.appendChild(itemRow(p, it));
      });
      if (!p.items.length) {
        var empty = ce('p', 'small', 'مفيش طلبات لسه.');
        itemsBox.appendChild(empty);
      }
      card.appendChild(itemsBox);

      var addI = ce('button', 'addItem', '+ زوّد حاجة');
      addI.type = 'button';
      addI.onclick = function () {
        p.items.push(newItem('', 1, 0));
        save();
        renderReview();
        var cards = main.querySelectorAll('.person');
        var c = cards[pi];
        if (c) {
          var ins = c.querySelectorAll('.iname');
          if (ins.length) ins[ins.length - 1].focus();
        }
      };
      card.appendChild(addI);
      main.appendChild(card);
    });

    var addP = ce('button', 'btn plain', '+ زوّد شخص');
    addP.type = 'button';
    addP.onclick = function () {
      state.people.push(newPerson(''));
      save();
      renderReview();
      var names = main.querySelectorAll('.pname');
      if (names.length) names[names.length - 1].focus();
    };
    main.appendChild(addP);

    var sum = ce('div', 'sumline');
    sum.appendChild(ce('span', null, 'إجمالي الأكل'));
    var sumB = ce('b', null, money(totals().itemsTotal));
    sumB.id = 'sumItems';
    sum.appendChild(sumB);
    main.appendChild(sum);

    var next = ce('button', 'btn', 'كمّل للقسمة →');
    next.type = 'button';
    next.onclick = function () {
      var t = totals();
      if (t.itemsTotal <= 0) { toast('لسه مفيش أسعار — اكتب سعر كل حاجة'); return; }
      save();
      go('split');
    };
    main.appendChild(next);

    var back = ce('button', 'btn plain', '↩ رجوع');
    back.type = 'button';
    back.onclick = function () { save(); go('input'); };
    main.appendChild(back);
  }

  function itemRow(p, it) {
    var row = ce('div', 'item');
    row.setAttribute('data-iid', it.id);

    var top = ce('div', 'itop');
    var nameIn = ce('input');
    nameIn.type = 'text';
    nameIn.className = 'iname';
    nameIn.value = it.name || '';
    nameIn.placeholder = 'اسم الأكل';
    nameIn.setAttribute('aria-label', 'اسم الأكل');
    nameIn.oninput = function () { it.name = nameIn.value; save(); };
    top.appendChild(nameIn);

    var mvBtn = ce('button', 'del');
    mvBtn.type = 'button';
    mvBtn.title = 'انقل الحاجة لشخص تاني';
    mvBtn.setAttribute('aria-label', 'نقل الحاجة لشخص تاني');
    mvBtn.appendChild(icon('move'));
    mvBtn.onclick = function () { openMove(row, p, it); };
    top.appendChild(mvBtn);

    var delI = ce('button', 'del', '✕');
    delI.type = 'button';
    delI.title = 'شيل الحاجة';
    delI.onclick = function () {
      p.items = p.items.filter(function (x) { return x.id !== it.id; });
      save();
      renderReview();
    };
    top.appendChild(delI);
    row.appendChild(top);

    var bot = ce('div', 'ibot');

    var lq = ce('label');
    lq.appendChild(document.createTextNode('الكمية'));
    var qIn = ce('input');
    qIn.type = 'text';
    qIn.inputMode = 'numeric';
    qIn.className = 'iqty';
    qIn.value = String(toNum(it.qty) || 1);
    qIn.oninput = function () {
      var v = firstNum(qIn.value);
      it.qty = v === null ? 1 : Math.max(0, v);
      save();
      updateRowSub(row, it);
      updateReviewTotals();
    };
    qIn.onblur = function () { qIn.value = String(toNum(it.qty)); };
    lq.appendChild(qIn);
    bot.appendChild(lq);

    var lp = ce('label');
    lp.appendChild(document.createTextNode('السعر'));
    var pIn = ce('input');
    pIn.type = 'text';
    pIn.inputMode = 'decimal';
    pIn.className = 'iprice';
    pIn.value = String(toNum(it.price) || 0);
    pIn.oninput = function () {
      var v = firstNum(pIn.value);
      it.price = v === null ? 0 : Math.max(0, v);
      save();
      updateRowSub(row, it);
      updateReviewTotals();
    };
    pIn.onblur = function () { pIn.value = String(toNum(it.price)); };
    lp.appendChild(pIn);
    bot.appendChild(lp);

    var sub = ce('span', 'sub');
    row.appendChild(bot);
    row._sub = sub;
    updateRowSub(row, it);
    bot.appendChild(sub);

    return row;
  }

  function updateRowSub(row, it) {
    if (!row._sub) return;
    var v = (toNum(it.qty) || 0) * (toNum(it.price) || 0);
    row._sub.textContent = money(v);
  }

  function openMove(row, fromP, it) {
    var old = row.querySelector('.picker');
    if (old) { old.parentNode.removeChild(old); return; }
    var others = state.people.filter(function (x) { return x.id !== fromP.id; });
    if (!others.length) { toast('مفيش شخص تاني — زوّد شخص الأول'); return; }
    var box = ce('div', 'picker');
    box.appendChild(ce('span', null, 'انقل "' + (it.name || 'الحاجة') + '" لـ:'));
    others.forEach(function (o) {
      var b = ce('button', 'pick', o.name || 'شخص من غير اسم');
      b.type = 'button';
      b.onclick = function () {
        fromP.items = fromP.items.filter(function (x) { return x.id !== it.id; });
        o.items.push(it);
        save();
        renderReview();
        toast('اتنقلت لـ ' + (o.name || 'الشخص'));
      };
      box.appendChild(b);
    });
    row.appendChild(box);
  }

  function updateReviewTotals() {
    var s = $('#sumItems');
    if (s) s.textContent = money(totals().itemsTotal);
  }

  /* ============================================================
     شاشة القسمة
     ============================================================ */
  function renderSplit() {
    var main = $('#main');
    main.innerHTML = '';

    var t = totals();

    var card = ce('div', 'totalCard');
    card.appendChild(ce('span', null, 'إجمالي الفاتورة'));
    var strong = ce('strong');
    strong.appendChild(document.createTextNode(fmt(t.total)));
    var sm = ce('small', null, CONFIG.currency);
    strong.appendChild(sm);
    card.appendChild(strong);
    card.appendChild(ce('span', null, 'الأكل ' + money(t.itemsTotal) + ' + زيادات ' + money(t.extrasTotal)));
    main.appendChild(card);

    /* اسم الأوردر */
    var nameCard = ce('div', 'card');
    var nf = ce('div', 'field');
    nf.appendChild(ce('label', null, 'اسم الأوردر (اختياري)'));
    var ti = ce('input');
    ti.type = 'text';
    ti.value = state.title || '';
    ti.placeholder = 'مثال: عشاء الجمعة';
    ti.oninput = function () { state.title = ti.value; save(); updateSharePreview(); };
    nf.appendChild(ti);
    nameCard.appendChild(nf);
    main.appendChild(nameCard);

    /* الزيادات */
    var exCard = ce('div', 'card');
    exCard.appendChild(ce('h3', 'sec', 'التوصيل والخدمة والضريبة'));
    var grid = ce('div', 'extrasGrid');
    var FIELDS = [
      { k: 'delivery', label: 'توصيل' },
      { k: 'service', label: 'خدمة' },
      { k: 'tax', label: 'ضريبة' },
      { k: 'discount', label: 'خصم' }
    ];
    FIELDS.forEach(function (f) {
      var w = ce('div', 'field');
      w.appendChild(ce('label', null, f.label));
      var inp = ce('input');
      inp.type = 'text';
      inp.inputMode = 'decimal';
      inp.value = String(toNum(state.extras[f.k]) || 0);
      inp.oninput = function () {
        var v = firstNum(inp.value);
        state.extras[f.k] = v === null ? 0 : Math.max(0, v);
        save();
        updateSplitBody();
      };
      inp.onblur = function () { inp.value = String(toNum(state.extras[f.k])); };
      w.appendChild(inp);
      grid.appendChild(w);
    });
    exCard.appendChild(grid);

    var modeWrap = ce('div');
    modeWrap.style.marginTop = '14px';
    modeWrap.appendChild(ce('label', 'small', 'الزيادات تتقسم إزاي؟'));
    var seg = ce('div', 'seg');
    var bProp = ce('button', state.mode === 'prop' ? 'on' : '', 'بالنسبة لطلباتهم');
    bProp.type = 'button';
    bProp.onclick = function () { state.mode = 'prop'; save(); renderSplit(); };
    var bEq = ce('button', state.mode === 'equal' ? 'on' : '', 'بالتساوي على الكل');
    bEq.type = 'button';
    bEq.onclick = function () { state.mode = 'equal'; save(); renderSplit(); };
    seg.appendChild(bProp);
    seg.appendChild(bEq);
    modeWrap.appendChild(seg);
    exCard.appendChild(modeWrap);
    main.appendChild(exCard);

    /* الأنصبة */
    main.appendChild(ce('h3', 'sec', 'كل واحد بيدفع كام'));
    var body = ce('div');
    body.id = 'splitBody';
    main.appendChild(body);

    /* المشاركة */
    main.appendChild(ce('h3', 'sec', 'الرسالة اللي هتبعتها'));
    var pre = ce('pre', 'share');
    pre.id = 'sharePreview';
    main.appendChild(pre);

    var share = ce('button', 'btn lime');
    share.appendChild(icon('share'));
    share.appendChild(document.createTextNode('ابعت القسمة في الجروب'));
    share.type = 'button';
    share.onclick = function () {
      var txt = shareText();
      if (navigator.share) {
        navigator.share({ text: txt }).catch(function (e) {
          if (e && e.name === 'AbortError') return;
          copyText(txt).then(function () { toast('اتنسخت — الصقها في الجروب'); });
        });
      } else {
        copyText(txt).then(function () { toast('اتنسخت — الصقها في الجروب'); });
      }
    };
    main.appendChild(share);

    var copy = ce('button', 'btn plain');
    copy.appendChild(icon('copy'));
    copy.appendChild(document.createTextNode('انسخ بس'));
    copy.type = 'button';
    copy.onclick = function () {
      copyText(shareText()).then(function () { toast('اتنسخت ✓'); });
    };
    main.appendChild(copy);

    var back = ce('button', 'btn plain', '↩ رجوع للمراجعة');
    back.type = 'button';
    back.onclick = function () { save(); go('review'); };
    main.appendChild(back);

    updateSplitBody();
  }

  function updateSplitBody() {
    var body = $('#splitBody');
    if (!body) return;
    body.innerHTML = '';

    var s = split();

    if (s.total <= 0) {
      var w0 = ce('div', 'warnline', 'الإجمالي صفر — راجع الأسعار والزيادات.');
      body.appendChild(w0);
    }

    s.rows.forEach(function (r) {
      var row = ce('div', 'prow');
      var who = ce('div', 'who');
      who.appendChild(ce('b', null, r.name));
      if (r.adjusted) who.appendChild(ce('span', 'tag', 'متظبطة'));
      who.appendChild(ce('span', 'det', r.itemsSub === 0 && r.final === 0
        ? 'مفيش طلبات'
        : 'أكل ' + money(r.itemsSub) + ' + زيادات ' + money(r.extrasShare)));
      row.appendChild(who);
      var amt = ce('div', 'amt');
      amt.appendChild(document.createTextNode(fmt(r.final) + ' '));
      amt.appendChild(ce('small', null, CONFIG.currency));
      row.appendChild(amt);
      body.appendChild(row);
    });

    var sum = s.rows.reduce(function (a, r) { return a + r.final; }, 0);
    var ok = sum === s.total;
    var chk = ce('div', 'checkline', ok
      ? '✓ الحساب مظبوط — مجموع الأنصبة ' + money(sum) + ' زي الإجمالي بالظبط'
      : '⚠️ فيه فرق — مجموع الأنصبة ' + money(sum) + ' والإجمالي ' + money(s.total));
    body.appendChild(chk);

    if (s.remainder !== 0) {
      body.appendChild(ce('div', 'warnline', 'عملنا تقريب لأقرب جنيه، والفرق (' + money(Math.abs(s.remainder)) + ') اتحط على أكبر نصيب عشان المجموع يطابق الإجمالي بالظبط.'));
    }

    var parsed = toNum(state.parsedTotal);
    if (parsed > 0 && Math.abs(parsed - s.total) >= 1) {
      body.appendChild(ce('div', 'warnline', 'الأوردر الأصلي مكتوب فيه إجمالي ' + money(parsed) + '، والحساب هنا طالع ' + money(s.total) + '. راجع الأسعار أو الزيادات.'));
    }

    updateSharePreview();
  }

  function updateSharePreview() {
    var pre = $('#sharePreview');
    if (pre) pre.textContent = shareText();
  }

  /* ============================================================
     التشغيل
     ============================================================ */
  function resetAll() {
    state.step = 'input';
    state.title = '';
    state.people = [];
    state.extras = { delivery: 0, service: 0, tax: 0, discount: 0 };
    state.mode = 'prop';
    state.parsedTotal = 0;
    ui.text = '';
    ui.image = null;
    ui.transcript = '';
    clearSaved();
    render();
  }

  function init() {
    $('#appName').textContent = CONFIG.name;
    $('#appTag').textContent = CONFIG.tagline;
    $('#devName').textContent = CONFIG.developer;
    $('#devPhone').textContent = CONFIG.developerPhone;
    $('#footAbout').onclick = function () {
      state.stepBack = state.step === 'about' ? 'input' : state.step;
      go('about');
    };

    $('#btnReset').onclick = function () {
      if (state.people.length && !confirm('تبدأ أوردر جديد؟ اللي شغال عليه هيتشال.')) return;
      resetAll();
    };

    render();

    /* واجهة بسيطة للاختبار والصيانة */
    window.QASMAHA = {
      version: CONFIG.version,
      config: CONFIG,
      state: state,
      parse: parseOrderText,
      aiParse: aiParse,
      split: split,
      totals: totals,
      share: shareText,
      go: go,
      render: render
    };

    if ('serviceWorker' in navigator) {
      window.addEventListener('load', function () {
        navigator.serviceWorker.register('sw.js').catch(function () {});
      });
    }

    window.addEventListener('online', function () { /* بنستخدم الفحص وقت الطلب */ });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
