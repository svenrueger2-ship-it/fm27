// v9.1: "press photos" for newspaper articles and the home screen – composed in the browser from the
// real player/coach photos shipped with the game, drawn portraits, club crests and a floodlit stadium scene.
// No pictures are downloaded: everything is built from data that is already in the game.
import { esc, crest, portrait, coachFace } from './dom.js';

const BADGE = {
  transfer: '✍️ OFFIZIELL', analyse: '🔍 ANALYSE', trainer: '🎠 NEUER TRAINER', krise: '🔥 KRISE', torjaeger: '👟 TORJÄGER',
  fenster: '🪟 TRANSFERFENSTER', bilanz: '💰 BILANZ', deadline: '⏰ DEADLINE DAY', boulevard: '📸 EXKLUSIV', interview: '🎙️ INTERVIEW',
  portrait: '🌱 TALENT', saison: '🏆 SAISON', welt: '🌍 REALLIFE', kolumne: '🖋️ KOLUMNE', geruecht: '🔎 GERÜCHT', elf: '⭐ ELF DER WOCHE', potm: '🏅 SPIELER DES MONATS', nati: '🇩🇪 NATIONALMANNSCHAFT',
};

/** Picks what the photo shows: { club, from, player, coach } */
function subjectOf(w, a) {
  const player = a.player != null ? w.players[a.player] : null;
  const cid = a.club ?? player?.clubId ?? (a.type === 'welt' ? null : w.userClubId);
  const club = cid != null ? w.clubs[cid] || null : null;
  const from = a.from != null ? w.clubs[a.from] : null;
  return { player, club, from, coach: a.coach || null };
}

/**
 * Returns the HTML of a press photo for article `a`.
 * size: 'hero' (article header), 'teaser' (front page), 'thumb' (small list image)
 */
export function pressPhoto(w, a, size = 'hero') {
  const { player, club, from, coach } = subjectOf(w, a);
  const NAT = { GER: ['#1a1a1a', '#dd0000', '#ffce00'] }[a.nation];
  const c1 = NAT ? NAT[1] : club?.colors?.primary || '#3a3358', c2 = NAT ? NAT[2] : club?.colors?.secondary || '#ffffff';
  const px = size === 'hero' ? 300 : size === 'teaser' ? 150 : 74;
  let subject = '';
  if (player) subject = `<div class="ph-person">${portrait(player, club, px)}</div>`;
  else if (coach && coachFace(coach, px)) subject = `<div class="ph-person">${coachFace(coach, px)}</div>`;
  else if (coach) subject = `<div class="ph-person ph-silhouette" style="width:${px}px;height:${px}px"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="36" r="19"/><path d="M14 100c2-26 17-38 36-38s34 12 36 38z"/></svg></div>`;
  const crests = from && club && from !== club
    ? `<div class="ph-swap">${crest(from, size === 'thumb' ? 26 : 54)}<i>➜</i>${crest(club, size === 'thumb' ? 26 : 54)}</div>`
    : NAT ? `<div class="ph-flag" style="--f1:${NAT[0]};--f2:${NAT[1]};--f3:${NAT[2]}"></div>`
    : club ? `<div class="ph-crest">${crest(club, size === 'hero' ? 320 : size === 'teaser' ? 190 : 80)}</div>` : '';
  const score = a.type === 'match' && a.score ? `<div class="ph-score">${esc(a.score)}</div>` : '';
  const badge = BADGE[a.type] && size !== 'thumb' ? `<span class="ph-badge">${BADGE[a.type]}${a.badge ? ` · ${esc(a.badge)}` : ''}</span>` : '';
  const cap = size === 'hero' ? `<figcaption>${esc(player ? `${player.firstName} ${player.lastName}`.trim() : coach || club?.name || '')}${NAT ? ' · Nationalmannschaft' : club && (player || coach) ? ` · ${esc(club.short)}` : ''}<span>Foto: ${esc(a.paper || 'Archiv')}</span></figcaption>` : '';
  const seed = (a.id || 1) * 37;
  return `<figure class="press-photo ph-${size} ph-t-${esc(a.type || 'x')}${player || coach ? ' has-person' : ''}" style="--c1:${c1};--c2:${c2};--lx:${12 + (seed % 18)}%;--rx:${70 + (seed % 16)}%">
    <div class="ph-stadium"></div>${crests}${subject}${score}${badge}${cap}</figure>`;
}

/** Big matchday poster for the home screen: both crests, the stars of both teams and the kick-off. */
export function matchPoster(w, home, away, { label = 'Nächstes Spiel', sub = '' } = {}) {
  const star = (c) => c.squad.map((id) => w.players[id]).filter((p) => p && !(p.injury > 0)).sort((a, b) => b.ovr - a.ovr)[0];
  const sh = star(home), sa = star(away);
  return `<div class="match-poster" style="--c1:${home.colors.primary};--c2:${away.colors.primary}">
    <div class="mp-bg"></div>
    <div class="mp-side mp-home">${sh ? `<div class="mp-star">${portrait(sh, home, 150)}</div>` : ''}<div class="mp-crest">${crest(home, 86)}</div><b>${esc(home.name)}</b></div>
    <div class="mp-mid"><small>${esc(label)}</small><strong>VS</strong><span>${esc(sub)}</span></div>
    <div class="mp-side mp-away">${sa ? `<div class="mp-star">${portrait(sa, away, 150)}</div>` : ''}<div class="mp-crest">${crest(away, 86)}</div><b>${esc(away.name)}</b></div>
  </div>`;
}
