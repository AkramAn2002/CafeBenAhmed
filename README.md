# Café Ben Ahmed — base de la plateforme (Next.js + MongoDB)

Base réutilisable par **Akram & Salma** pour les sites de cafés, restaurants et traiteurs :
vitrine avec scène 3D, menu QR / NFC par table, appel du serveur, boutique avec commande
WhatsApp, livraison, et espace gérant. Chaque client = même code, réglages différents.

## Ce qui est inclus

| Partie | Contenu |
|---|---|
| **Vitrine** `/` | Hero 3D (React Three Fiber, tasse animée qui suit la souris), produits mis en avant avec cartes 3D inclinables, infos pratiques. |
| **Menu** `/menu` | Catégories, recherche visuelle, fiche produit, formats/prix, FR / عربي (RTL), épuisé, spécialité du jour. |
| **Table** `/menu?table=5` | Lien du QR ou du tag NFC → bouton « Appeler le serveur » (commande, addition, autre). |
| **Commande** | Panier → livraison / retrait / à table → enregistrée en base → récapitulatif envoyé sur WhatsApp. Prix recalculés côté serveur. |
| **Espace gérant** `/admin` | Tableau de bord + appels en direct, produits (ajout, modification, aperçu, disponible/épuisé), catégories, commandes et statuts, tables avec QR imprimables et liens NFC, paramètres (couleurs, contact, fonctionnalités). |
| **Flexible** | Tout est piloté depuis **Paramètres** : type d'établissement, couleurs du thème, livraison, commande, service à table, arabe. |
| **Responsive** | Mobile d'abord (menu), tablette/ordinateur (vitrine et admin). Respecte « réduire les animations ». |

## Démarrer en local

Prérequis : Node 20+ et une base MongoDB (gratuite sur [MongoDB Atlas](https://www.mongodb.com/atlas), offre M0).

```bash
npm install
cp .env.example .env.local      # puis remplir les valeurs
npm run seed                    # crée le compte gérant + menu de démonstration
npm run dev                     # http://localhost:3000
```

- Espace gérant : http://localhost:3000/admin (identifiants = `ADMIN_EMAIL` / `ADMIN_PASSWORD`)
- Menu d'une table : http://localhost:3000/menu?table=3
- Repartir de la démo : `npm run seed -- --reset`

### Variables d'environnement

| Variable | Rôle |
|---|---|
| `MONGODB_URI` | Chaîne de connexion Atlas (`mongodb+srv://…/cafebenahmed`) |
| `AUTH_SECRET` | Clé de signature des sessions (32+ caractères aléatoires : `openssl rand -base64 32`) |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Compte gérant créé par `npm run seed` |
| `NEXT_PUBLIC_SITE_URL` | URL publique du site, utilisée dans les QR codes et liens NFC |

⚠️ Ne jamais committer `.env.local`.

## Structure

```
src/
  app/
    page.tsx                 Vitrine (hero 3D)
    menu/page.tsx            Menu client (QR / NFC)
    admin/login              Connexion gérant
    admin/(panel)/…          Tableau de bord, produits, catégories, commandes, tables, paramètres
    api/…                    API REST (produits, catégories, tables, commandes, appels, paramètres, auth, health)
  components/
    three/                   Scène 3D (chargée côté navigateur uniquement)
    menu/MenuClient.tsx      Menu, panier, commande, appel serveur
    admin/                   Écrans de gestion
    ui/                      TiltCard 3D, images
  lib/                       DB, auth (JWT en cookie httpOnly), validation (zod), données, i18n
  models/                    Schémas Mongoose
  proxy.ts                   Protège /admin (Next 16 : remplace middleware.ts)
scripts/seed.ts              Données de démo + compte gérant
```

Stack : Next.js 16 (App Router, Cache Components), React 19, Tailwind CSS 4, MongoDB / Mongoose, zod,
React Three Fiber, Motion, lucide-react.

## Intégrer le design (prochaine étape)

Le design visuel est volontairement simple pour accueillir votre maquette :

1. **Couleurs** : variables dans `src/app/globals.css` (`--brand`, `--accent`, `--bg`, `--fg`) — modifiables aussi depuis *Paramètres*.
2. **Typographies** : `--font-display`, `--font-body`, `--font-arabic` dans `globals.css` (ajouter les polices via `next/font` en ligne).
3. **Écrans** : chaque page est un composant isolé (`page.tsx` + composant client) ; on remplace le balisage sans toucher à l'API.
4. **3D** : `src/components/three/HeroScene.tsx` (remplaçable par un modèle `.glb` exporté de Blender).

## NFC par table

1. Dans *Tables QR / NFC*, copier le lien de la table (ex. `https://votresite.ma/menu?table=4`).
2. Avec l'app **NFC Tools** (Android / iPhone) : *Écrire* → *Ajouter un enregistrement* → *URL* → coller → approcher le tag NTAG213/215.
3. Tester avec un téléphone : le menu s'ouvre directement avec le bouton d'appel de la table 4.

## Hébergement

- **Vercel** : importer le repo, renseigner les variables d'environnement. L'offre *Hobby* est réservée à un usage non commercial ; pour un client, prévoir *Pro*.
- **MongoDB Atlas M0** : gratuit (512 Mo). Autoriser l'accès réseau depuis Vercel (`0.0.0.0/0` ou intégration Vercel).

## Feuille de route (à ajouter sur cette base)

- [ ] Intégration de la maquette validée
- [ ] Upload de photos (Cloudinary) depuis l'admin
- [ ] Notifications temps réel (SSE / Pusher) au lieu du rafraîchissement toutes les 5 s
- [ ] Plusieurs comptes (serveurs) et rôles
- [ ] Statistiques des ventes
- [ ] Multi-établissements (un déploiement par client ou un seul pour tous)

---
Réalisé par Akram & Salma.
