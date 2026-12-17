// Calcule la moyenne d'une liste de notes (sur 20)
function moyenne(notes) {
  if (notes.length === 0) return 0;
  const somme = notes.reduce((total, n) => total + n, 0);
  return Math.round((somme / notes.length) * 100) / 100;
}

// Donne la mention correspondant à une moyenne
function mention(moy) {
  if (moy >= 16) return "Très bien";
  if (moy >= 14) return "Bien";
  if (moy >= 12) return "Assez bien";
  if (moy >= 10) return "Passable";
  return "Non validé";
}

if (typeof module !== "undefined") module.exports = { moyenne, mention };