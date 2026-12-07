# Site vitrine Qylot

## Site en ligne

https://neotookthepill.github.io/qylot-site/

Le site est publié automatiquement par GitHub Pages depuis la branche `main`.

Site statique autonome : `index.html`, `styles.css`, `script.js`, `assets/`.

## Tester en local

```bash
cd site
python3 -m http.server 8080
```

Ouvrir : http://localhost:8080

## Déployer

### Cloudflare Pages
- Create a project → Direct upload
- Dossier : `site`
- Domaine : `qylot.fr` ou `www.qylot.fr`

### Netlify
- Add new site → Deploy manually
- Glisser le dossier `site`

### GitHub Pages
- Publier le contenu de `site/` sur la branche `gh-pages`.

## À remplacer avant publication

- `contact@qylot.fr` par l’adresse réelle
- les tarifs si la grille change
- les mentions légales et la politique de confidentialité
- le domaine dans les balises Open Graph
