/* Studio Hull: a working 5-second interactive preview of the owner Action Inbox.
   Sample data on this page only — nothing is saved or sent. */
(function () {
  'use strict';
  var d = document, root = d.getElementById('aiApp');
  if (!root) return;
  var STAGES = [['new', 'New quote'], ['replied', 'Replied'], ['booked', 'Booked']];
  var SAMPLE = [
    { id: 1, who: 'Sample customer A', job: 'Switchboard upgrade', when: '8 min ago', stage: 'new', msg: 'Hi, our switchboard still has old fuses. Can you quote to replace it? Weekdays suit us best.' },
    { id: 2, who: 'Sample cafe B', job: 'New website', when: '1 h ago', stage: 'new', msg: 'We have an old site that is hard to read on phones. What would a new one cost?' },
    { id: 3, who: 'Sample motel C', job: 'Group booking, 6 rooms', when: '3 h ago', stage: 'new', msg: 'Do you have six rooms for two nights in March? We need parking for a bus.' },
    { id: 4, who: 'Sample plumber D', job: 'Hot water replacement', when: 'Yesterday', stage: 'replied', msg: 'Our hot water unit is leaking. Can someone look at it this week?' },
    { id: 5, who: 'Sample winery E', job: 'Tasting for 12', when: '2 days ago', stage: 'booked', day: 'Friday', msg: 'We would like a tasting for twelve, with a cheese board.' }
  ];
  var DAYS = ['Tuesday', 'Wednesday', 'Thursday'];
  var items, tab, open, note;
  function reset() { items = SAMPLE.map(function (x) { return Object.assign({}, x); }); tab = 'new'; open = 1; note = ''; }
  function at(stage) { return items.filter(function (x) { return x.stage === stage; }); }
  function get(id) { return items.filter(function (x) { return x.id === id; })[0]; }

  function detail(x) {
    if (!x) return '<div class="ai-none"><b>Nothing waiting here.</b><p>Pick another tab, or start the preview again.</p></div>';
    var act = '';
    if (x.stage === 'new') act = '<label class="ai-lab" for="aiReply">Your reply</label><textarea id="aiReply" rows="3">Thanks for getting in touch. Yes, we can help. I will send you a price today.</textarea><button type="button" class="btn" data-do="reply">Reply</button>';
    if (x.stage === 'replied') act = '<p class="ai-sent">You replied. Pick a day to mark this job booked:</p><span class="ai-lab" id="aiDay">Mark Booked</span><div class="ai-days" role="group" aria-labelledby="aiDay">' + DAYS.map(function (n) { return '<button type="button" data-do="book" data-day="' + n + '">Mark booked · ' + n + '</button>'; }).join('') + '</div>';
    if (x.stage === 'booked') act = '<p class="ai-sent"><i aria-hidden="true">&#10003;</i> Booked for ' + x.day + '. All done here (preview only — nothing sent).</p>';
    return '<p class="ai-who">' + x.who + ', ' + x.when + '</p><h3 tabindex="-1">' + x.job + '</h3><p class="ai-msg">' + x.msg + '</p>' + act;
  }

  function render() {
    var list = at(tab);
    if (!list.some(function (x) { return x.id === open; })) open = list.length ? list[0].id : 0;
    root.innerHTML =
      '<div class="ai-bar"><b>Action Inbox</b><span class="ai-tag">Try the owner Action Inbox — live preview, nothing sent</span><span class="ai-cost">Action Inbox preview · static hosting A$0/mo (live back end priced upfront)</span><button type="button" data-do="reset">Start again</button></div>' +
      '<div class="ai-tabs" role="group" aria-label="Stage">' + STAGES.map(function (s, i) {
        return (i ? '<i aria-hidden="true">&rarr;</i>' : '') + '<button type="button" data-tab="' + s[0] + '" aria-pressed="' + (s[0] === tab) + '">' + s[1] + ' <em>' + at(s[0]).length + '</em></button>';
      }).join('') + '</div>' +
      '<div class="ai-main"><ul class="ai-list">' + list.map(function (x) {
        return '<li><button type="button" data-open="' + x.id + '" aria-pressed="' + (x.id === open) + '"><b>' + x.job + '</b><span>' + x.who + '</span><small>' + (x.stage === 'booked' ? x.day : x.when) + '</small></button></li>';
      }).join('') + '</ul><div class="ai-detail">' + detail(get(open)) + '</div></div>' +
      '<p class="ai-note" role="status">' + note + '</p>';
  }
  function focus(sel) { var e = root.querySelector(sel); if (e) e.focus({ preventScroll: true }); }

  root.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    var x = get(open);
    if (b.dataset.tab) { tab = b.dataset.tab; note = ''; render(); focus('[data-tab="' + tab + '"]'); }
    else if (b.dataset.open) { open = +b.dataset.open; note = ''; render(); focus('[data-open="' + open + '"]'); }
    else if (b.dataset.do === 'reset') { reset(); render(); focus('[data-tab="new"]'); }
    else if (b.dataset.do === 'reply') { x.stage = 'replied'; tab = 'replied'; note = 'Moved to Replied — now pick a day to Mark Booked. Preview only: nothing was sent.'; render(); focus('.ai-detail h3'); }
    else if (b.dataset.do === 'book') { x.stage = 'booked'; x.day = b.dataset.day; tab = 'booked'; note = 'Marked Booked for ' + x.day + '. Preview only: nothing was saved or sent.'; render(); focus('.ai-detail h3'); }
  });
  reset(); render();

  /* Open immediately on wide desktop (>=1100px) so visitors feel the console in 5 seconds; stay neatly folded on phone/tablet */
  var fold = root.closest('details[data-wide-open]');
  if (fold && matchMedia('(min-width:1100px)').matches) fold.open = true;
})();
