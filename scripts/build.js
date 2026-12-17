// Prépare le dossier dist/ qui sera publié sur GitHub Pages
const fs = require("fs");
fs.rmSync("dist", { recursive: true, force: true });
fs.mkdirSync("dist/src", { recursive: true });
fs.copyFileSync("index.html", "dist/index.html");
fs.copyFileSync("src/notes.js", "dist/src/notes.js");
console.log("Build terminé : dossier dist/ prêt");