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
    var topic = archive.querySelector('[aria-pressed="true"]').dataset.topic;
    var selectedCategory = topic === 'tot' ? '' : topic;
    var hasFilters = terms.length || selectedCategory;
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
        var visible = matchesText && matchesCategory;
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
  function select(button) {
    topics.forEach(item => item.setAttribute('aria-pressed', item === button));
    update();
  }
  topics.forEach(button => button.addEventListener('click', () => select(button)));
  form.addEventListener('reset', () => setTimeout(() => select(topics[0]), 0));
  search.addEventListener('input', update);
  form.hidden = false;
  update();
}());
