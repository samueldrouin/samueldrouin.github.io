/*
  RÉFÉRENCEMENT (Google) — génère les pages que Google peut lire et indexer :
    /photographie/<projet>/   une vraie adresse par projet (ouvre le site sur ce projet)
    /video/  /etalonnage/  /info/
    /photographe-…-maurice/   une page par métier (immobilier, entreprise, restaurant…)
    sitemap.xml
  Lancer après avoir ajouté un projet :   node outils/seo.js
*/
const fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, "..");
global.window = {};
["assets/photos.js", "assets/data.js", "assets/ajouts.js", "videos.js"].forEach(f => { try { require(path.join(ROOT, f)); } catch (e) {} });
const S = window.SITE, PH = window.PHOTOS;
/* adresse du site : le nom de domaine du fichier CNAME s'il existe (ex. samueldrouin.com) */
let CN = ""; try { CN = fs.readFileSync(path.join(ROOT, "CNAME"), "utf8").trim(); } catch (e) {}
const URL0 = "https://" + (CN || "samueldrouin.github.io") + "/";
const CSP = '<meta http-equiv="Content-Security-Policy" content="default-src \'self\'; script-src \'self\' \'unsafe-inline\'; style-src \'self\' \'unsafe-inline\' https://fonts.googleapis.com; font-src \'self\' https://fonts.gstatic.com; img-src \'self\' data: blob: https:; media-src \'self\' blob: https:; frame-src https://www.youtube-nocookie.com https://www.youtube.com https://player.vimeo.com https://drive.google.com; connect-src \'self\'; object-src \'none\'; base-uri \'self\'; form-action \'self\'; upgrade-insecure-requests">\n<meta name="referrer" content="strict-origin-when-cross-origin">';
const html0 = fs.readFileSync(path.join(ROOT, "index.html"), "utf8")
  .replace(/\n<nav class="seo-nav"[\s\S]*?<\/nav>/, "")
  .replace(/<main id="main" tabindex="-1">[\s\S]*?<\/main>/, '<main id="main" tabindex="-1"></main>');
const VER = (html0.match(/\?v=([\w]+)/) || [])[1] || "1";
const L = x => typeof x === "string" ? x : (x && x.fr) || "";
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const proj = s => S.projets[s];
function images(slug) {
  const p = proj(slug); if (!p) return [];
  return (PH[p.dossier] || []).filter(x => !(p.partie && x[3] !== p.partie) && !(p.sauf && p.sauf.includes(x[0])));
}
function ordered(slug) {
  const p = proj(slug); let l = images(slug);
  if (p.lignes) { const o = {}; let k = 0; p.lignes.flat().forEach(n => { if (o[n] == null) o[n] = k++; }); l = l.map((x, i) => [o[x[0]] != null ? o[x[0]] : 1e6 + i, x]).sort((a, b) => a[0] - b[0]).map(x => x[1]); }
  return l;
}
function cover(slug) { const p = proj(slug), l = images(slug); return (p.couverture && l.find(x => x[0] === p.couverture)) || l[0]; }
const src = (slug, x, small) => "photos/" + proj(slug).dossier + (small ? "/min/" : "/") + x[0] + ".jpg";

/* ---- métiers : une page d'atterrissage chacun ---- */
const METIERS = [
  { id: "immobilier", url: "photographe-immobilier-maurice", nav: "Photographe immobilier",
    projets: ["ocean-villa", "villa-anahita", "villa-horizon", "villa-la-plage", "le-dalblair", "bluemoon-villa", "yesterday-rodrigues", "details"],
    h1: "Photographe immobilier et hôtelier à l’île Maurice",
    title: "Photographe immobilier à l’île Maurice | Villas, hôtels | Samuel Drouin",
    desc: "Photographie immobilière à l’île Maurice : villas, hôtels, résidences et lieux d’exception, en photo, en film et par drone. Samuel Drouin, photographe.",
    txt: ["Une maison se vend d’abord en image. Je photographie villas, hôtels et résidences à l’île Maurice en cherchant la lumière juste : celle du matin sur une terrasse, celle qui entre doucement dans une chambre.",
      "Intérieurs, extérieurs, détails, vues aériennes par drone et films courts : des images pensées pour les annonces, les sites web et les réseaux sociaux, livrées prêtes à publier."] },
  { id: "corporate", url: "photographe-entreprise-maurice", nav: "Photographe d’entreprise",
    h1: "Photographe d’entreprise à l’île Maurice",
    title: "Photographe d’entreprise à l’île Maurice | Corporate | Samuel Drouin",
    desc: "Photographie d’entreprise à l’île Maurice : équipes, savoir-faire, chantiers, usines et campagnes. Photo et film corporate par Samuel Drouin.",
    txt: ["Les équipes, les gestes, les lieux où l’on travaille : je photographie les entreprises telles qu’elles sont, avec simplicité et précision.",
      "Portraits d’équipe, reportages sur site, images de chantier ou d’atelier, événements et films courts pour la communication interne et externe, à l’île Maurice et à l’étranger."] },
  { id: "restauration", url: "photographe-restaurant-maurice", nav: "Photographe culinaire",
    h1: "Photographe culinaire et de restaurants à l’île Maurice",
    title: "Photographe culinaire et restaurant à l’île Maurice | Samuel Drouin",
    desc: "Photographie culinaire à l’île Maurice : restaurants, chefs, plats et vidéos verticales pour les réseaux sociaux. Samuel Drouin, photographe et vidéaste.",
    txt: ["Une assiette, un geste de chef, la chaleur d’un four : je photographie et je filme les cuisines pour donner faim, sans artifice.",
      "Photos de plats, de salle et d’équipe, et formats verticaux pour Instagram et TikTok, pour les restaurants et les marques alimentaires de l’île Maurice."] },
  { id: "bienetre", url: "photographe-beaute-bien-etre-maurice", nav: "Beauté et bien-être",
    h1: "Photographe beauté et bien-être à l’île Maurice",
    title: "Photographe beauté et bien-être à l’île Maurice | Samuel Drouin",
    desc: "Photographie beauté et bien-être à l’île Maurice : salons, spas, soins et académies. Photo et vidéo par Samuel Drouin.",
    txt: ["Des gestes précis, une lumière douce, un moment pour soi : je photographie et je filme les salons de beauté, les soins et les lieux de bien-être.",
      "Des images calmes et élégantes pour les sites, les réseaux sociaux et les supports de présentation, à l’île Maurice."] },
  { id: "enfance", url: "photographe-ecole-creche-maurice", nav: "Écoles et crèches",
    h1: "Photographe pour écoles et crèches à l’île Maurice",
    title: "Photographe école et crèche à l’île Maurice | Samuel Drouin",
    desc: "Photographie et vidéo pour écoles, crèches et projets éducatifs à l’île Maurice : la vie de l’école, les enfants et les équipes. Samuel Drouin.",
    txt: ["La vie d’une école tient dans des moments simples : un regard, un jeu, une main levée. Je les photographie avec discrétion et bienveillance.",
      "Reportages, portraits d’équipes et interviews filmées pour les écoles, les crèches et les projets éducatifs de l’île Maurice."] },
  { id: "associations", url: "photographe-evenement-maurice", nav: "Événements",
    h1: "Photographe d’événements et d’associations à l’île Maurice",
    title: "Photographe événementiel à l’île Maurice | Samuel Drouin",
    desc: "Photographie d’événements à l’île Maurice : journées d’entreprise, actions solidaires et associations. Reportage photo et vidéo par Samuel Drouin.",
    txt: ["Une journée solidaire, une équipe réunie, une action qui rassemble : je raconte les événements par l’image, au plus près des gens.",
      "Reportages photo et vidéo pour les entreprises, les fondations et les associations de l’île Maurice."] },
  { id: "terroir", url: "photographe-agriculture-environnement-maurice", nav: "Agriculture et environnement",
    h1: "Photographe agriculture et environnement à l’île Maurice",
    title: "Photographe agriculture et environnement à l’île Maurice | Samuel Drouin",
    desc: "Photographie agriculture et environnement à l’île Maurice : la terre, ceux qui la cultivent et ceux qui la protègent. Photo et film par Samuel Drouin.",
    txt: ["La terre, les mains qui la travaillent, la mer qu’on protège : je photographie et je filme ceux qui font vivre l’île au plus près du vivant.",
      "Reportages pour les producteurs, les marques du terroir mauricien et les projets environnementaux."] },
  { id: "coulisses", url: "photographe-tournage-maurice", nav: "Coulisses de tournage",
    h1: "Photographe de plateau et coulisses de tournage à l’île Maurice",
    title: "Photographe de plateau et coulisses de tournage à Maurice | Samuel Drouin",
    desc: "Photographie de plateau à l’île Maurice : coulisses de tournages publicitaires et de films, de l’autre côté de la caméra. Samuel Drouin.",
    txt: ["De l’autre côté de la caméra : l’équipe, la lumière qu’on installe, l’attente avant la prise. Je photographie les coulisses des tournages publicitaires.",
      "Des images pour la communication des marques, des productions et des agences, à l’île Maurice et à l’étranger."] },
  { id: "drone", url: "photographe-drone-maurice", nav: "Drone",
    h1: "Photo et vidéo par drone à l’île Maurice",
    title: "Photographe drone à l’île Maurice | Photo et vidéo aérienne | Samuel Drouin",
    desc: "Photographie et vidéo aérienne par drone à l’île Maurice : lagons, côtes, villas, hôtels et paysages vus du ciel. Samuel Drouin.",
    projets: ["drone"], photos: "drone",
    video: { src: "videos/les-paletuviers/film-1-720.mp4", poster: "videos/les-paletuviers/film-1-drone.jpg", href: "/photographie/les-paletuviers/",
      fr: ["En mouvement", "Les Palétuviers, I. Le lac", "Un vol lent au-dessus de la mangrove, juste avant que le jour commence.", "Voir le projet →"],
      en: ["In motion", "Les Palétuviers, I. The lake", "A slow flight over the mangrove, just before the day begins.", "See the project →"] },
    txt: ["Vue du ciel, l’île change de forme : le lagon se dessine, la côte devient une ligne, une villa trouve sa place dans le paysage.",
      "Photos et vidéos aériennes pour l’immobilier, l’hôtellerie, le tourisme et les films de marque, à l’île Maurice et à Rodrigues."] },
  { id: "regard", url: "photographe-voyage-portrait", nav: "Voyage et portrait",
    h1: "Voyage, paysage et portrait",
    title: "Photographie de voyage, paysage et portrait | Samuel Drouin",
    desc: "Le regard personnel de Samuel Drouin : photographie de voyage au Népal et ailleurs, paysages, portraits et nature.",
    txt: ["Ce que je photographie pour moi : des rues lointaines, des visages, la lumière sur un paysage.",
      "C’est là que mon regard se forme, avant de le mettre au service des marques et des lieux."] }
];

/* ---- galeries choisies à la main : rangées de même hauteur, les plus belles en haut ---- */
const RANGS = {
  regard: [["voyage/55","voyage/53","voyage/58"],["voyage/79","voyage/63"],["voyage/66","voyage/54","paysage/19","voyage/64","voyage/69"],["voyage/68","voyage/78","voyage/60"],["voyage/80","voyage/73","voyage/71"],["voyage/75","voyage/56","voyage/76"],["voyage/65","voyage/61"],["portrait/20","voyage/10","portrait/23","voyage/08"],["voyage/25","voyage/05"],["bardenas/04","portrait/25","paysage/02"],["portrait/17","portrait/19","portrait/27","portrait/14"],["voyage/18","paysage/03","voyage/31"]],
  immobilier: [["ocean-villa/23","ocean-villa/12"],["ocean-villa/24","ocean-villa/13","ocean-villa/01"],["villa-horizon/01","villa-horizon/03"],["ocean-villa/16","ocean-villa/05","ocean-villa/28"],["details/24","ocean-villa/20","details/10","details/08"],["villa-anahita/02","villa-anahita/14","villa-anahita/01"],["le-dalblair/03","le-dalblair/02","le-dalblair/10"],["ocean-villa/08","ocean-villa/30","ocean-villa/19"],["villa-horizon/15","villa-horizon/07","villa-anahita/15"],["details/07","ocean-villa/31","details/12","details/09"],["ocean-villa/29","villa-anahita/04","le-dalblair/06"],["yesterday-rodrigues/03","villa-horizon/02"]],
  corporate: [["kenya-telkom/02","ciel-textile/24","gamma-construction/51"],["gamma-construction/52","gamma-construction/19"],["ciel-textile/28","ciel-textile/21","ciel-textile/27"],["gamma-construction/54","gamma-construction/20","gamma-construction/53"],["kenya-telkom/03","kenya-telkom/01","ciel-textile/14","ciel-textile/11"],["ciel-textile/25","ciel-textile/22","ciel-textile/26"],["gamma-construction/48","gamma-construction/30","gamma-construction/34","gamma-construction/35"],["gamma-construction/16","gamma-construction/26"],["gamma-construction/08","gamma-construction/04","gamma-construction/05","ciel-textile/02"],["ciel-textile/13","ciel-textile/17","ciel-textile/15"],["gamma-construction/32","gamma-construction/33"]],
  bienetre: [["samaya/01","samaya/28","sasha-academy/03"],["samaya/12","samaya/17","samaya/21","samaya/06"],["sasha-academy/11","samaya/09"],["samaya/16","samaya/27","sasha-academy/17","samaya/02"],["samaya/19","samaya/13","samaya/30"],["sasha-academy/02","sasha-academy/18","samaya/18"],["samaya/22","samaya/08","samaya/29"]],
  enfance: [["konekte/09","konekte/03","konekte/10"],["ecole-de-l-ouest/19","ecole-de-l-ouest/16","ecole-de-l-ouest/28"],["melbees/18","melbees/16","konekte/04","melbees/13"],["ecole-de-l-ouest/14","ecole-de-l-ouest/12","ecole-de-l-ouest/06"],["konekte/13","konekte/20","konekte/07","melbees/21"],["ecole-de-l-ouest/25","ecole-de-l-ouest/01","konekte/11"],["melbees/19","melbees/22","konekte/19","melbees/12"],["konekte/16","melbees/08","ecole-de-l-ouest/21"]],
  terroir: [["cafe-st-felix/01","peizan/24"],["cafe-st-felix/08","peizan/14","cafe-st-felix/23","peizan/20"],["sealife/08","cafe-st-felix/04"],["peizan/23","peizan/01","cafe-st-felix/06","peizan/05"],["cafe-st-felix/19","cafe-st-felix/17","sealife/02"],["peizan/12","peizan/15","peizan/21","cafe-st-felix/13"],["sealife/05","peizan/10","peizan/18"],["cafe-st-felix/02","sealife/04"]]
};
const photo = (p, n) => images(p).find(x => x[0] === n);

/* ---- descriptions des projets ---- */
const FAM = {}; (S.familles || []).forEach(f => f.projets.forEach(p => { if (!FAM[p]) FAM[p] = f.id; }));
const TPL = {
  immobilier: t => `${t} : photographie immobilière à l’île Maurice, l’architecture et la lumière d’un lieu, par Samuel Drouin.`,
  corporate: t => `${t} : photographie d’entreprise, équipes et savoir-faire, par Samuel Drouin, photographe à l’île Maurice.`,
  restauration: t => `${t} : cuisine, gestes et assiettes, en photo et en vidéo à l’île Maurice, par Samuel Drouin.`,
  bienetre: t => `${t} : beauté, gestes précis et moments pour soi, photographiés à l’île Maurice par Samuel Drouin.`,
  enfance: t => `${t} : enfance et éducation, photographiées par Samuel Drouin à l’île Maurice.`,
  associations: t => `${t} : actions solidaires et moments qui rassemblent, en photo à l’île Maurice, par Samuel Drouin.`,
  terroir: t => `${t} : la terre, ceux qui la cultivent et ceux qui la protègent, photographiés à l’île Maurice.`,
  coulisses: t => `${t} : les coulisses d’un tournage, de l’autre côté de la caméra, par Samuel Drouin.`,
  regard: t => `${t} : le regard personnel de Samuel Drouin, photographe et vidéaste à l’île Maurice.`
};
const DESC = {
  "les-paletuviers": "Les Palétuviers : la mangrove, le lac et la lumière juste avant le jour, en photo, en film et par drone, à l’île Maurice.",
  "voyage": "Photographie de voyage : le Népal et ailleurs, des rues, des visages et la lumière, par Samuel Drouin.",
  "bardenas": "Bardenas Reales, Espagne : un désert de terre et de lumière, photographié par Samuel Drouin.",
  "paysage": "Paysages : la lumière, la mer et le relief, photographiés par Samuel Drouin, photographe à l’île Maurice.",
  "portrait": "Portraits : visages, regards et lumière naturelle, par Samuel Drouin, photographe à l’île Maurice.",
  "drone": "Photographie aérienne par drone à l’île Maurice : lagons, côtes et paysages vus du ciel, par Samuel Drouin.",
  "vert-nature": "Vert nature : feuillages, forêts et lumière, la nature en vert, par Samuel Drouin.",
  "caprizzio": "Caprizzio Pizza : le chef, le four et les pizzas, en photo et en vidéo à l’île Maurice.",
  "biscuit-manioc": "Biscuits manioc : le savoir-faire du biscuit manioc, photographié à l’île Maurice par Samuel Drouin.",
  "mr-bao": "Mr Bao : bao, dumplings et cuisine, en photo et en vidéo à l’île Maurice, par Samuel Drouin.",
  "samaya": "Samaya : soins, gestes précis et moments pour soi dans un salon de beauté à l’île Maurice.",
  "cafe-st-felix": "Café St Félix : la plantation de café, la terre et ceux qui la cultivent, à l’île Maurice.",
  "peizan": "Peizan : la roselle, la terre et ceux qui la cultivent, en photo et en film, à l’île Maurice.",
  "poste-lafayette": "Poste Lafayette : photographies de Samuel Drouin sur la côte est de l’île Maurice.",
  "kenya-telkom": "Kenya Telkom : photographie d’entreprise au Kenya, par Samuel Drouin.",
  "kenya-film": "Kenya Telkom, film : les coulisses d’un tournage au Kenya, de l’autre côté de la caméra.",
  "yesterday-rodrigues": "Yesterday Rodrigues : photographie d’un lieu d’exception à Rodrigues, l’architecture et la lumière, par Samuel Drouin.",
  "details": "Détails : matières, objets et lumière, les petites choses qui font un lieu, par Samuel Drouin.",
  "exposition-port-louis": "Exposition à Port-Louis : photographie d’événement à Port-Louis, île Maurice, par Samuel Drouin.",
  "etalonnage": "Étalonnage vidéo sur DaVinci Resolve, avec Node DRT : des images avant et après, par Samuel Drouin, coloriste à l’île Maurice."
};
const desc = slug => DESC[slug] || (TPL[FAM[slug]] || TPL.regard)(L(proj(slug).titre));
const metierOf = slug => METIERS.find(m => m.id === FAM[slug]);

/* ---- projets visibles sur le site ---- */
const PROJ = []; S.sections.forEach(s => s.projets.forEach(p => { if (proj(p) && images(p).length && !PROJ.includes(p)) PROJ.push(p); }));
PROJ.sort((a, b) => { const r = x => { const i = (S.ordre || []).indexOf(x); return i < 0 ? 1000 : i; }; return r(a) - r(b); });

/* ---- morceaux communs ---- */
const ADDR = '<p>Samuel Drouin, photographe et vidéaste · Île Maurice · <a href="mailto:samueldrouinwork@gmail.com">samueldrouinwork@gmail.com</a> · <a href="tel:+23054731836">+230 5473 18 36</a></p>';
const NAV = '<nav class="seo-nav" aria-label="Services"><a href="/photographe-ile-maurice/">Photographe île Maurice</a>' + METIERS.map(m => `<a href="/${m.url}/">${esc(m.nav)}</a>`).join("") + '<a href="/video/">Vidéaste</a><a href="/etalonnage/">Étalonnage</a><a href="/en/mauritius-photographer/" hreflang="en">English</a></nav>';
function head({ title, desc, url, img, ld, base, lang, alts }) {
  lang = lang || "fr";
  const hl = (alts || []).map(([l, u]) => `<link rel="alternate" hreflang="${l}" href="${URL0}${u}">`).join("\n");
  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${CSP}
${base ? '<base href="/">\n' : ""}<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="index, follow, noimageindex">
<meta name="author" content="Samuel Drouin">
<link rel="canonical" href="${URL0}${url}">
${hl}
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<meta name="theme-color" content="#F7F7F5">
<meta property="og:title" content="${esc(title)}">
<meta property="og:site_name" content="Samuel Drouin">
<meta property="og:locale" content="${lang === "en" ? "en_US" : "fr_FR"}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="website">
<meta property="og:url" content="${URL0}${url}">
<meta property="og:image" content="${URL0}${img || "og.jpg"}">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
`;
}
const crumbs = list => ({ "@type": "BreadcrumbList", itemListElement: list.map((x, i) => ({ "@type": "ListItem", position: i + 1, name: x[0], item: URL0 + x[1] })) });

/* page qui ouvre le vrai site sur la bonne vue, avec un texte lisible par Google */
function appPage({ url, hash, title, desc, img, h1, body, ld, extra }) {
  const tail = html0.slice(html0.indexOf('<link rel="preconnect"'));
  let out = head({ title, desc, url, img, ld, base: true }) +
    `<script>if(!/^#\\//.test(location.hash))history.replaceState(null,"","/${hash}");</script>\n` + tail;
  out = out.replace('<main id="main" tabindex="-1"></main>', `<main id="main" tabindex="-1"><section class="seo-pre"><h1>${esc(h1)}</h1><p>${esc(desc)}</p>${body || ""}</section></main>`);
  out = out.replace('<footer class="ft" id="contact"></footer>',
    `<aside class="seo-txt" id="seo-txt"><h2>${esc(h1)}</h2><p>${esc(desc)}</p>${extra || ""}${ADDR}</aside>\n<footer class="ft" id="contact"></footer>\n${NAV}\n<script>addEventListener("hashchange",function(){var e=document.getElementById("seo-txt");if(e)e.remove()},{once:true});</script>`);
  return out;
}
function write(rel, content) { const f = path.join(ROOT, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, content); }

/* ---- 1. une page par projet ---- */
const urls = [["", 1.0]];
PROJ.forEach(slug => {
  const t = L(proj(slug).titre), d = desc(slug), m = metierOf(slug), c = cover(slug), list = ordered(slug);
  const url = slug === "etalonnage" ? "etalonnage/" : `photographie/${slug}/`;
  const imgs = list.slice(0, 12).map((x, i) => `<img src="/${src(slug, x, true)}" width="${x[1]}" height="${x[2]}" loading="lazy" alt="${esc(t + ", photo " + (i + 1) + ", Samuel Drouin, photographe île Maurice")}">`).join("");
  const sib = m ? (m.projets || S.familles.find(f => f.id === m.id).projets).filter(p => p !== slug && PROJ.includes(p)) : [];
  const extra = (m ? `<p>À voir aussi : <a href="/${m.url}/">${esc(m.h1)}</a>${sib.length ? " · " + sib.map(p => `<a href="/photographie/${p}/">${esc(L(proj(p).titre))}</a>`).join(" · ") : ""}.</p>` : "");
  const ld = { "@context": "https://schema.org", "@graph": [
    { "@type": "CollectionPage", "@id": URL0 + url, url: URL0 + url, name: t, description: d, inLanguage: "fr",
      isPartOf: { "@id": URL0 + "#site" }, author: { "@id": URL0 + "#person" }, primaryImageOfPage: { "@type": "ImageObject", contentUrl: URL0 + src(slug, c), width: c[1], height: c[2] } },
    crumbs([["Accueil", ""], ...(m ? [[m.nav, m.url + "/"]] : []), [t, url]])] };
  write(url + "index.html", appPage({ url, hash: slug === "etalonnage" ? "#/etalonnage" : "#/photographie/" + slug,
    title: `${t} | ${slug === "etalonnage" ? "Étalonnage" : m ? m.nav : "Photographie"} à l’île Maurice | Samuel Drouin`.replace("Voyage et portrait à l’île Maurice", "Photographie"),
    desc: d, img: src(slug, c), h1: t, body: imgs, ld, extra }));
  urls.push([url, 0.7]);
});

/* ---- 2. vidéo et infos ---- */
const vids = (window.VIDEOS || []).filter(v => v.titre).map(v => L(v.titre));
write("video/index.html", appPage({ url: "video/", hash: "#/video", title: "Vidéaste à l’île Maurice | Films de marque, réseaux sociaux | Samuel Drouin",
  desc: "Vidéaste à l’île Maurice : films de marque, vidéos verticales pour Instagram et TikTok, interviews, drone et étalonnage. Showreel 2026 de Samuel Drouin.",
  h1: "Vidéaste à l’île Maurice", img: "videos/showreel/showreel-1080.jpg",
  body: "<ul>" + vids.map(v => `<li>${esc(v)}</li>`).join("") + "</ul>",
  extra: "<p>Films : " + esc([...new Set(vids.map(v => v.split(",")[0]))].join(", ")) + ".</p>",
  ld: { "@context": "https://schema.org", "@graph": [{ "@type": "CollectionPage", url: URL0 + "video/", name: "Vidéaste à l’île Maurice", author: { "@id": URL0 + "#person" } }, crumbs([["Accueil", ""], ["Vidéo", "video/"]])] } }));
urls.push(["video/", 0.9]);
write("info/index.html", appPage({ url: "info/", hash: "#/info", title: "À propos et contact | Samuel Drouin, photographe et vidéaste à l’île Maurice",
  desc: "Samuel Drouin, photographe et vidéaste installé à l’île Maurice : immobilier, hôtels, entreprises, portraits, drone, films de marque et étalonnage. Contact et devis.",
  h1: "Samuel Drouin, photographe et vidéaste à l’île Maurice",
  ld: { "@context": "https://schema.org", "@graph": [{ "@type": "AboutPage", url: URL0 + "info/", name: "À propos", about: { "@id": URL0 + "#person" } }, crumbs([["Accueil", ""], ["Info", "info/"]])] } }));
urls.push(["info/", 0.8]);

/* ---- 3. une page par métier (page autonome) ---- */
const CSS = `:root{--bg:#F7F7F5;--tx:#141414;--mu:#8E8E89;--ln:rgba(20,20,20,.12)}*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}body{margin:0;background:var(--bg);color:var(--tx);font:15px/1.6 "Inter Tight",system-ui,sans-serif}a{color:inherit}
.w{max-width:1240px;margin:0 auto;padding:0 clamp(20px,4vw,40px)}header{display:flex;justify-content:space-between;align-items:center;height:64px;border-bottom:1px solid var(--ln)}header a{text-decoration:none}header nav a{margin-left:22px;color:var(--mu)}header nav a:hover{color:var(--tx)}
h1{font-weight:400;font-size:clamp(34px,5.4vw,72px);line-height:1.04;letter-spacing:-.02em;margin:clamp(48px,9vw,120px) 0 28px;max-width:15ch}.lead{display:grid;grid-template-columns:1fr 1fr;gap:40px;max-width:980px;color:#3c3c39;font-size:17px}.lead p{margin:0}
.cta{margin:36px 0 clamp(56px,8vw,96px)}.cta a{display:inline-block;margin-right:12px;padding:12px 20px;border:1px solid var(--tx);border-radius:99px;text-decoration:none}.cta a:first-child{background:var(--tx);color:var(--bg)}.cta a.lk{border:0;padding:12px 4px;color:var(--mu)}.cta a.lk:hover{color:var(--tx)}
.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:28px 18px;margin-bottom:96px}.g a{text-decoration:none}.g img{display:block;width:100%;aspect-ratio:4/5;object-fit:cover;background:#ECECE8}.g b{display:block;font-weight:500;margin-top:10px}.g span{color:var(--mu);font-size:13px}
footer{border-top:1px solid var(--ln);padding:28px 0 48px;color:var(--mu);font-size:13px}footer nav{display:flex;flex-wrap:wrap;gap:6px 16px}footer nav a{white-space:nowrap}footer p{margin:14px 0 0}
@media(max-width:760px){.lead{grid-template-columns:1fr;gap:16px}header nav a:not(:last-child){display:none}}`;
/* versions anglaises des métiers */
const EN = {
  immobilier: { url: "en/real-estate-photographer-mauritius", nav: "Real estate photographer", h1: "Real estate and hotel photographer in Mauritius",
    title: "Real Estate Photographer in Mauritius | Villas, Hotels | Samuel Drouin",
    desc: "Real estate photography in Mauritius: villas, hotels, residences and exceptional places, in photo, film and drone. Samuel Drouin, photographer.",
    txt: ["A home sells first through its pictures. I photograph villas, hotels and residences in Mauritius looking for the right light: morning on a terrace, soft light entering a bedroom.",
      "Interiors, exteriors, details, aerial drone views and short films: images made for listings, websites and social media, delivered ready to publish."] },
  corporate: { url: "en/corporate-photographer-mauritius", nav: "Corporate photographer", h1: "Corporate photographer in Mauritius",
    title: "Corporate Photographer in Mauritius | Business | Samuel Drouin",
    desc: "Corporate photography in Mauritius: teams, know-how, construction sites, factories and campaigns. Corporate photo and film by Samuel Drouin.",
    txt: ["Teams, gestures, the places where people work: I photograph companies as they are, with simplicity and precision.",
      "Team portraits, on-site reportage, construction and workshop images, events and short films for internal and external communication, in Mauritius and abroad."] },
  restauration: { url: "en/food-photographer-mauritius", nav: "Food photographer", h1: "Food and restaurant photographer in Mauritius",
    title: "Food and Restaurant Photographer in Mauritius | Samuel Drouin",
    desc: "Food photography in Mauritius: restaurants, chefs, dishes and vertical videos for social media. Samuel Drouin, photographer and filmmaker.",
    txt: ["A plate, a chef’s gesture, the heat of an oven: I photograph and film kitchens to make people hungry, without artifice.",
      "Dishes, dining rooms and teams, plus vertical formats for Instagram and TikTok, for restaurants and food brands in Mauritius."] },
  bienetre: { url: "en/beauty-wellness-photographer-mauritius", nav: "Beauty and wellness", h1: "Beauty and wellness photographer in Mauritius",
    title: "Beauty and Wellness Photographer in Mauritius | Samuel Drouin",
    desc: "Beauty and wellness photography in Mauritius: salons, spas, treatments and academies. Photo and video by Samuel Drouin.",
    txt: ["Precise gestures, soft light, a moment for yourself: I photograph and film beauty salons, treatments and wellness spaces.",
      "Calm, elegant images for websites, social media and brochures, in Mauritius."] },
  enfance: { url: "en/school-photographer-mauritius", nav: "Schools and nurseries", h1: "School and nursery photographer in Mauritius",
    title: "School and Nursery Photographer in Mauritius | Samuel Drouin",
    desc: "Photo and video for schools, nurseries and education projects in Mauritius: school life, children and staff. Samuel Drouin.",
    txt: ["School life lives in simple moments: a look, a game, a raised hand. I photograph them with discretion and care.",
      "Reportage, staff portraits and filmed interviews for schools, nurseries and education projects in Mauritius."] },
  associations: { url: "en/event-photographer-mauritius", nav: "Events", h1: "Event and charity photographer in Mauritius",
    title: "Event Photographer in Mauritius | Samuel Drouin",
    desc: "Event photography in Mauritius: corporate days, charity actions and associations. Photo and video reportage by Samuel Drouin.",
    txt: ["A charity day, a team gathered, an action that brings people together: I tell the story of events through images, close to the people.",
      "Photo and video reportage for companies, foundations and associations in Mauritius."] },
  terroir: { url: "en/agriculture-environment-photographer-mauritius", nav: "Agriculture and environment", h1: "Agriculture and environment photographer in Mauritius",
    title: "Agriculture and Environment Photographer in Mauritius | Samuel Drouin",
    desc: "Agriculture and environment photography in Mauritius: the land, those who farm it and those who protect it. Photo and film by Samuel Drouin.",
    txt: ["The land, the hands that work it, the sea we protect: I photograph and film the people who keep the island alive, close to nature.",
      "Reportage for growers, Mauritian local brands and environmental projects."] },
  coulisses: { url: "en/set-photographer-mauritius", nav: "Behind the scenes", h1: "Set and behind-the-scenes photographer in Mauritius",
    title: "Set Photographer and Behind the Scenes in Mauritius | Samuel Drouin",
    desc: "Set photography in Mauritius: behind the scenes of commercial and film shoots, the other side of the camera. Samuel Drouin.",
    txt: ["The other side of the camera: the crew, the light being set, the wait before the take. I photograph behind the scenes of commercial shoots.",
      "Images for brands, productions and agencies, in Mauritius and abroad."] },
  drone: { url: "en/drone-photographer-mauritius", nav: "Drone", h1: "Drone photo and video in Mauritius",
    title: "Drone Photographer in Mauritius | Aerial Photo and Video | Samuel Drouin",
    desc: "Aerial drone photography and video in Mauritius: lagoons, coastlines, villas, hotels and landscapes from above. Samuel Drouin.",
    txt: ["Seen from the sky, the island changes shape: the lagoon draws itself, the coast becomes a line, a villa finds its place in the landscape.",
      "Aerial photos and videos for real estate, hospitality, tourism and brand films, in Mauritius and Rodrigues."] },
  regard: { url: "en/travel-portrait-photography", nav: "Travel and portrait", h1: "Travel, landscape and portrait",
    title: "Travel, Landscape and Portrait Photography | Samuel Drouin",
    desc: "Samuel Drouin’s personal work: travel photography in Nepal and beyond, landscapes, portraits and nature.",
    txt: ["What I photograph for myself: faraway streets, faces, light on a landscape.",
      "This is where my eye is shaped, before I put it at the service of brands and places."] }
};
const HUB = {
  fr: { url: "photographe-ile-maurice", h1: "Photographe à l’île Maurice",
    title: "Photographe île Maurice | Samuel Drouin, photographe et vidéaste mauricien",
    desc: "Samuel Drouin, photographe et vidéaste à l’île Maurice : immobilier, hôtels, entreprises, restaurants, portraits, drone et films de marque. Devis rapide.",
    txt: ["Je suis photographe et vidéaste, installé à l’île Maurice. Je cherche la lumière juste plutôt que la lumière parfaite : un matin sur la mangrove, un geste de la main, une équipe au travail, une maison qui s’éveille.",
      "Villas et hôtels, entreprises, restaurants, beauté, écoles, événements, prises de vue par drone et films de marque : je travaille partout sur l’île, de Port-Louis à Grand Baie, de Tamarin à Belle Mare, ainsi qu’à Rodrigues."],
    sec: "Ce que je photographie", quote: "Demander un devis", lang: "fr", other: "en" },
  en: { url: "en/mauritius-photographer", h1: "Photographer in Mauritius",
    title: "Mauritius Photographer | Samuel Drouin, Photographer and Filmmaker in Mauritius",
    desc: "Samuel Drouin, photographer and filmmaker based in Mauritius: real estate, hotels, corporate, restaurants, portraits, drone and brand films. Quick quote.",
    txt: ["I am a photographer and filmmaker based in Mauritius. I look for the right light rather than the perfect one: a morning over the mangrove, a hand at work, a team on set, a house waking up.",
      "Villas and hotels, companies, restaurants, beauty, schools, events, drone shoots and brand films: I work all over the island, from Port Louis to Grand Baie, from Tamarin to Belle Mare, and in Rodrigues."],
    sec: "What I photograph", quote: "Get a quote", lang: "en", other: "fr" }
};
const HDR = { fr: '<header><a href="/">Samuel Drouin</a><nav><a href="/#/photographie">Photographie</a><a href="/video/">Vidéo</a><a href="/info/">Contact</a><a href="/en/mauritius-photographer/" hreflang="en">EN</a></nav></header>',
  en: '<header><a href="/">Samuel Drouin</a><nav><a href="/#/photographie">Photography</a><a href="/video/">Video</a><a href="/info/">Contact</a><a href="/photographe-ile-maurice/" hreflang="fr">FR</a></nav></header>' };
const ADDR_EN = ADDR.replace("photographe et vidéaste · Île Maurice", "photographer and filmmaker · Mauritius");
function footNav(lang, skip) {
  const L1 = lang === "en" ? [[HUB.en.url, "Mauritius photographer"], ...METIERS.map(m => [EN[m.id].url, EN[m.id].nav])] :
    [[HUB.fr.url, "Photographe île Maurice"], ...METIERS.map(m => [m.url, m.nav]), ["video", "Vidéaste"], ["etalonnage", "Étalonnage"]];
  return "<nav>" + L1.filter(x => x[0] !== skip).map(x => `<a href="/${x[0]}/">${esc(x[1])}</a>`).join("") + "</nav>";
}
function landing({ lang, url, alt, title, desc, h1, txt, cards, sec, quote, img, svcName, video }) {
  const ld = { "@context": "https://schema.org", "@graph": [
    { "@type": "Service", name: h1, description: desc, url: URL0 + url + "/", inLanguage: lang,
      provider: { "@type": "ProfessionalService", "@id": URL0 + "#business", name: "Samuel Drouin", url: URL0, telephone: "+230 5473 1836", email: "samueldrouinwork@gmail.com", address: { "@type": "PostalAddress", addressCountry: "MU" } },
      areaServed: { "@type": "Country", name: "Mauritius" }, serviceType: svcName || h1 },
    crumbs([[lang === "en" ? "Home" : "Accueil", ""], [h1, url + "/"]])] };
  const alts = [[lang, url + "/"], [lang === "en" ? "fr" : "en", alt + "/"], ["x-default", (lang === "fr" ? url : alt) + "/"]];
  write(url + "/index.html", head({ title, desc, url: url + "/", img, ld, lang, alts }) +
`<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500&display=swap" rel="stylesheet">
<style>${CSS}[hidden]{display:none!important}.vd{display:grid;grid-template-columns:auto 1fr;gap:clamp(28px,5vw,72px);align-items:end;margin:0 0 clamp(56px,8vw,96px)}.vd figure{position:relative;margin:0;height:min(78vh,720px);aspect-ratio:9/16;background:#141414}.vd video{display:block;width:100%;height:100%;object-fit:cover}.vd-s{position:absolute;right:12px;bottom:12px;width:36px;height:36px;display:grid;place-items:center;border:0;border-radius:50%;background:rgba(0,0,0,.3);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);color:#fff;cursor:pointer}.vd-s svg{width:19px;height:19px}.vd .w{display:none}.vd figure.on .w{display:inline}.vd figure.on .x{display:none}.vd-t{max-width:34ch;padding-bottom:6px}.vd-h{font-size:clamp(24px,2.6vw,34px);line-height:1.15;letter-spacing:-.01em;margin:0 0 12px}.vd-p{color:#3c3c39;margin:0 0 18px}.vd-t a{color:var(--mu);text-decoration:none}.vd-t a:hover{color:var(--tx)}@media(max-width:760px){.vd{grid-template-columns:1fr}.vd figure{height:auto;width:100%}}.dv{position:fixed;inset:0;z-index:9;display:grid;place-items:center;padding:20px;background:rgba(20,20,20,.38);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}.dv-b{position:relative;width:min(440px,100%);background:var(--bg);padding:36px 32px 30px;box-shadow:0 30px 80px rgba(0,0,0,.25)}.dv-x{position:absolute;top:10px;right:14px;border:0;background:none;font-size:26px;line-height:1;color:var(--mu);cursor:pointer}.dv-t{margin:0 0 6px;font-size:24px;letter-spacing:-.01em}.dv-s{margin:0 0 22px;color:var(--mu)}.dv-m{margin:0 0 22px;padding:14px 16px;border:1px solid var(--ln);font-size:17px;user-select:all;word-break:break-all}.dv-a{display:flex;flex-wrap:wrap;gap:10px}.dv-a>*{font:inherit;padding:11px 18px;border-radius:99px;border:1px solid var(--tx);text-decoration:none;cursor:pointer}.dv-c{background:var(--tx);color:var(--bg)}.dv-o{background:none;color:var(--tx)}.mz{columns:3 300px;column-gap:14px;margin:-96px 0 96px}.mz a{display:block;margin:0 0 14px;break-inside:avoid}.mz img{display:block;width:100%;height:auto;background:#ECECE8}.mz span{display:block;font-size:13px;color:var(--mu);margin-top:7px}.jr{margin:-96px 0 96px}.jr-r{display:flex;gap:14px;margin:0 0 14px}.jr-r a{display:block;flex:var(--r) 1 0;min-width:0}.jr-r img{display:block;width:100%;height:auto;background:#ECECE8}@media(max-width:640px){.jr-r{flex-wrap:wrap;gap:8px;margin-bottom:8px}.jr-r a{flex:var(--r) 1 calc(var(--r)*150px)}.jr{margin-top:-48px}}.sec{font-size:13px;letter-spacing:.12em;text-transform:uppercase;color:var(--mu);margin:0 0 18px}</style>
</head>
<body>
<div class="w">
${HDR[lang]}
<main>
<h1>${esc(h1)}</h1>
<div class="lead">${txt.map(p => `<p>${esc(p)}</p>`).join("")}</div>
<p class="cta"><a class="q" href="mailto:samueldrouinwork@gmail.com?subject=${encodeURIComponent(lang === "en" ? "Quote request" : "Demande de devis")}">${esc(quote)}</a><a href="/#/photographie">${lang === "en" ? "See the portfolio" : "Voir le portfolio"}</a></p>
${video ? `<section class="vd"><figure><video src="/${video.src}" poster="/${video.poster}" muted autoplay loop playsinline preload="metadata" aria-label="${esc(video[lang][1])}"></video><button type="button" class="vd-s" aria-label="${lang === "en" ? "Sound on" : "Activer le son"}" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z" fill="currentColor"/><path class="w" d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.6 7.6 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path class="x" d="M16 9.5l5 5M21 9.5l-5 5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></button></figure><div class="vd-t"><p class="sec">${esc(video[lang][0])}</p><p class="vd-h">${esc(video[lang][1])}</p><p class="vd-p">${esc(video[lang][2])}</p><a href="${video.href}">${esc(video[lang][3])}</a></div></section>
<script>(function(){var f=document.querySelector(".vd figure"),v=f.querySelector("video"),b=f.querySelector(".vd-s");b.addEventListener("click",function(){v.muted=!v.muted;if(!v.muted){v.currentTime=0;v.play();}f.classList.toggle("on",!v.muted);b.setAttribute("aria-pressed",String(!v.muted));});
if("IntersectionObserver"in window)new IntersectionObserver(function(e){e[0].isIntersecting?v.play().catch(function(){}):v.pause();}).observe(v);})();</script>
` : ""}${sec ? `<p class="sec">${esc(sec)}</p>` : ""}<section class="g" aria-label="${lang === "en" ? "Projects" : "Projets"}">${cards}</section>
</main>
<footer>${footNav(lang, url)}${lang === "en" ? ADDR_EN : ADDR}</footer>
</div>
<div class="dv" id="dv" hidden><div class="dv-b" role="dialog" aria-modal="true" aria-labelledby="dv-t">
<button type="button" class="dv-x" aria-label="${lang === "en" ? "Close" : "Fermer"}">×</button>
<p class="dv-t" id="dv-t">${esc(quote)}</p>
<p class="dv-s">${lang === "en" ? "Write to me, I usually reply within the day." : "Écrivez-moi, je réponds en général dans la journée."}</p>
<p class="dv-m">samueldrouinwork@gmail.com</p>
<div class="dv-a"><button type="button" class="dv-c">${lang === "en" ? "Copy address" : "Copier l’adresse"}</button><a class="dv-o" href="mailto:samueldrouinwork@gmail.com?subject=${encodeURIComponent(lang === "en" ? "Quote request" : "Demande de devis")}">${lang === "en" ? "Open my mail app" : "Ouvrir ma messagerie"}</a></div>
</div></div>
<script>(function(){var d=document.getElementById("dv"),c=d.querySelector(".dv-c"),L0=c.textContent,last=null;
function op(e){e.preventDefault();last=document.activeElement;d.hidden=false;c.focus();}
function cl(){d.hidden=true;c.textContent=L0;if(last)last.focus();}
document.querySelectorAll("a.q").forEach(function(a){a.addEventListener("click",op);});
d.addEventListener("click",function(e){if(e.target===d||e.target.closest(".dv-x"))cl();});
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&!d.hidden)cl();});
c.addEventListener("click",function(){var m="samueldrouinwork@gmail.com",ok=function(){c.textContent="${lang === "en" ? "Copied ✓" : "Copiée ✓"}";};
try{navigator.clipboard.writeText(m).then(ok,function(){fb();});}catch(e){fb();}
function fb(){var r=document.createRange();r.selectNodeContents(d.querySelector(".dv-m"));var s=getSelection();s.removeAllRanges();s.addRange(r);try{document.execCommand("copy");ok();}catch(e){}}});})();</script>
</body>
</html>
`);
  urls.push([url + "/", lang === "fr" ? 0.9 : 0.8]);
}
const projCard = (p, lang, label) => { const x = cover(p), n = images(p).length; const t = lang === "en" && proj(p).titre.en ? proj(p).titre.en : L(proj(p).titre);
  return `<a href="/photographie/${p}/"><img src="/${src(p, x, true)}" loading="lazy" alt="${esc(t + ", " + label + ", Samuel Drouin, " + (lang === "en" ? "Mauritius" : "île Maurice"))}"><b>${esc(t)}</b><span>${n} photos</span></a>`; };
METIERS.forEach(m => {
  const fam = S.familles.find(f => f.id === m.id);
  const ps = (m.projets || (fam ? fam.projets : [])).filter(p => PROJ.includes(p));
  if (!ps.length) return;
  const img = src(ps[0], cover(ps[0])), e = EN[m.id];
  const gal = lg => {
    const nm0 = p => lg === "en" && proj(p).titre.en ? proj(p).titre.en : L(proj(p).titre);
    if (RANGS[m.id]) return '</section><section class="jr" aria-label="Photos">' + RANGS[m.id].map(r => '<div class="jr-r">' + r.map(k => { const [p, n] = k.split("/"), x = photo(p, n);
      if (!x) { console.warn("photo introuvable", k); return ""; }
      return `<a href="/photographie/${p}/" style="--r:${(x[1] / x[2]).toFixed(4)}"><img src="/${src(p, x, true)}" width="${x[1]}" height="${x[2]}" loading="lazy" alt="${esc(nm0(p) + ", " + (lg === "en" ? e.nav : m.nav).toLowerCase() + ", " + (lg === "en" ? "Mauritius" : "île Maurice") + ", Samuel Drouin")}"></a>`; }).join("") + "</div>").join("");
    /* les vraies photos du métier : chaque projet donne ses premières images (ordre choisi sur le site) */
    const per = m.photos ? 99 : Math.max(3, Math.min(8, Math.ceil(24 / ps.length)));
    const items = []; ps.forEach(p => ordered(p).slice(0, per).forEach((x, i) => items.push([p, x, i])));
    const nm = p => lg === "en" && proj(p).titre.en ? proj(p).titre.en : L(proj(p).titre);
    return '</section><section class="mz" aria-label="Photos">' + items.map(([p, x, i]) =>
      `<a href="/photographie/${p}/"><img src="/${src(p, x, true)}" width="${x[1]}" height="${x[2]}" loading="lazy" alt="${esc(nm(p) + ", " + (lg === "en" ? e.nav : m.nav).toLowerCase() + ", " + (lg === "en" ? "Mauritius" : "île Maurice") + ", Samuel Drouin")}">${!m.photos && i === 0 ? `<span>${esc(nm(p))}</span>` : ""}</a>`).join("");
  };
  landing({ lang: "fr", url: m.url, alt: e.url, title: m.title, desc: m.desc, h1: m.h1, txt: m.txt, img, svcName: m.nav,
    cards: gal("fr"), quote: "Demander un devis", video: m.video });
  landing({ lang: "en", url: e.url, alt: m.url, title: e.title, desc: e.desc, h1: e.h1, txt: e.txt, img, svcName: e.nav,
    cards: gal("en"), quote: "Get a quote", video: m.video });
});
/* pages « Photographe île Maurice » / « Mauritius photographer » : un métier par carte */
["fr", "en"].forEach(lg => {
  const H = HUB[lg], o = HUB[H.other];
  const cards = METIERS.map(m => { const fam = S.familles.find(f => f.id === m.id); const ps = (m.projets || (fam ? fam.projets : [])).filter(p => PROJ.includes(p)); if (!ps.length) return "";
    const x = cover(ps[0]), u = lg === "en" ? EN[m.id].url : m.url, t = lg === "en" ? EN[m.id].h1 : m.h1;
    return `<a href="/${u}/"><img src="/${src(ps[0], x, true)}" loading="lazy" alt="${esc(t)}"><b>${esc(lg === "en" ? EN[m.id].nav : m.nav)}</b><span>${ps.length} ${lg === "en" ? (ps.length > 1 ? "projects" : "project") : (ps.length > 1 ? "projets" : "projet")}</span></a>`; }).join("");
  landing({ lang: lg, url: H.url, alt: o.url, title: H.title, desc: H.desc, h1: H.h1, txt: H.txt, cards, sec: H.sec, quote: H.quote, img: "og.jpg", svcName: lg === "en" ? "Photography and videography" : "Photographie et vidéo" });
});
/* ---- 4. accueil : liens lisibles + sitemap ---- */
let home = html0.replace(/https:\/\/(?:www\.)?(?:samueldrouin\.github\.io|samueldrouin\.com)\//g, URL0);
if (!/Content-Security-Policy/.test(home)) home = home.replace('<meta name="viewport" content="width=device-width, initial-scale=1">', '<meta name="viewport" content="width=device-width, initial-scale=1">\n' + CSP);
home = home.replace('<footer class="ft" id="contact"></footer>', '<footer class="ft" id="contact"></footer>\n' + NAV);
home = home.replace(/<main id="main" tabindex="-1">[\s\S]*?<\/main>/, '<main id="main" tabindex="-1"><section class="seo-pre"><h1>Samuel Drouin, photographe et vidéaste à l’île Maurice</h1><ul>' +
  PROJ.map(p => `<li><a href="/${p === "etalonnage" ? "etalonnage" : "photographie/" + p}/">${esc(L(proj(p).titre))}</a></li>`).join("") + "</ul></section></main>");
fs.writeFileSync(path.join(ROOT, "index.html"), home);
urls.push(["sites/", 0.4]);
fs.writeFileSync(path.join(ROOT, "robots.txt"), "User-agent: *\nAllow: /\n\nSitemap: " + URL0 + "sitemap.xml\n");
const today = new Date().toISOString().slice(0, 10);
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  urls.map(([u, p]) => `  <url><loc>${URL0}${u}</loc><lastmod>${today}</lastmod><priority>${p.toFixed(1)}</priority></url>`).join("\n") + "\n</urlset>\n");
console.log(PROJ.length + " projets, " + METIERS.length + " métiers, " + urls.length + " adresses dans le sitemap.");
