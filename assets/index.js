// 一覧の正本は notes.json。このスクリプトはそれを読んで目次にする。
(function () {
  var listEl = document.getElementById("note-list");
  var countEl = document.getElementById("note-count");
  var emptyEl = document.getElementById("note-empty");
  var errorEl = document.getElementById("note-error");
  var statusEl = document.getElementById("note-status");
  var input = document.getElementById("q");
  var form = document.getElementById("search-form");
  var notes = [];
  var loaded = false;

  input.addEventListener("input", function () {
    if (loaded) render(input.value);
  });

  function safeHref(href) {
    if (typeof href !== "string") return "";
    if (!/^notes\/[A-Za-z0-9][A-Za-z0-9._-]*\.html$/.test(href)) return "";
    return href;
  }

  function formatDate(iso) {
    var match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
    if (!match) return iso || "";
    return Number(match[1]) + "年" + Number(match[2]) + "月" + Number(match[3]) + "日";
  }

  function render(query) {
    var q = query.trim().toLowerCase();
    var visible = notes.filter(function (note) {
      if (!q) return true;
      var haystack = [note.title].concat(note.tags || []).join("\n").toLowerCase();
      return haystack.indexOf(q) !== -1;
    });

    listEl.textContent = "";
    visible.forEach(function (note, index) {
      var li = document.createElement("li");
      li.className = "note-card";

      var link = document.createElement("a");
      link.className = "note-link";
      link.href = note.href;

      var title = document.createElement("span");
      title.className = "note-title";
      var number = document.createElement("span");
      number.className = "note-index";
      number.setAttribute("aria-hidden", "true");
      number.textContent = (index + 1) + ".";
      var name = document.createElement("span");
      name.className = "note-name";
      name.textContent = note.title;
      title.appendChild(number);
      title.appendChild(name);

      var date = document.createElement("time");
      date.dateTime = note.date;
      date.textContent = formatDate(note.date);

      var summary = document.createElement("span");
      summary.className = "note-summary";
      summary.textContent = note.summary;

      var tags = document.createElement("span");
      tags.className = "tags";
      tags.setAttribute("aria-label", "タグ");
      (note.tags || []).forEach(function (tag) {
        var chip = document.createElement("span");
        chip.className = "tag";
        chip.textContent = tag;
        tags.appendChild(chip);
      });

      link.appendChild(title);
      link.appendChild(date);
      link.appendChild(summary);
      link.appendChild(tags);
      li.appendChild(link);
      listEl.appendChild(li);
    });

    countEl.textContent = visible.length + "件";
    emptyEl.hidden = visible.length !== 0;
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
  });

  fetch("notes.json")
    .then(function (response) {
      if (!response.ok) throw new Error("status " + response.status);
      return response.json();
    })
    .then(function (data) {
      if (!Array.isArray(data)) throw new Error("notes.json は配列です");
      notes = data.filter(function (note) {
        return note && typeof note.title === "string" && safeHref(note.href);
      }).map(function (note) {
        return {
          title: note.title,
          date: typeof note.date === "string" ? note.date : "",
          summary: typeof note.summary === "string" ? note.summary : "",
          tags: Array.isArray(note.tags) ? note.tags.filter(function (tag) {
            return typeof tag === "string";
          }) : [],
          href: safeHref(note.href)
        };
      });
      statusEl.hidden = true;
      loaded = true;
      render(input.value);
    })
    .catch(function () {
      statusEl.hidden = true;
      errorEl.hidden = false;
    });
})();
