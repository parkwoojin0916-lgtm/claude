/* 박우진의 문제 풀이장 — 앱 로직
   데이터는 data/passage1~4.js 에서 window.PASSAGES 로 들어옵니다. */
(function () {
  'use strict';

  var PASSAGES = (window.PASSAGES || []).slice().sort(function (a, b) {
    return (a.slot || 0) - (b.slot || 0);
  });

  var CIRCLED = ['①', '②', '③', '④', '⑤', '⑥', '⑦'];
  var STORE_KEY = 'pwj-munje-v1';

  var state = {
    current: 0,
    answers: {},   // { "1-3": 2 }  지문슬롯-문항번호 : 선택한 선지 index
    graded: {}     // { "1": true } 지문별 채점 여부
  };

  /* ---------- 저장 ---------- */
  function load() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        var saved = JSON.parse(raw);
        state.answers = saved.answers || {};
        state.graded = saved.graded || {};
      }
    } catch (e) { /* 저장소를 못 쓰면 그냥 넘어갑니다 */ }
  }
  function save() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({
        answers: state.answers,
        graded: state.graded
      }));
    } catch (e) { /* ignore */ }
  }

  /* ---------- 유틸 ---------- */
  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }
  function key(slot, qnum) { return slot + '-' + qnum; }
  function hasContent(p) {
    return !!(p && p.questions && p.questions.length);
  }

  /* ---------- 탭 ---------- */
  function renderNav() {
    var nav = document.getElementById('passageNav');
    nav.innerHTML = '';
    PASSAGES.forEach(function (p, i) {
      var btn = el('button', 'tab' + (hasContent(p) ? ' has-content' : ''));
      btn.type = 'button';
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', i === state.current ? 'true' : 'false');

      btn.appendChild(el('span', 'dot'));
      btn.appendChild(el('span', null, '지문 ' + (p.slot || i + 1)));

      if (p.navLabel) {
        btn.appendChild(el('span', 'tab-score', p.navLabel));
      } else if (hasContent(p)) {
        var res = resultOf(p);
        btn.appendChild(el('span', 'tab-score',
          state.graded[p.slot] ? (res.correct + '/' + res.total) : (res.answered + '/' + res.total)));
      } else {
        btn.appendChild(el('span', 'tab-score', '준비 중'));
      }

      btn.addEventListener('click', function () {
        state.current = i;
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
      nav.appendChild(btn);
    });
    nav.setAttribute('role', 'tablist');
  }

  /* ---------- 채점 결과 ---------- */
  function resultOf(p) {
    var total = p.questions.length, correct = 0, answered = 0;
    p.questions.forEach(function (q) {
      var picked = state.answers[key(p.slot, q.number)];
      if (picked != null) {
        answered++;
        if (picked === q.answer - 1) correct++;
      }
    });
    return { total: total, correct: correct, answered: answered };
  }

  /* ---------- 지문 ---------- */
  function renderPassage(p) {
    var panel = el('section', 'passage-panel');

    var head = el('div', 'passage-head');
    var h = el('h2');
    if (p.questionRange) {
      h.appendChild(el('span', 'passage-range', '[' + p.questionRange + ']'));
    }
    h.appendChild(document.createTextNode(p.title || ('지문 ' + p.slot)));
    head.appendChild(h);
    if (p.meta) head.appendChild(el('span', 'passage-meta', p.meta));
    panel.appendChild(head);

    var body = el('div', 'passage-body');
    body.innerHTML = p.text || '';
    if (p.source) {
      body.appendChild(el('p', 'passage-source', '— ' + p.source));
    }
    panel.appendChild(body);

    return panel;
  }

  /* ---------- 문제 ---------- */
  function renderQuestion(p, q) {
    var isGraded = !!state.graded[p.slot];
    var k = key(p.slot, q.number);
    var picked = state.answers[k];
    var right = q.answer - 1;

    var card = el('article', 'q-card');
    card.id = 'q-' + p.slot + '-' + q.number;
    if (isGraded && picked != null) {
      card.classList.add(picked === right ? 'is-correct' : 'is-wrong');
    }
    if (isGraded) card.classList.add('graded');

    var head = el('div', 'q-head');
    head.appendChild(el('span', 'q-num', String(q.number)));
    head.appendChild(el('div', 'q-stem', q.stem));
    card.appendChild(head);

    var tags = el('div', 'q-tags');
    if (q.type) tags.appendChild(el('span', 'q-tag', q.type));
    if (q.points) tags.appendChild(el('span', 'q-tag points', q.points + '점'));
    if (q.level) tags.appendChild(el('span', 'q-tag', q.level));
    if (tags.children.length) card.appendChild(tags);

    if (q.bogi) {
      card.appendChild(el('div', 'bogi', q.bogi));
    }

    var list = el('ul', 'choices');
    q.choices.forEach(function (text, i) {
      var li = document.createElement('li');
      var b = el('button', 'choice');
      b.type = 'button';
      b.appendChild(el('span', 'num', CIRCLED[i] || String(i + 1)));
      b.appendChild(el('span', 'txt', text));

      if (!isGraded) {
        if (picked === i) b.classList.add('selected');
        b.addEventListener('click', function () {
          state.answers[k] = i;
          save();
          render();
          var target = document.getElementById(card.id);
          if (target) target.scrollIntoView({ block: 'nearest' });
        });
      } else {
        if (i === right) {
          b.classList.add('answer');
          b.appendChild(el('span', 'verdict', '정답'));
        }
        if (picked === i && i !== right) {
          b.classList.add('picked-wrong');
          b.appendChild(el('span', 'verdict', '내 선택'));
        }
      }
      li.appendChild(b);
      list.appendChild(li);
    });
    card.appendChild(list);

    if (isGraded) {
      card.appendChild(buildExplain(q, picked));
    } else {
      var foot = el('div', 'q-foot');
      var rv = el('button', 'btn-reveal', '이 문제만 정답·해설 보기');
      rv.type = 'button';
      rv.addEventListener('click', function () {
        foot.replaceWith(buildExplain(q, picked, true));
      });
      foot.appendChild(rv);
      card.appendChild(foot);
    }

    return card;
  }

  function buildExplain(q, picked, soloReveal) {
    var box = el('div', 'explain');
    box.appendChild(el('h4', null, '해설'));

    var line = '정답 ' + (CIRCLED[q.answer - 1] || q.answer);
    if (picked != null && !soloReveal) {
      line += picked === q.answer - 1 ? ' — 맞혔습니다.' : ' / 내 선택 ' + (CIRCLED[picked] || picked + 1);
    }
    box.appendChild(el('p', 'answer-line', line));

    if (q.explanation) box.appendChild(el('p', null, q.explanation));

    if (q.choiceNotes && q.choiceNotes.length) {
      var ul = el('ul');
      q.choiceNotes.forEach(function (note, i) {
        if (!note) return;
        ul.appendChild(el('li', null, '<b>' + (CIRCLED[i] || i + 1) + '</b> ' + note));
      });
      if (ul.children.length) box.appendChild(ul);
    }

    if (q.tip) box.appendChild(el('div', 'tip', '💡 ' + q.tip));
    return box;
  }

  /* ---------- 빈 지문 ---------- */
  function renderEmpty(p) {
    var box = el('div', 'empty');
    box.appendChild(el('span', 'icon', '📄'));
    box.appendChild(el('h2', null, '지문 ' + p.slot + ' — 아직 등록 전입니다'));
    box.appendChild(el('p', null,
      (p.placeholder || '여기에 내신 지문과 문제가 들어갑니다.') +
      '<br>지문을 보내 주시면 이 자리에 채워 드려요.'));
    return box;
  }

  /* ---------- 하단 채점 바 ---------- */
  function renderScoreBar(p) {
    var bar = document.getElementById('scoreBar');
    var summary = document.getElementById('scoreSummary');
    var gradeBtn = document.getElementById('gradeBtn');
    var resetBtn = document.getElementById('resetBtn');

    if (!hasContent(p)) { bar.hidden = true; return; }
    bar.hidden = false;

    var res = resultOf(p);
    var isGraded = !!state.graded[p.slot];

    if (isGraded) {
      var pts = 0, maxPts = 0;
      p.questions.forEach(function (q) {
        var v = Number(q.points) || 0;
        maxPts += v;
        if (state.answers[key(p.slot, q.number)] === q.answer - 1) pts += v;
      });
      summary.innerHTML =
        '<span class="pill done">채점 완료</span>' +
        '<strong>' + res.correct + ' / ' + res.total + '</strong> 문항 정답' +
        (maxPts ? ' · <strong>' + (Math.round(pts * 10) / 10) + '</strong> / ' + (Math.round(maxPts * 10) / 10) + '점' : '');
      gradeBtn.textContent = '채점 결과 보는 중';
      gradeBtn.disabled = true;
    } else {
      summary.innerHTML =
        '<span class="pill">풀이 중</span>' +
        '<strong>' + res.answered + ' / ' + res.total + '</strong> 문항 선택함';
      gradeBtn.textContent = '채점하기';
      gradeBtn.disabled = res.answered === 0;
    }

    gradeBtn.onclick = function () {
      state.graded[p.slot] = true;
      save();
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    resetBtn.onclick = function () {
      p.questions.forEach(function (q) { delete state.answers[key(p.slot, q.number)]; });
      delete state.graded[p.slot];
      save();
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
  }

  /* ---------- 전체 렌더 ---------- */
  function render() {
    var p = PASSAGES[state.current];
    var main = document.getElementById('main');
    main.innerHTML = '';

    renderNav();

    if (!p) { return; }

    if (!hasContent(p)) {
      main.appendChild(renderEmpty(p));
      renderScoreBar(p);
      return;
    }

    main.appendChild(renderPassage(p));

    var qPanel = el('div', 'question-panel');
    var lastRound = null;
    p.questions.forEach(function (q) {
      var r = q.round || 1;
      if (r !== lastRound) {
        lastRound = r;
        var rounds = p.rounds || {};
        var info = rounds[r];
        if (info) {
          var div = el('div', 'round-sep');
          div.appendChild(el('span', 'round-no', r + '회차'));
          div.appendChild(el('span', 'round-label', info));
          qPanel.appendChild(div);
        }
      }
      qPanel.appendChild(renderQuestion(p, q));
    });
    main.appendChild(qPanel);

    renderScoreBar(p);
  }

  /* ---------- 타이머 ---------- */
  (function timer() {
    var seconds = 0, running = false, handle = null;
    var valueEl = document.getElementById('timerValue');
    var btn = document.getElementById('timerBtn');

    function paint() {
      var m = Math.floor(seconds / 60), s = seconds % 60;
      valueEl.textContent = (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
    }
    btn.addEventListener('click', function () {
      if (running) {
        clearInterval(handle);
        running = false;
        btn.textContent = '계속';
        btn.classList.remove('running');
      } else {
        handle = setInterval(function () { seconds++; paint(); }, 1000);
        running = true;
        btn.textContent = '멈춤';
        btn.classList.add('running');
      }
    });
    btn.addEventListener('dblclick', function () {
      seconds = 0; paint();
    });
    paint();
  })();

  /* ---------- 시작 ---------- */
  load();
  // 내용이 있는 첫 지문으로 시작
  var firstWithContent = PASSAGES.findIndex(hasContent);
  state.current = firstWithContent >= 0 ? firstWithContent : 0;
  render();
})();
