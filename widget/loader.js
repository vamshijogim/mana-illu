// Mana Illu Today tile. Paste this once into a new script in the free Scriptable app, then add a Scriptable widget and pick this script.
// Each time it runs it takes the newest tile from the Mana Illu site, and keeps the last copy for when the phone is offline.
const fm = FileManager.local(), path = fm.joinPath(fm.documentsDirectory(), "mana-today.js");
let code = null;
try { const r = new Request("https://vamshijogim.github.io/mana-illu/widget/today.js"); r.timeoutInterval = 10; code = await r.loadString(); if (code.indexOf("MANA_TODAY") >= 0) fm.writeString(path, code); else code = null; } catch (e) {}
if (!code && fm.fileExists(path)) code = fm.readString(path);
if (code) await eval("(async () => {\n" + code + "\n})()"); else { const w = new ListWidget(); w.addText("Mana Illu: no internet yet"); Script.setWidget(w); Script.complete(); }
