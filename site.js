// SIGNAL 페이지: version.json을 읽어 버전, 날짜, 크기, 바뀐 점과 다운로드 버튼을 채운다.
// 읽지 못해도 나머지 글은 그대로 보인다. 받은 내용은 모양을 검사하고, 글자로만 넣는다.

// 게임 파일을 올려 둔 곳. 아직 정하지 않아서 비어 있고, 비어 있으면 버튼이 "준비 중입니다"로 나온다.
// 정해지면 이 한 줄만 고친다. 예: "https://github.com/아이디/저장소/releases/download/"
// 실제로 받는 주소는 여기에 "v0.5.0/SIGNAL-0.5.0.zip"처럼 버전과 파일 이름을 붙인 것이다.
const RELEASES = "";

(function () {
  "use strict";
  const root = document.documentElement.dataset.root || "";       // draft_a, draft_b에서는 "../"
  const all = (name) => document.querySelectorAll(`[data-${name}]`);
  const fill = (name, text) => all(name).forEach((e) => { e.textContent = text; e.hidden = !text; });
  const released = /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/releases\/download\/$/.test(RELEASES);

  function button(text, address) {
    all("download").forEach((e) => {
      e.textContent = text;
      if (address) e.setAttribute("href", address); else e.removeAttribute("href");
      e.setAttribute("aria-disabled", address ? "false" : "true");
    });
  }

  function check(info) {
    const version = String(info && info.version);
    if (!/^\d{1,5}\.\d{1,5}\.\d{1,5}$/.test(version)) throw new Error("version");
    const date = /^(\d{4})-(\d{2})-(\d{2})$/.exec(info.date);
    const size = Number.isFinite(info.size) && info.size > 0 ? Math.max(1, Math.round(info.size / 1e6)) + "MB" : "";
    const notes = (Array.isArray(info.notes) ? info.notes : []).filter((n) => typeof n === "string" && n.trim()).slice(0, 12).map((n) => n.slice(0, 200));
    return { version, date: date ? `${+date[1]}년 ${+date[2]}월 ${+date[3]}일` : "", size, notes, file: info.file === `SIGNAL-${version}.zip` ? info.file : "" };
  }

  function show(info) {
    fill("version", info.version);
    fill("date", info.date);
    fill("size", info.size);
    all("detail").forEach((e) => { e.hidden = !e.querySelector("[data-date],[data-size],[data-version]").textContent; });
    all("notes").forEach((list) => {
      list.replaceChildren(...info.notes.map((n) => { const li = document.createElement("li"); li.textContent = n; return li; }));
    });
    if (!released) button("준비 중입니다", "");
    else if (!info.file) button("지금은 받을 수 없습니다", "");
    else button("다운로드", `${RELEASES}v${info.version}/${info.file}`);
    document.documentElement.dataset.state = "ready";
  }

  function fail() {
    // 버전을 모르면 파일 이름도 모르므로, 받는 곳이 정해져 있을 때는 그 목록으로 보낸다
    if (released) button("다운로드 목록 열기", RELEASES.replace(/download\/$/, "latest")); else button("준비 중입니다", "");
    all("detail").forEach((e) => { e.hidden = true; });
    document.documentElement.dataset.state = "failed";              // 스타일이 [data-failed]를 보여 준다
  }

  fetch(root + "version.json", { cache: "no-cache" })
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then((info) => show(check(info)))
    .catch(fail);

  // 있으면 보여 주는 그림 (images/character.webp처럼 나중에 넣는 것). 없으면 자리도 차지하지 않는다
  all("optional").forEach((figure) => {
    const img = figure.querySelector("img");
    img.addEventListener("load", () => { figure.hidden = false; });
    img.src = img.dataset.src;
  });

  // 메뉴에서 지금 보고 있는 부분에 표시한다
  const links = [...document.querySelectorAll("nav a[href^='#']")];
  const parts = links.map((a) => document.getElementById(a.hash.slice(1))).filter(Boolean);
  function mark() {
    let now = null;
    for (const p of parts) if (p.getBoundingClientRect().top < innerHeight * 0.4) now = p;
    if (now && innerHeight + scrollY >= document.documentElement.scrollHeight - 4) now = parts[parts.length - 1];
    links.forEach((a) => { if (now && a.hash === "#" + now.id) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
  }
  if (parts.length) { addEventListener("scroll", mark, { passive: true }); addEventListener("resize", mark); mark(); }
})();
