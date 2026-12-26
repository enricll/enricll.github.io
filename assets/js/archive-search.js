(function () {
  "use strict";

  var archive = document.querySelector(".catalog");
  if (!archive) return;

  var form = archive.querySelector("form");
  var search = archive.querySelector("#archive-search");
  var topics = archive.querySelectorAll("[data-topic]");
  var status = archive.querySelector("#archive-results");
  var groups = Array.prototype.slice.call(archive.querySelectorAll("[data-archive-group]"));
  var entries = Array.prototype.slice.call(archive.querySelectorAll("[data-archive-post]"));
  var indexPromise = null;
  var sequence = 0;
  const toggle = form.querySelector('#tag-toggle');
  const panel = form.querySelector('#tag-panel');
  const list = form.querySelector('#tag-list');
  const finder = form.querySelector('#tag-search');
  const active = form.querySelector('#active-tag');
  const labels = new Map(JSON.parse(document.getElementById('archive-tags').textContent));
  const counts = new Map();
  const postTags = new Map();
  let selectedTag = '';
  entries.forEach(entry => {
    const tags = new Set(entry.dataset.tags.trim().split(/\s+/).filter(Boolean));
    postTags.set(entry, tags);
    tags.forEach(tag => counts.set(tag, (counts.get(tag) || 0) + 1));
  });
  const buttons = Array.from(labels.keys())
    .sort((a,b) => labels.get(a).localeCompare(labels.get(b), 'ca', {numeric:true}))
    .map(tag => {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.tag = tag;
      button.textContent = labels.get(tag);
      const count = document.createElement('span');
      count.textContent = counts.get(tag);
      button.append(count);
      button.addEventListener('click', () => chooseTag(tag === selectedTag ? '' : tag));
      list.append(button);
      return button;
    });

  function normalize(value) {
    return (value || "")
      .toLocaleLowerCase("ca")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim();
  }

  function getIndex() {
    if (!indexPromise) {
      indexPromise = fetch(archive.getAttribute("data-search-index"))
        .then(function (response) {
          if (!response.ok) throw new Error("No s'ha pogut carregar l'índex");
          return response.json();
        });
    }
    return indexPromise;
  }

  function update() {
    var currentSequence = ++sequence;
    var query = normalize(search.value);
    var terms = query.split(/\s+/).filter(Boolean);
    var topic = archive.querySelector('[data-topic][aria-pressed="true"]').dataset.topic;
    var selectedCategory = topic === 'tot' ? '' : topic;
    var hasFilters = terms.length || selectedCategory || selectedTag;
    active.hidden = !selectedTag;
    active.textContent = selectedTag ? labels.get(selectedTag) + '  ×' : '';
    active.setAttribute('aria-label', 'Treu l’etiqueta ' + (labels.get(selectedTag) || ''));
    buttons.forEach(button => button.setAttribute('aria-pressed', button.dataset.tag === selectedTag));
    var searchableTextByUrl = null;

    function applyFilter() {
      if (currentSequence !== sequence) return;
      var visibleTotal = 0;

      entries.forEach(function (entry) {
        var link = entry.querySelector("h3 a");
        var url = link ? link.getAttribute("href") : "";
        var metadata = normalize(entry.getAttribute("data-search") + " " + entry.textContent);
        var fullText = searchableTextByUrl && searchableTextByUrl[url] ? searchableTextByUrl[url] : "";
        var text = metadata + " " + fullText;
        var matchesText = terms.every(function (term) { return text.indexOf(term) !== -1; });
        var categories = (entry.getAttribute("data-categories") || "").split(/\s+/);
        var matchesCategory = !selectedCategory || categories.indexOf(selectedCategory) !== -1;
        var visible = matchesText && matchesCategory && (!selectedTag || postTags.get(entry).has(selectedTag));
        entry.hidden = !visible;
        if (visible) visibleTotal += 1;
      });

      groups.forEach(function (group, index) {
        var groupEntries = group.querySelectorAll("[data-archive-post]");
        var visibleInGroup = Array.prototype.some.call(groupEntries, function (entry) { return !entry.hidden; });
        group.hidden = !visibleInGroup;
        archive.querySelector('a[href="#'+group.id+'"]').hidden = group.hidden;
      });
      archive.querySelector('.shelf').hidden = !visibleTotal;
      status.hidden = !hasFilters;
      status.textContent = visibleTotal ? visibleTotal + (visibleTotal === 1 ? ' article' : ' articles') : 'Cap article coincideix amb la cerca.';
    }
    if (query.length >= 2) {
      status.hidden = false;

      status.textContent = "Cercant dins dels articles…";
      getIndex().then(function (posts) {
        var index = Object.create(null);
        posts.forEach(function (post) { index[post.url] = normalize(post.text); });
        searchableTextByUrl = index;
        applyFilter();
      }).catch(function () {
        searchableTextByUrl = null;
        applyFilter();
        status.textContent += " (cerca limitada a títols i etiquetes)";
      });
    } else {
      applyFilter();
    }
  }

  form.addEventListener("submit", function (event) { event.preventDefault(); });
  function filterTags() {
    const term = normalize(finder.value);
    buttons.forEach(button => button.hidden = !normalize(labels.get(button.dataset.tag)).includes(term));
    panel.querySelector('[role=status]').hidden = buttons.some(button => !button.hidden);
  }
  function showPanel(open) {
    panel.hidden = !open;
    toggle.setAttribute('aria-expanded', open);
    finder.value = '';
    filterTags();
    list.scrollTop = 0;
  }
  function save(replace) {
    const url = new URL(location.href);
    const topic = form.querySelector('[data-topic][aria-pressed=true]').dataset.topic;
    url.hash = '';
    url.searchParams.delete('etiquetes');
    Object.entries({tag:selectedTag, tema:topic === 'tot' ? '' : topic, q:search.value.trim()})
      .forEach(([key,value]) => value ? url.searchParams.set(key,value) : url.searchParams.delete(key));
    if (url.href !== location.href) history[replace ? 'replaceState' : 'pushState'](null, '', url);
    update();
  }
  function chooseTag(tag) {
    selectedTag = tag;
    showPanel(false);
    toggle.focus({preventScroll:true});
    save();
  }
  function selectTopic(button) {
    topics.forEach(item => item.setAttribute('aria-pressed', item === button));
  }
  function restore() {
    const params = new URLSearchParams(location.search);
    selectedTag = labels.has(params.get('tag')) ? params.get('tag') : '';
    search.value = params.get('q') || '';
    selectTopic(Array.from(topics).find(b => b.dataset.topic === params.get('tema')) || topics[0]);
    showPanel(params.has('etiquetes'));
    update();
  }
  toggle.addEventListener('click', () => showPanel(panel.hidden));
  finder.addEventListener('input', filterTags);
  panel.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      showPanel(false);
      toggle.focus();
    }
  });
  active.addEventListener('click', () => chooseTag(''));
  topics.forEach(button => button.addEventListener('click', () => {
    selectTopic(button);
    save();
  }));
  form.addEventListener('reset', event => {
    event.preventDefault();
    search.value = '';
    selectTopic(topics[0]);
    chooseTag('');
  });
  search.addEventListener('input', () => save(true));
  window.addEventListener('popstate', restore);
  form.hidden = false;
  restore();
}());
