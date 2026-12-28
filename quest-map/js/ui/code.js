/* Code that looks like VS Code: coloured words, line numbers, dark background.
   Quest.code(text, file, marks)  -> HTML, one div per line. file: "a.py", "ci.yml"... decides the language.
                                     marks: [[from, to, tooltip], ...] parts that explain themselves (see Quest.explain)
   Quest.editor(textarea, file)   -> the same look for a text field that the player types in. file: a name or a function.
                                     Call textarea.paint() after setting its value from code. */
(function () {
  const Q = window.Quest,
    esc = Q.esc;
  // c comment, s string, n number, k flow words, b other words of the language, f function, t type or module, v name, p the rest
  const FLOW =
      /^(import|from|as|return|if|elif|else|for|while|in|with|raise|try|except|finally|assert|yield|break|continue|pass|del|await)$/,
    WORD = /^(def|class|lambda|and|or|not|is|None|True|False|global|nonlocal|async|self)$/;
  const PY =
    /(#[^\n]*)|([rbuRBU]?(?:"""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)))|([fFrRbBuU]{0,2}(?:"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?))|(\b\d[\w.]*)|([^\W\d]\w*)|(\s+|[^\w\s#"']+)/g;
  function python(src) {
    const out = [];
    let m,
      line = "";
    PY.lastIndex = 0;
    while ((m = PY.exec(src))) {
      const [t, com, doc, str, num, id] = m;
      if (com) out.push(["c", t]);
      else if (doc) out.push(["s", t]);
      else if (str && /^[rRbB]?[fF]/.test(t))
        for (const x of t.split(/(\{[^{}]*\})/)) x && out.push([/^\{/.test(x) ? "v" : "s", x]);
      else if (str) out.push(["s", t]);
      else if (num) out.push(["n", t]);
      else if (id)
        out.push([
          FLOW.test(t)
            ? "k"
            : WORD.test(t)
              ? "b"
              : /^\s*(import|from)\b[^#]*$/.test(line) && !/\bimport\b.*\w/.test(line.replace(/^\s*import/, ""))
                ? "t"
                : /^\s*\(/.test(src.slice(PY.lastIndex))
                  ? /^[A-Z]/.test(t)
                    ? "t"
                    : "f"
                  : /^[A-Z][a-z]/.test(t)
                    ? "t"
                    : "v",
          t
        ]);
      else out.push(["p", t]);
      line = (line + t).split("\n").pop();
    }
    return out;
  }
  const by = (re, kinds) => (src) => {
    const out = [];
    let at = 0,
      m;
    re.lastIndex = 0;
    while ((m = re.exec(src))) {
      if (!m[0]) {
        re.lastIndex++;
        continue;
      }
      if (m.index > at) out.push(["p", src.slice(at, m.index)]);
      out.push([kinds[m.slice(1).findIndex((x) => x !== undefined)], m[0]]);
      at = re.lastIndex;
    }
    if (at < src.length) out.push(["p", src.slice(at)]);
    return out;
  };
  const LANG = {
    py: python,
    data: by(
      /(#[^\n]*)|(^\s*\[+[^\]\n]+\]+)|(^[ \t]*(?:- )?"?[\w./-]+"?(?=\s*[:=]))|("[^"\n]*"|'[^'\n]*')|(\b(?:true|false|null)\b)|(\b\d[\d.]*\b)/gm,
      ["c", "t", "v", "s", "b", "n"]
    ),
    json: by(/("(?:\\.|[^"\\])*"(?=\s*:))|("(?:\\.|[^"\\])*")|(\b(?:true|false|null)\b)|(-?\b\d[\d.]*\b)/g, [
      "v",
      "s",
      "b",
      "n"
    ]),
    md: by(/(^#+ [^\n]*)|(`[^`\n]+`)|(\*\*[^*\n]+\*\*)|(\]\([^)\n]*\))/gm, ["b", "s", "f", "t"]),
    ignore: by(/(#[^\n]*)|(\*+)/g, ["c", "k"]),
    docker: by(
      /(#[^\n]*)|(^(?:FROM|RUN|COPY|WORKDIR|CMD|EXPOSE|ENV|ENTRYPOINT|USER|ARG|ADD|VOLUME)\b|\bAS\b)|("[^"\n]*")|(--[\w-]+(?:=\S+)?)/gm,
      ["c", "k", "s", "v"]
    ),
    term: by(
      /(^\$ [^\n]*)|(^[^\n]*(?:Error|ERROR|error|fatal|failed|Exited)[^\n]*)|(\b200 OK\b|\bCACHED\b|\bUp \d[^\n]*)|(#[^\n]*)/gm,
      ["f", "e", "g", "c"]
    ),
    diff: by(/(^\+[^\n]*)|(^-[^\n]*)|(^@@[^\n]*)/gm, ["g", "e", "f"]),
    text: (s) => [["p", s]]
  };
  const lang = (f) =>
    /Dockerfile/.test(f)
      ? "docker"
      : /^term/.test(f)
        ? "term"
        : /diff$/.test(f)
          ? "diff"
          : /\.py$/.test(f)
            ? "py"
            : /\.(ya?ml|toml|dvc|cfg)$|\.env/.test(f)
              ? "data"
              : /\.(ipynb|json)$/.test(f)
                ? "json"
                : /\.md$/.test(f)
                  ? "md"
                  : /ignore$/.test(f)
                    ? "ignore"
                    : "text";
  Q.langName = (f) =>
    ({
      py: "Python",
      json: "Notebook",
      md: "Markdown",
      ignore: "Ignore",
      text: "Text",
      docker: "Dockerfile",
      term: "Terminal",
      diff: "Change"
    })[lang(f)] || (/toml$/.test(f) ? "TOML" : /env/.test(f) ? "Settings" : "YAML");

  Q.code = function (src, file = "a.py", marks = []) {
    const open = (m) => `<span class="tipword" tabindex="0" data-tip="${esc(m[2])}">`,
      lines = [""];
    let at = 0,
      on = null;
    const put = (h) => (lines[lines.length - 1] += h);
    for (const [k, text] of LANG[lang(file)](src)) {
      // cut each word where a marked part or a line begins or ends
      let i = 0;
      while (i < text.length) {
        const m = marks.find((x) => at < x[1] && at >= x[0]) || null,
          nextMark = marks.find((x) => x[0] > at);
        let end = Math.min(text.length, i + (m ? m[1] - at : nextMark ? nextMark[0] - at : Infinity));
        const nl = text.indexOf("\n", i);
        if (nl >= 0 && nl < end) end = nl === i ? i + 1 : nl;
        const part = text.slice(i, end);
        if (m !== on) {
          if (on) put("</span>");
          if (m) put(open(m));
          on = m;
        }
        if (part === "\n") {
          if (on) put("</span>");
          put("\n");
          lines.push(on ? open(on) : "");
        } else put(k === "p" ? esc(part) : `<span class="t${k}">${esc(part)}</span>`);
        at += end - i;
        i = end;
      }
    }
    if (on) put("</span>");
    return lines.map((l) => `<div class="ln">${l || "\n"}</div>`).join("");
  };

  Q.editor = function (area, file) {
    const wrap = document.createElement("div"),
      back = document.createElement("pre"),
      inner = document.createElement("div");
    wrap.className = "ed";
    back.className = "vs";
    back.setAttribute("aria-hidden", "true");
    area.replaceWith(wrap);
    back.append(inner);
    wrap.append(back, area);
    const move = () => {
      inner.style.transform = `translate(${-area.scrollLeft}px,${-area.scrollTop}px)`;
    };
    area.paint = () => {
      wrap.hidden = area.hidden;
      inner.style.width = area.clientWidth + "px";
      inner.innerHTML = Q.code(area.value, typeof file === "function" ? file() : file);
      move();
    };
    area.addEventListener("input", area.paint);
    area.addEventListener("scroll", move);
    new ResizeObserver(() => {
      inner.style.width = area.clientWidth + "px";
    }).observe(area);
    area.paint();
  };
})();
