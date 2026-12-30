/* سياسة الخصوصية من لوحة الإدارة: نفس النص الذي يعرضه التطبيق
   (الحقل privacy في app/config، وقراءته عامة).

   النص المكتوب في privacy.html يبقى كما هو إن لم تُحفظ السياسة من اللوحة بعد،
   أو تعذّر الاتصال، أو كان JavaScript مقفلًا: الصفحة لا تظهر فارغة أبدًا. */
(function () {
  'use strict';
  var URL = 'https://firestore.googleapis.com/v1/projects/siyanati-d5a8e'
    + '/databases/(default)/documents/app/config?mask.fieldPaths=privacy';

  function parse(doc) {
    var p = doc.fields && doc.fields.privacy && doc.fields.privacy.mapValue && doc.fields.privacy.mapValue.fields;
    var text = p && p.text && p.text.stringValue;
    if (!text || !text.trim()) return null;
    return { text: text, updatedAt: p.updatedAt && p.updatedAt.timestampValue };
  }

  // كل نص يدخل كنص لا كـ HTML، والبريد وحده يصير رابطًا.
  function add(parent, tag, value) {
    var el = document.createElement(tag);
    value.split(/([\w.+-]+@[\w-]+(?:\.[\w-]+)+)/).forEach(function (part, i) {
      if (i % 2 === 0) return el.append(part);
      var a = document.createElement('a');
      a.href = 'mailto:' + part;
      a.className = 'mono';
      a.textContent = part;
      el.append(a);
    });
    parent.append(el);
  }

  // نص واحد متصل، والسطر الذي يبدأ بـ # عنوان.
  function show(policy) {
    var out = document.createDocumentFragment();
    policy.text.split('\n').forEach(function (raw) {
      var line = raw.trim();
      var value = line.replace(/^#+\s*/, '');
      if (value) add(out, line.charAt(0) === '#' ? 'h2' : 'p', value);
    });
    document.getElementById('policy').replaceChildren(out);
    if (policy.updatedAt) {
      document.getElementById('policy-updated').textContent = 'آخر تحديث: '
        + new Intl.DateTimeFormat('ar-u-nu-latn-ca-gregory', { month: 'long', year: 'numeric', timeZone: 'Asia/Riyadh' })
          .format(new Date(policy.updatedAt));
    }
  }

  fetch(URL)
    .then(function (res) { if (!res.ok) throw new Error('HTTP ' + res.status); return res.json(); })
    .then(function (doc) { var policy = parse(doc); if (policy) show(policy); })
    .catch(function (err) { console.warn('privacy', err); });
})();
