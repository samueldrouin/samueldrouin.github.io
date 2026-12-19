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
    projets: ["drone", "les-paletuviers", "paysage", "vert-nature"],
    txt: ["Vue du ciel, l’île change de forme : le lagon se dessine, la côte devient une ligne, une villa trouve sa place dans le paysage.",
      "Photos et vidéos aériennes pour l’immobilier, l’hôtellerie, le tourisme et les films de marque, à l’île Maurice et à Rodrigues."] },
  { id: "regard", url: "photographe-voyage-portrait", nav: "Voyage et portrait",
    h1: "Voyage, paysage et portrait",
    title: "Photographie de voyage, paysage et portrait | Samuel Drouin",
    desc: "Le regard personnel de Samuel Drouin : photographie de voyage au Népal et ailleurs, paysages, portraits et nature.",
    txt: ["Ce que je photographie pour moi : des rues lointaines, des visages, la lumière sur un paysage.",
      "C’est là que mon regard se forme, avant de le mettre au service des marques et des lieux."] }
];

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
const ADDR = '<p>Samuel Drouin, photographe et vidéaste · Île Maurice · <a href="mailto:samueldrouinwork@gmail.com">samueldrouinwork@gmail.com</a> · <a href="https://wa.me/23054731836">+230 5473 18 36</a></p>';
const NAV = '<nav class="seo-nav" aria-label="Services">' + METIERS.map(m => `<a href="/${m.url}/">${esc(m.nav)}</a>`).join("") + '<a href="/video/">Vidéaste</a><a href="/etalonnage/">Étalonnage</a></nav>';
function head({ title, desc, url, img, ld, base }) {
  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${CSP}
${base ? '<base href="/">\n' : ""}<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="index, follow, noimageindex">
<meta name="author" content="Samuel Drouin">
<link rel="canonical" href="${URL0}${url}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<meta name="theme-color" content="#F7F7F5">
<meta property="og:title" content="${esc(title)}">
<meta property="og:site_name" content="Samuel Drouin">
<meta property="og:locale" content="fr_FR">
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
.cta{margin:36px 0 clamp(56px,8vw,96px)}.cta a{display:inline-block;margin-right:12px;padding:12px 20px;border:1px solid var(--tx);border-radius:99px;text-decoration:none}.cta a:first-child{background:var(--tx);color:var(--bg)}
.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:28px 18px;margin-bottom:96px}.g a{text-decoration:none}.g img{display:block;width:100%;aspect-ratio:4/5;object-fit:cover;background:#ECECE8}.g b{display:block;font-weight:500;margin-top:10px}.g span{color:var(--mu);font-size:13px}
footer{border-top:1px solid var(--ln);padding:28px 0 48px;color:var(--mu);font-size:13px}footer nav{display:flex;flex-wrap:wrap;gap:6px 16px}footer nav a{white-space:nowrap}footer p{margin:14px 0 0}
@media(max-width:760px){.lead{grid-template-columns:1fr;gap:16px}header nav a:not(:last-child){display:none}}`;
METIERS.forEach(m => {
  const fam = S.familles.find(f => f.id === m.id);
  const ps = (m.projets || (fam ? fam.projets : [])).filter(p => PROJ.includes(p));
  if (!ps.length) return;
  const c = cover(ps[0]);
  const ld = { "@context": "https://schema.org", "@graph": [
    { "@type": "Service", name: m.h1, serviceType: m.nav, description: m.desc, url: URL0 + m.url + "/",
      provider: { "@type": "ProfessionalService", "@id": URL0 + "#business", name: "Samuel Drouin, photographe et vidéaste", url: URL0, telephone: "+230 5473 1836", email: "samueldrouinwork@gmail.com", address: { "@type": "PostalAddress", addressCountry: "MU" } },
      areaServed: { "@type": "Country", name: "Mauritius" } },
    crumbs([["Accueil", ""], [m.nav, m.url + "/"]])] };
  const cards = ps.map(p => { const x = cover(p); return `<a href="/photographie/${p}/"><img src="/${src(p, x, true)}" loading="lazy" alt="${esc(L(proj(p).titre) + ", " + m.nav.toLowerCase() + ", Samuel Drouin, île Maurice")}"><b>${esc(L(proj(p).titre))}</b><span>${images(p).length} photos</span></a>`; }).join("");
  const others = METIERS.filter(x => x !== m).map(x => `<a href="/${x.url}/">${esc(x.nav)}</a>`).join("");
  write(m.url + "/index.html", head({ title: m.title, desc: m.desc, url: m.url + "/", img: src(ps[0], c), ld }) +
`<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500&display=swap" rel="stylesheet">
<style>${CSS}</style>
</head>
<body>
<div class="w">
<header><a href="/">Samuel Drouin</a><nav><a href="/#/photographie">Photographie</a><a href="/video/">Vidéo</a><a href="/info/">Contact</a></nav></header>
<main>
<h1>${esc(m.h1)}</h1>
<div class="lead">${m.txt.map(p => `<p>${esc(p)}</p>`).join("")}</div>
<p class="cta"><a href="https://wa.me/23054731836">Demander un devis</a><a href="mailto:samueldrouinwork@gmail.com">samueldrouinwork@gmail.com</a></p>
<section class="g" aria-label="Projets">${cards}</section>
</main>
<footer><nav>${others}<a href="/video/">Vidéaste</a><a href="/etalonnage/">Étalonnage</a></nav>${ADDR}</footer>
</div>
</body>
</html>
`);
  urls.push([m.url + "/", 0.9]);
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
