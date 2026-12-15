// Shared loader for the lesson. The key is never embedded in published files.
(() => {
  "use strict";
  const storageKey = "spatial12.mapsDemoKey.v1";
  const panel = document.getElementById("maps-key-panel");
  let loaded = false;
  let saved = "";
  try { saved = sessionStorage.getItem(storageKey) || ""; } catch (_) {}
  const form = document.createElement("form");
  const label = document.createElement("label");
  const field = document.createElement("input");
  field.type = "password";
  field.autocomplete = "off";
  field.placeholder = "個人のDemo Key";
  field.required = true;
  label.textContent = "Demo Key：";
  label.append(field);
  const submit = document.createElement("button");
  submit.type = "submit"; submit.textContent = "地図を読み込む";
  const clear = document.createElement("button");
  clear.type = "button"; clear.textContent = "キーを変更・消去";
  const status = document.createElement("p");
  status.setAttribute("role","status");
  form.append(label, submit, clear, status);
  panel.append(form);
  function load(key) {
    if (loaded) return;
    key = key.trim();
    if (!key) { status.textContent = "Demo Keyを入力してください。"; return; }
    loaded = true;
    field.value = "";
    field.disabled = submit.disabled = true;
    try { sessionStorage.setItem(storageKey,key); } catch (_) {}
    status.textContent = "地図を読み込んでいます。";
    const url = new URL("https://maps.googleapis.com/maps/api/js");
    url.searchParams.set("key",key);
    url.searchParams.set("callback","initMap");
    url.searchParams.set("libraries","marker");
    url.searchParams.set("loading","async");
    const script = document.createElement("script");
    script.async = true;
    script.src = url.toString();
    script.onerror = () => { status.textContent = "地図を読み込めません。通信やキーを確認してください。"; };
    const original = window.initMap;
    window.initMap = () => {
      try { original(); status.textContent = "地図を表示しました。"; }
      catch (e) { status.textContent = "地図の初期化エラー：" + e.message; }
    };
    window.gm_authFailure = () => {
      status.textContent = "APIキーが無効、制限対象、または利用枠超過の可能性があります。";
    };
    document.head.append(script);
  }
  form.addEventListener("submit",e=>{e.preventDefault();load(field.value);});
  clear.addEventListener("click",()=>{
    try { sessionStorage.removeItem(storageKey); } catch (_) {}
    location.reload();
  });
  if (saved) load(saved);
})();
