/* Course catalog extension point.
 *
 * Existing course cards are static HTML in each landing page. Courses added to
 * the root course-catalog.json are appended below them as extra cards. The
 * script is intentionally dependency-free and works without a build step.
 * Schema + how to add a course: docs/courses/README.md
 */
(function () {
  'use strict';

  var script = document.currentScript;
  var box = document.getElementById('more-courses');
  if (!script || !box || !window.fetch) return;

  var match = /^(zh|en|de)/i.exec((document.documentElement.lang || 'zh').toLowerCase());
  var lang = match ? match[1].toLowerCase() : 'zh';
  var TONES = { blue: 1, red: 1, gold: 1, ink: 1, teal: 1, violet: 1 };
  var ID_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function cardOf(course) {
    var text = course.text && course.text[lang];
    var link = course.links && course.links[lang];
    if (!text || !text.title || !link || typeof link !== 'string') return null;

    var path = link.replace(/^\/+/, '');
    if (!path || /^[a-z][a-z0-9+.-]*:/i.test(path) || path.split('/').indexOf('..') !== -1) return null;

    var card = el('article', 'card course');
    if (ID_RE.test(course.id)) card.id = 'course-' + course.id;
    if (course.tone && TONES[course.tone]) card.style.setProperty('--c', 'var(--' + course.tone + ')');

    var tags = el('div', 'tags');
    (Array.isArray(text.tags) ? text.tags : []).forEach(function (tag) { tags.appendChild(el('span', '', String(tag))); });
    card.appendChild(tags);
    card.appendChild(el('h2', '', String(text.title)));
    card.appendChild(el('p', 'desc', String(text.desc || '')));

    var list = el('ul', 'grow');
    (Array.isArray(text.bullets) ? text.bullets : []).forEach(function (bullet) { list.appendChild(el('li', '', String(bullet))); });
    card.appendChild(list);

    var linkEl = el('a', 'go');
    /* 课程页面三种语言共用一份，语言写在网址里 */
    linkEl.setAttribute('href', '../' + path + (lang === 'zh' ? '' : '?lang=' + lang));
    linkEl.appendChild(el('span', '', String(text.cta || text.title)));
    var arrow = el('span', 'arrow', '\u2192');
    arrow.setAttribute('aria-hidden', 'true');
    linkEl.appendChild(arrow);
    card.appendChild(linkEl);
    return card;
  }

  fetch(new URL('../../course-catalog.json', script.src).href, { cache: 'no-cache' })
    .then(function (response) {
      if (!response.ok) throw new Error('HTTP ' + response.status);
      return response.json();
    })
    .then(function (catalog) {
      if (!catalog || catalog.schemaVersion !== 1 || !Array.isArray(catalog.courses)) {
        throw new Error('unsupported course-catalog.json schema');
      }
      var cards = catalog.courses
        .filter(function (course) { return course && course.status === 'live'; })
        .sort(function (a, b) {
          var ao = typeof a.order === 'number' ? a.order : 100;
          var bo = typeof b.order === 'number' ? b.order : 100;
          return ao === bo ? String(a.id).localeCompare(String(b.id)) : ao - bo;
        })
        .map(cardOf)
        .filter(Boolean);
      if (!cards.length) return;
      cards.forEach(function (card) { box.appendChild(card); });
      box.setAttribute('data-course-count', String(cards.length));
      box.style.removeProperty('display');
    })
    .catch(function (error) {
      if (window.console && console.warn) console.warn('[course-catalog] ' + (error && error.message || error));
    });
})();
