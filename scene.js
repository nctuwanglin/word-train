// 首頁風景、火車頭與課程背景，全部用 SVG 畫。座標系 1600 x 1000，貼齊畫面底部。
const WHEEL = `<svg class="wheel" viewBox="-50 -50 100 100"><circle r="49" fill="#262c4d"/><circle r="40" fill="#f6b92b"/><circle r="32" fill="#39406b"/><g stroke="#f6b92b" stroke-width="7" stroke-linecap="round"><path d="M0-34V34M-29-17L29 17M-29 17L29-17"/></g><circle r="11" fill="#ffe08a"/><circle r="5" fill="#262c4d"/></svg>`;
const wheelAt = (x, y, r) => WHEEL.replace('<svg', `<svg x="${x - r}" y="${y - r}" width="${r * 2}" height="${r * 2}"`);

const LOCO = `<svg viewBox="0 0 400 309" aria-hidden="true"><defs>
<linearGradient id="lr" x2="0" y2="1"><stop stop-color="#ff8a80"/><stop offset=".28" stop-color="#f2423f"/><stop offset="1" stop-color="#a91d38"/></linearGradient>
<linearGradient id="lc" x2="1" y2="1"><stop stop-color="#ff6a5e"/><stop offset="1" stop-color="#b5223b"/></linearGradient>
<linearGradient id="lg" x2="0" y2="1"><stop stop-color="#ffeaa0"/><stop offset=".5" stop-color="#ffc62e"/><stop offset="1" stop-color="#d98a12"/></linearGradient>
<linearGradient id="ld" x2="1"><stop stop-color="#59629a"/><stop offset=".4" stop-color="#363d68"/><stop offset="1" stop-color="#20264a"/></linearGradient>
<linearGradient id="lw" x2="1" y2="1"><stop stop-color="#e6fbff"/><stop offset="1" stop-color="#8ed6f7"/></linearGradient></defs>
<g class="smoke" fill="#fff"><circle cx="106" cy="40" r="17"/><circle cx="118" cy="34" r="22"/><circle cx="104" cy="36" r="14"/></g>
<rect x="44" y="232" width="346" height="22" rx="8" fill="#20264a"/>
<path d="M88 134V84h36v50z" fill="url(#ld)"/><path d="M72 84l10-32h48l10 32z" fill="url(#ld)"/><rect x="74" y="44" width="64" height="13" rx="6.5" fill="url(#lg)"/>
<path d="M164 132q0-38 28-38t28 38z" fill="url(#lg)"/><rect x="184" y="84" width="16" height="13" rx="6" fill="#d98a12"/>
<rect x="46" y="124" width="230" height="114" rx="50" fill="url(#lr)"/><rect x="82" y="134" width="150" height="12" rx="6" fill="#fff" opacity=".5"/>
<rect x="34" y="138" width="30" height="88" rx="15" fill="url(#ld)"/><circle cx="36" cy="160" r="19" fill="url(#lg)"/><circle cx="34" cy="160" r="12" fill="#fffbe0"/>
<rect x="74" y="125" width="10" height="112" fill="url(#lg)"/><rect x="232" y="124" width="10" height="114" fill="url(#lg)"/>
<rect x="94" y="154" width="128" height="68" rx="20" fill="#8f1730" opacity=".5"/><rect x="94" y="150" width="128" height="66" rx="20" fill="url(#lg)"/><text x="158" y="201" font-size="50" font-weight="700" text-anchor="middle" fill="#a3172f" font-family="Fredoka,Andika,sans-serif">GO!</text>
<rect x="250" y="70" width="132" height="170" rx="14" fill="url(#lc)"/><rect x="250" y="196" width="132" height="10" fill="url(#lg)"/>
<path d="M234 80q4-40 44-40h76q40 0 44 40z" fill="url(#ld)"/><rect x="232" y="72" width="168" height="13" rx="6.5" fill="url(#lg)"/>
<rect x="266" y="94" width="100" height="92" rx="22" fill="url(#lg)"/><rect x="273" y="101" width="86" height="78" rx="16" fill="url(#lw)"/>
<svg x="273" y="101" width="86" height="78"><image class="driver" href="img/rabbit.webp" x="3" y="6" width="80" height="80"/></svg>
<path d="M8 292l34-66h38v66z" fill="url(#lg)"/><path d="M30 290l20-60M48 290l10-60M66 290v-60" stroke="#b8700b" stroke-width="5"/>
${wheelAt(112, 278, 32)}${wheelAt(186, 278, 32)}${wheelAt(306, 262, 48)}<rect x="104" y="272" width="210" height="11" rx="5.5" fill="#cfd6ee"/><circle cx="112" cy="277" r="8" fill="#8d97c0"/><circle cx="186" cy="277" r="8" fill="#8d97c0"/><circle cx="306" cy="277" r="8" fill="#8d97c0"/></svg>`;

const at = (id, x, y, s = 1) => `<use href="#${id}" transform="translate(${x} ${y}) scale(${s})"/>`;
const SCENE = `<defs>
<linearGradient id="sky" x2="0" y2="1"><stop class="k1"/><stop offset=".45" class="k2"/><stop offset=".78" class="k3"/></linearGradient>
<linearGradient id="fuji" x2="0" y2="1"><stop class="f1"/><stop offset=".75" class="f2"/></linearGradient>
${[1, 2, 3, 4].map(i => `<linearGradient id="h${i}" x2="0" y2="1"><stop class="h${i}a"/><stop offset="1" class="h${i}b"/></linearGradient>`).join('')}
<linearGradient id="cl" x2="0" y2="1"><stop class="c1"/><stop offset="1" class="c2"/></linearGradient>
<radialGradient id="glow"><stop class="g1"/><stop offset="1" class="g1" stop-opacity="0"/></radialGradient>
<radialGradient id="tg" cx=".35" cy=".25" r=".85"><stop class="t1"/><stop offset="1" class="t2"/></radialGradient>
<radialGradient id="tp" cx=".35" cy=".25" r=".85"><stop class="p1"/><stop offset="1" class="p2"/></radialGradient>
<g id="cloud"><path fill="url(#cl)" d="M-120 40a42 42 0 0 1-4-84 62 62 0 0 1 104-44 74 74 0 0 1 128 30 50 50 0 0 1 10 98z"/></g>
<g id="tree"><ellipse cy="4" rx="46" ry="9" fill="#0a3a2a" opacity=".22"/><path d="M-9 4q5-40 0-70h18q-5 34 0 70z" fill="#8a5a3a"/><circle cx="-26" cy="-78" r="34" fill="url(#tg)"/><circle cx="28" cy="-80" r="36" fill="url(#tg)"/><circle cy="-112" r="42" fill="url(#tg)"/></g>
<g id="sakura"><ellipse cy="4" rx="64" ry="11" fill="#0a3a2a" opacity=".22"/><path d="M-11 5q8-44-2-66l-30-34 8-6 30 24 6-40h8l2 44 34-26 6 8-38 40q-8 24 0 56z" fill="#7a4a44"/>
<circle cx="-56" cy="-104" r="36" fill="url(#tp)"/><circle cx="54" cy="-104" r="38" fill="url(#tp)"/><circle cx="-26" cy="-146" r="42" fill="url(#tp)"/><circle cx="30" cy="-150" r="42" fill="url(#tp)"/><circle cx="0" cy="-108" r="38" fill="url(#tp)"/>
<g class="petal"><circle cx="-62" cy="-116" r="5"/><circle cx="-34" cy="-162" r="6"/><circle cx="10" cy="-126" r="5"/><circle cx="40" cy="-166" r="5"/><circle cx="62" cy="-112" r="6"/><circle cx="-14" cy="-98" r="4"/></g></g>
${[['a', '#ff7461', '#c93b46'], ['b', '#5aa7ef', '#2f6fc4'], ['c', '#ffbd45', '#dd8420']].map(([k, a, b]) => `<g id="house${k}"><ellipse cx="6" cy="1" rx="54" ry="8" fill="#0a3a2a" opacity=".2"/><path d="M-38 0v-46h50V0z" class="wall"/><path d="M12 0v-46l28 0V0z" class="wall2"/><path d="M-48-42l24-34h50L12-42z" fill="${a}"/><path d="M12-42l14-34 24 34z" fill="${b}"/><path d="M-6 0v-24q0-6 6-6t6 6V0z" fill="#9a6240"/><rect x="-30" y="-33" width="17" height="17" rx="3" class="win"/><rect x="20" y="-30" width="12" height="14" rx="3" class="win"/></g>`).join('')}
</defs>
<path fill="url(#sky)" d="M0 0h1600v1000H0z"/>
<g class="night" fill="#fff">${[[120, 90, 3], [260, 210, 2], [420, 70, 2.5], [560, 170, 3], [690, 60, 2], [780, 230, 2.5], [900, 110, 3], [1010, 300, 2], [1290, 80, 2.5], [1390, 250, 3], [1500, 130, 2], [330, 330, 2]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>
<circle cx="1010" cy="200" r="230" fill="url(#glow)"/><image class="day" href="img/sun.webp" x="920" y="110" width="180" height="180"/><image class="night" href="img/moon.webp" x="930" y="120" width="160" height="160"/>
<g class="drift">${at('cloud', 330, 270, 1)}${at('cloud', 1330, 330, 1.1)}</g><g class="drift slow">${at('cloud', 690, 180, .62)}${at('cloud', 90, 420, .6)}${at('cloud', 1130, 430, .5)}</g>
<path fill="url(#fuji)" d="M330 700Q560 610 680 420q22-30 44-34 36 10 72 0 24 6 44 36 130 190 360 278z"/>
<path class="snow" d="M646 472l34-52q22-30 44-34 36 10 72 0 24 6 44 36l32 50q-20 20-40 0-16 32-42 6-20 36-42 2-22 28-44-4-20 28-58-4z"/>
<path fill="url(#h1)" d="M0 640q160-90 340-30t330-10 360-10 300-20 270 40v390H0z"/>
<path fill="url(#h2)" d="M0 720q190-120 420-40t470-10 410-30 300 40v320H0z"/>
${at('tree', 90, 700, .5)}${at('tree', 140, 690, .62)}${at('housea', 300, 694, .9)}${at('housec', 400, 706, .8)}${at('tree', 480, 712, .6)}${at('houseb', 1080, 688, .85)}${at('housea', 1180, 676, .75)}${at('tree', 1000, 700, .6)}${at('tree', 1270, 676, .66)}${at('tree', 1320, 680, .5)}
<path fill="url(#h3)" d="M0 800q260-110 560-40t560-20 480 0v260H0z"/>
${at('sakura', 220, 790, .95)}${at('tree', 40, 800, .95)}${at('sakura', 640, 790, .8)}${at('tree', 760, 790, .8)}${at('sakura', 960, 780, .92)}${at('tree', 1400, 780, .95)}${at('sakura', 1520, 790, 1)}
<path fill="url(#h4)" d="M0 850q400-40 800-14t800-6v170H0z"/>
<g class="tuft">${Array.from({ length: 26 }, (_, i) => `<path d="M${(i * 397) % 1600} ${925 + (i * 53) % 65}q-2-9-8-13m8 13v-17m0 17q2-9 8-13"/>`).join('')}</g>
${[[60, 926], [130, 950], [470, 934], [560, 960], [1040, 930], [1110, 955], [1420, 930], [1500, 955]].map(([x, y], i) => `<image href="img/${i % 3 ? 'tulip' : 'blossom'}.webp" x="${x}" y="${y - 30}" width="${i % 3 ? 58 : 38}" height="${i % 3 ? 58 : 38}"/>`).join('')}`;

const LAND = `<svg id="land" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g fill="#fff" opacity=".55"><path d="M170 250a40 40 0 0 1-4-80 60 60 0 0 1 100-42 70 70 0 0 1 122 28 48 48 0 0 1 10 94z"/><path d="M1240 330a34 34 0 0 1-4-68 50 50 0 0 1 84-34 60 60 0 0 1 102 24 40 40 0 0 1 8 78z"/></g>
<path class="l1" d="M0 720q220-150 520-50t560-30 520 10v350H0z"/><g class="l1">${[[120, 690], [210, 660], [1300, 660], [1390, 670], [1480, 670]].map(([x, y]) => `<circle cx="${x}" cy="${y - 50}" r="46"/><path d="M${x - 6} ${y - 40}h12v70h-12z"/>`).join('')}</g>
<path class="l2" d="M0 830q340-110 760-30t840-30v230H0z"/><path class="l3" d="M0 920q420-60 820-20t780-10v110H0z"/></svg>`;
