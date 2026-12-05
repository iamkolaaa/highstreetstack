// Pearls Tutors: the chooser, reveals and the enquiry form.
(function () {
  var root = document.documentElement;
  var PRICE = {
    home: { name: 'One to one at your home', one: 50, block: 450, n: 10, per: '£45', unit: 'ten' },
    online: { name: 'One to one on Zoom', one: 35, block: 315, n: 10, per: '£31.50', unit: 'ten' },
    library: { name: 'Small group at a library', one: 15, block: 80, n: 6, per: '£13.33', unit: 'a six-week block' }
  };

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelectorAll('video').forEach(function (v) { v.pause(); });
  }
  requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.add('is-ready'); }); });

  // chooser
  var form = document.getElementById('chooser');
  if (form) {
    var result = document.getElementById('result');
    var NEED = {
      catch_up: 'We would start with the topics your child missed or never quite got, using their own books, and fill the gaps one at a time.',
      confidence: 'We would go at your child\'s pace, in questions they can get right, and build up from there.',
      exams: 'We would go through past-paper questions, find where marks are being lost and work on those first.'
    };
    var WHERE = {
      home: 'Pupils learn better in their own space, with their own books to hand and no audience.',
      online: 'Zoom fits around a busy week, with no travel.',
      library: 'The library group is the lowest-cost way to start, with up to six pupils.'
    };
    var YEAR = { ks3: 'Years 7 to 9: ', y10: 'Year 10: ', y11: 'Year 11: ' };
    var update = function (animate) {
      var yr = form.year.value, need = form.need.value, where = form.where.value;
      var key = where === 'unsure' ? 'home' : where;
      var p = PRICE[key];
      var recOn = key !== 'library';
      document.getElementById('rec-wrap').hidden = !recOn; document.getElementById('rec-note').hidden = !recOn;
      var rec = recOn && document.getElementById('rec').checked;
      var one = p.one + (rec ? 5 : 0), blk = p.block + (rec ? 40 : 0), per = rec ? '£' + ((p.block + 40) / p.n).toFixed(2).replace(/\.00$/, '') : p.per;
      document.getElementById('r-name').textContent = p.name;
      document.getElementById('r-price').textContent = '£' + one + ' a session, or £' + blk + ' for ' + p.unit + ' (' + per + ' each)' + (rec ? ', with audio recording.' : '.');
      var lead = where === 'unsure' ? 'If you are not sure, I would start at home. ' : '';
      document.getElementById('r-why').textContent = lead + WHERE[key] + ' ' + NEED[need];
      var yrName = form.year.options[form.year.selectedIndex].text;
      var needName = { catch_up: 'Catch up', confidence: 'Build confidence', exams: 'Exam prep and top grades' }[need];
      var body = 'Hello,\n\nI would like to book the free 20-minute call.\n\nPupil\'s year: ' + yrName + '\nWhat they need: ' + needName + '\nSuggested option: ' + p.name + (rec ? ' with audio recording (parent\'s written consent needed)' : '') + '\n\nThank you';
      document.getElementById('r-btn').href = 'mailto:hello@pearlstutors.co.uk?subject=' + encodeURIComponent('Free 20-minute call: ' + p.name) + '&body=' + encodeURIComponent(body);
      if (animate) { result.classList.remove('pop'); void result.offsetWidth; result.classList.add('pop'); }
    };
    form.addEventListener('change', function () { update(true); });
    update(false);
  }

  // reveals: once, never leaves content hidden
  var targets = document.querySelectorAll('[data-reveal], .plate, .prices-head, .contact');
  if (!('IntersectionObserver' in window)) {
    targets.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    targets.forEach(function (el) { io.observe(el); });
    setTimeout(function () {
      targets.forEach(function (el) { var r = el.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) el.classList.add('is-in'); });
    }, 2500);
  }

  // enquiry: the email is built in the visitor's own app; nothing is sent from the page
  var enq = document.getElementById('enquiry');
  if (enq) {
    enq.addEventListener('submit', function (e) {
      e.preventDefault();
      var d = new FormData(enq);
      var name = (d.get('Name') || '').toString().trim();
      var body = 'Hello,\n\nI would like to book the free 20-minute call.\n\nPupil\'s year: ' + d.get('Year') + '\nSubject: ' + d.get('Subject') + '\nWhere to learn: ' + d.get('Session type') + '\n\n' + (name ? 'Thank you,\n' + name : 'Thank you');
      location.href = 'mailto:hello@pearlstutors.co.uk?subject=' + encodeURIComponent('Free 20-minute call: ' + d.get('Session type')) + '&body=' + encodeURIComponent(body);
    });
  }
})();
