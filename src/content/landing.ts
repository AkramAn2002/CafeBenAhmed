/**
 * Contenu propre à la page d'accueil de ce client (photos, textes, horaires).
 * Pour un autre client : remplacer les photos dans /public/photos et ces textes.
 */
export const landing = {
  intro: {
    // Couleurs de départ de l'animation d'ouverture (l'or de l'enseigne), avant celles du logo.
    from: ["#1c1712", "#c99b4f"],
    line: "Café · Salon de thé · Ben Ahmed",
  },
  hero: {
    kicker: "Café · Salon de thé · Al Islah, Ben Ahmed",
    titleTop: "Le goût",
    titleAccent: "du fait maison,",
    titleBottom: "chaque jour.",
    text: "Pâtisseries, cookies gourmands, mocktails et petits-déjeuners — préparés sur place, à savourer en salle ou à recevoir chez vous.",
    photos: {
      main: { src: "/photos/enseigne.jpg", alt: "L'enseigne dorée Délices Makroum et trois mocktails" },
      a: { src: "/photos/millefeuille.jpg", alt: "Mille-feuille glacé" },
      b: { src: "/photos/cookies.jpg", alt: "Assiette de cookies gourmands" },
      c: { src: "/photos/pomme.jpg", alt: "Dessert signature en forme de pomme dorée" },
    },
  },
  marquee: ["Cookies gourmands", "Mille-feuille", "Mocktails maison", "Msemen au miel", "Thé à la menthe", "Desserts signature", "Petit-déjeuner"],
  creations: [
    { src: "/photos/cookies.jpg", title: "Cookies gourmands", text: "Pistache, chocolat, framboise, Oreo… cuits chaque matin.", span: "md:row-span-2", pos: "center" },
    { src: "/photos/millefeuille.jpg", title: "Mille-feuille", text: "Feuilletage croustillant, crème pâtissière vanille.", span: "", pos: "center" },
    { src: "/photos/pomme.jpg", title: "Dessert signature", text: "Mousse légère et cœur fondant, en trompe-l’œil.", span: "", pos: "center 70%" },
    { src: "/photos/enseigne.jpg", title: "Mocktails maison", text: "Fruits frais, sans alcool, servis en grand verre.", span: "md:col-span-2", pos: "center 84%" },
  ],
  hours: { open: 7, close: 24, timeZone: "Africa/Casablanca" },
  // Badge suspendu : affiche le produit coché « Spécialité du jour » jusqu'à l'heure indiquée.
  promo: { label: "Menu du jour", until: 24 },
  instagram: "delices_makroum",
} as const;
