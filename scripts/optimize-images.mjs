/**
 * One-shot image pipeline for the portfolio.
 * Reads the catalog below, writes crisp WebP files into public/work,
 * builds the Open Graph image, then removes the original raster masters
 * from public/ so they are not deployed.
 *
 * Requires `sharp` (already used to produce the committed assets).
 */
import { mkdir, readdir, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve(import.meta.dirname, '..');
const outDir = path.join(root, 'public/work');
const LARGE = 1600;
const SMALL = 800;

/** @type {Array<[string, string, 'Apparel' | 'Branding' | 'Illustration', string]>} */
const catalog = [
  ['rs-pop', 'Rolling Stones — Pop Art', 'Apparel', 'public/Graphics__1.png'],
  ['kiss-hotter', 'KISS — Hotter Than Hell', 'Apparel', 'public/Graphics__2.png'],
  ['marley-fire', 'Bob Marley — Catch a Fire', 'Apparel', 'public/Graphics__3.png'],
  ['leppard-leopard', 'Def Leppard — Leopard', 'Apparel', 'public/Graphics__4.png'],
  ['pantera-cowboys', 'Pantera — Cowboys from Hell', 'Apparel', 'public/Graphics__9.png'],
  ['kiss-celestial', 'KISS — Celestial Emblem', 'Apparel', 'public/Graphics__8.png'],
  ['gnr', "Guns N' Roses", 'Apparel', 'public/Graphics__14.png'],
  ['rs-hackney', 'Rolling Stones — Hackney Diamonds', 'Apparel', 'public/Graphics__16.png'],
  ['avirex', 'Avirex — Chrome Logo', 'Branding', 'public/Graphics__57.png'],
  ['crowes-stars', 'The Black Crowes — Stars & Stripes', 'Apparel', 'public/Graphics__34.png'],
  ['gnr-wreath', "Guns N' Roses — Rose Wreath", 'Apparel', 'public/Graphics__42.png'],
  ['kiss-american', 'KISS — American Tour', 'Apparel', 'public/Graphics__46.png'],
  ['aerosmith-bandana', 'Aerosmith — Winged Logo Bandana', 'Branding', 'public/Experiential Marketing/Exp_Marketing_8.png'],
  ['pantera-cans', 'Pantera — Beer Can Design', 'Branding', 'public/Experiential Marketing/Exp_Marketing_7.png'],
  ['zoot-suit', 'The Zoot Suit Riots — Poster', 'Illustration', 'public/Digital Campaigns/Zoot_Suit_Post__.png'],
  ['hhm', 'Hispanic Heritage Month — Poster', 'Illustration', 'public/Digital Campaigns/HHM_Art.png'],

  ['willie-texas', 'Willie Nelson — Texas', 'Apparel', 'public/Graphics__5.png'],
  ['britney', 'Britney — Portrait', 'Apparel', 'public/Graphics__6.png'],
  ['rs-carnaby', 'Rolling Stones — Carnaby Racing', 'Apparel', 'public/Graphics__7.png'],
  ['rs-floral', 'Rolling Stones — Floral Tongue', 'Apparel', 'public/Graphics__10.png'],
  ['slipknot', 'Slipknot — Tour 2023', 'Apparel', 'public/Graphics__11.png'],
  ['bowie', 'Bowie — Portrait', 'Apparel', 'public/Graphics__12.png'],
  ['kiss-flag', 'KISS — Stars & Stripes', 'Apparel', 'public/Graphics__13.png'],
  ['willie-guitars', 'Willie Nelson — Guitar Flag', 'Apparel', 'public/Graphics__15.png'],
  ['crowes-remedy', 'The Black Crowes — Remedy', 'Apparel', 'public/Graphics__17.png'],
  ['hendrix', 'Hendrix — Monterey Pop', 'Apparel', 'public/Graphics__18.png'],
  ['nicki', 'Nicki Minaj — Super Freaky Girl', 'Apparel', 'public/Graphics__19.png'],
  ['elton-concert', 'Elton John — In Concert', 'Apparel', 'public/Graphics__20.png'],
  ['doja', 'Doja Cat — Portrait', 'Apparel', 'public/Graphics__21.png'],
  ['beach-paradise', 'The Beach Boys — Summer in Paradise', 'Apparel', 'public/Graphics__22.png'],
  ['public-enemy', 'Public Enemy — Fight the Power', 'Apparel', 'public/Graphics__23.png'],
  ['leppard-hysteria', 'Def Leppard — Hysteria Tour 1988', 'Apparel', 'public/Graphics__24.png'],
  ['meat-loaf', 'Meat Loaf — Bat Out of Hell', 'Apparel', 'public/Graphics__25.png'],
  ['gnr-skeletons', "Guns N' Roses — Skeleton Band", 'Apparel', 'public/Graphics__26.png'],
  ['kiss-lightning', 'KISS — Lightning Logo', 'Apparel', 'public/Graphics__27.png'],
  ['beach-america', "The Beach Boys — America's Band", 'Apparel', 'public/Graphics__28.png'],
  ['aerosmith-tour', 'Aerosmith — North American Tour', 'Apparel', 'public/Graphics__29.png'],
  ['lil-wayne', 'Lil Wayne — Lightning Portrait', 'Apparel', 'public/Graphics__30.png'],
  ['willie-austin', 'Willie Nelson — Austin', 'Apparel', 'public/Graphics__31.png'],
  ['marley-kaya', 'Bob Marley & The Wailers — Kaya', 'Apparel', 'public/Graphics__32.png'],
  ['beach-surfin', "The Beach Boys — Surfin' USA", 'Apparel', 'public/Graphics__33.png'],
  ['beatles', 'The Beatles — Magical Mystery Tour', 'Apparel', 'public/Graphics__35.png'],
  ['pantera-skeleton', 'Pantera — Cowboy Skeleton', 'Apparel', 'public/Graphics__36.png'],
  ['marley-exodus', 'Bob Marley — Exodus Europe Tour', 'Apparel', 'public/Graphics__37.png'],
  ['rs-madrid', "Rolling Stones — Europe '82 Madrid", 'Apparel', 'public/Graphics__38.png'],
  ['sabbath-sabotage', "Black Sabbath — Sabotage Tour '75", 'Apparel', 'public/Graphics__40.png'],
  ['queen', 'Queen — Band Portrait', 'Apparel', 'public/Graphics__41.png'],
  ['rs-british', 'Rolling Stones — The British Are Coming', 'Apparel', 'public/Graphics__43.png'],
  ['wallen-car', 'Morgan Wallen — Long Live Cowgirls', 'Apparel', 'public/Graphics__44.png'],
  ['sabbath-portrait', 'Black Sabbath — Blue Portrait', 'Apparel', 'public/Graphics__45.png'],
  ['wallen-rider', 'Morgan Wallen — Cowgirl Rider', 'Apparel', 'public/Graphics__47.png'],
  ['dragons', 'Imagine Dragons — Live in Las Vegas', 'Apparel', 'public/Graphics__48.png'],
  ['willie-flag', 'Willie Nelson — Texas Flag', 'Apparel', 'public/Graphics__49.png'],
  ['kiss-76', "KISS — World Tour '76", 'Apparel', 'public/Graphics__50.png'],
  ['aerosmith-fenway', 'Aerosmith — Live from Fenway Park', 'Apparel', 'public/Graphics__51.png'],
  ['knotfest', 'Knotfest — Japan 2020', 'Apparel', 'public/Graphics__52.png'],
  ['the-who', 'The Who — Live in Concert', 'Apparel', 'public/Graphics__53.png'],
  ['elton-road', 'Elton John — Farewell Yellow Brick Road', 'Apparel', 'public/Graphics__39.png'],
  ['elton-tour', 'Elton John — Farewell Tour 2022', 'Apparel', 'public/Graphics__55.png'],

  ['willie-mark', 'Willie Nelson — Longhorn Mark', 'Branding', 'public/Graphics__54.png'],
  ['rs-cards', 'Rolling Stones — Tongue Card Deck', 'Branding', 'public/Experiential Marketing/Exp_Marketing_6.png'],

  ['gnr-medellin', "Guns N' Roses — Medellín Poster", 'Illustration', 'public/Graphics__56.png'],
  ['dead-ahead', 'Dead Ahead — Riviera Cancun', 'Illustration', 'public/DeadHead_.png'],
  ['mariah', 'Mariah Carey — Merry Christmas to All', 'Illustration', 'public/Mariah_Xmas.png'],
  ['wallen-atlanta', 'Morgan Wallen — Atlanta', 'Illustration', 'public/Morgan_Wallen_Poster.png'],
  ['stevie', 'Stevie Wonder — Portrait', 'Illustration', 'public/Stevie.png'],
  ['juneteenth', 'Juneteenth', 'Illustration', 'public/Digital Campaigns/Juneteenth_2025_full.png'],
  ['book-lovers', 'National Book Lovers Day', 'Illustration', 'public/Digital Campaigns/National_BookLovers_ART.png'],
  ['indigenous', 'Indigenous Peoples Day', 'Illustration', 'public/Digital Campaigns/Indigenous_Peoples_ART.png'],
  ['black-history', 'Black History Month', 'Illustration', 'public/Black_History_Month_IG_Post.png'],
  ['womens-history', "Women's History Month", 'Illustration', 'public/VL_WHM_Option_1.png'],
  ['labor-day', 'Labor Day', 'Illustration', 'public/Digital Campaigns/Labor_Day_ART_Update.png'],
  ['veterans', 'Happy Veterans Day', 'Illustration', 'public/Digital Campaigns/Happy_Veterans_Day__.png'],
  ['farmworkers', 'National Farmworkers Day', 'Illustration', 'public/Digital Campaigns/Farmworkers_ART3.png'],
  ['east-la', '1968 East LA Walkouts', 'Illustration', 'public/East_LA_Walkouts_SLIDE_1.png'],
  ['earth-day', 'Earth Day Is Here', 'Illustration', 'public/EARTH_DAY_SLIDE_1_RVSD.png'],
  ['ada-limon', 'Ada Limón — Poet Laureate', 'Illustration', 'public/Digital Campaigns/Ada_Limon_SLIDE_1.png'],
  ['not-free', 'We Are Not Free Until Everyone Is Free', 'Illustration', 'public/Digital Campaigns/IndependenceDay_2Centered_.png'],
  ['dreams', 'The Dreams That Made Us', 'Illustration', 'public/Digital Campaigns/Dreams_Art_4.png'],
  ['shop-small', 'Shop Small Business', 'Illustration', 'public/Digital Campaigns/ShopSmall_ART.png'],
  ['street-poster', 'Voto Latino — Street Poster', 'Illustration', 'public/VL_Street_Poster_ART_UNDER_5MB.png'],
  ['aca', 'Affordable Care Act', 'Illustration', 'public/ACA_SLIDE_1.png'],
  ['fair-share', 'The Rich Pay Their Fair Share', 'Illustration', 'public/Billionaire_Tax_Slide_1.png'],
  ['free-liam', 'Free Liam', 'Illustration', 'public/FreeLiam_opt3.png'],
  ['congress', '468 Seats in Congress', 'Illustration', 'public/Congress_English_VL_Campus_Toolkit.png'],
  ['democracy', 'Democracy Is on the Ballot', 'Illustration', 'public/Democracy_English_VL_Campus_Toolkit.png'],
  ['superpower', 'Voting Is My Superpower', 'Illustration', 'public/Digital Campaigns/Superpower_post.png'],
  ['tu-voz', 'Tu Voz. Tu Voto.', 'Illustration', 'public/Digital Campaigns/TuVoz_Post.png'],
  ['countdown', '5 Days Until Election Day', 'Illustration', 'public/Digital Campaigns/VL_5Day_Countdown_Graphic.png'],
  ['gerrymandering', 'Stop the Texas Gerrymandering', 'Illustration', 'public/Digital Campaigns/VL_LIVE_V2.png'],
  ['mothers-day', "Mother's Day", 'Illustration', 'public/Digital Campaigns/VL_Mothers_Day.png'],
  ['register-july', 'Voter Registration — July 22', 'Illustration', 'public/Digital Campaigns/VL-VR-Chispa-Michigan_English.png'],
  ['vote-by-mail', 'Vote by Mail', 'Illustration', 'public/Digital Campaigns/VL-VR-Chispa-VoteEarly_psd.jpg'],
  ['vote-early-day', "It's Vote Early Day", 'Illustration', 'public/Digital Campaigns/Vote_Early_Day_IG_Graphic.png'],
  ['skip-crowds', 'Skip the Crowds. Vote Early.', 'Illustration', 'public/Digital Campaigns/Vote_Early_Page1_NALFO_ENG.png'],
  ['census', 'Census', 'Illustration', 'public/Digital Campaigns/Census_SLIDE_1.png'],
  ['immigrant-voting', 'Immigrant Voting', 'Illustration', 'public/Digital Campaigns/Immigrant_Voting_SLIDE_1.png'],
  ['voting-checklist', 'New Year, Same Power', 'Illustration', 'public/Digital Campaigns/Checklist_Voting_2026.png'],
  ['work-week', '32-Hour Work Week', 'Illustration', 'public/Digital Campaigns/32_Hour_Work_Week_SLIDE_1.png'],
  ['register-october', 'Register to Vote — October 7', 'Illustration', 'public/Digital Campaigns/CHISPA_AZ_English_October_7.png'],
  ['your-right', "It's Your Right to Decide", 'Illustration', 'public/Digital Campaigns/NVRG_SLIDE_4.png'],
  ['florida-heat', 'Florida Heat', 'Illustration', 'public/Digital Campaigns/Florida_Heat_Slide_1.png'],
  ['blue-devils', 'Blue Devils — Make a Plan to Vote', 'Illustration', 'public/Digital Campaigns/Duke_V1.jpg'],
  ['ice-families', 'DHS and ICE Are Tearing Families Apart', 'Illustration', 'public/Digital Campaigns/ICE_Agents_ART_2.png'],
  ['latino-vote', 'Latino Voting Power — Reminder', 'Illustration', 'public/Digital Campaigns/HHM_SLIDE_REMINDER_LastSlide.png'],
];

const raster = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif']);

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(full)));
    else files.push(full);
  }
  return files;
}

function isRaster(file) {
  return raster.has(path.extname(file).toLowerCase());
}

async function convertOne(id, source) {
  const input = path.join(root, source);
  const largePath = path.join(outDir, `${id}.webp`);
  const smallPath = path.join(outDir, `${id}-sm.webp`);
  await sharp(input, { failOn: 'none' })
    .rotate()
    .resize({ width: LARGE, height: LARGE, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 82, effort: 5 })
    .toFile(largePath);
  await sharp(input, { failOn: 'none' })
    .rotate()
    .resize({ width: SMALL, height: SMALL, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 76, effort: 5 })
    .toFile(smallPath);

  const large = await sharp(largePath).metadata();
  const small = await sharp(smallPath).metadata();
  const largeStat = await stat(largePath);
  const smallStat = await stat(smallPath);
  const src = `/work/${id}.webp`;
  const srcSet =
    small.width && large.width && small.width < large.width
      ? `/work/${id}-sm.webp ${small.width}w, /work/${id}.webp ${large.width}w`
      : `/work/${id}.webp ${large.width}w`;
  return {
    id,
    src,
    srcSet,
    width: large.width ?? 0,
    height: large.height ?? 0,
    bytes: largeStat.size + (srcSet.includes('-sm') ? smallStat.size : 0),
  };
}

function pieceLiteral(piece, title, category) {
  return `  {
    id: ${JSON.stringify(piece.id)},
    title: ${JSON.stringify(title)},
    category: ${JSON.stringify(category)},
    src: ${JSON.stringify(piece.src)},
    srcSet: ${JSON.stringify(piece.srcSet)},
    width: ${piece.width},
    height: ${piece.height},
  }`;
}

async function writeWorkModule(records) {
  const body = `/**
 * Portfolio pieces. Titles describe the artwork itself.
 * Image files are generated by scripts/optimize-images.mjs.
 */
export type WorkCategory = 'Apparel' | 'Branding' | 'Illustration';

export interface WorkPiece {
  id: string;
  title: string;
  category: WorkCategory;
  src: string;
  srcSet: string;
  width: number;
  height: number;
}

export const workCategories = ['All', 'Apparel', 'Branding', 'Illustration'] as const;
export type WorkFilter = (typeof workCategories)[number];

export const work: WorkPiece[] = [
${records.join(',\n')}
];

export function filterWork(category: WorkFilter): WorkPiece[] {
  if (category === 'All') return work;
  return work.filter((piece) => piece.category === category);
}
`;
  await writeFile(path.join(root, 'src/content/work.ts'), body);
}

async function buildOg() {
  const tiles = ['rs-pop', 'kiss-hotter', 'marley-fire', 'leppard-leopard'];
  const buffers = await Promise.all(
    tiles.map((id) =>
      sharp(path.join(outDir, `${id}.webp`))
        .resize(248, 248, { fit: 'cover' })
        .png()
        .toBuffer(),
    ),
  );

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#0a0a0a"/>
  <path d="M72 132V62L100 88L128 62V132" fill="none" stroke="#f3f1ec" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M86 108L100 128L114 108" fill="none" stroke="#f0a92a" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="148" y="112" fill="#f3f1ec" font-family="Inter, Liberation Sans, sans-serif" font-size="26" font-weight="600" letter-spacing="5">DANNY MOTA</text>
  <text x="72" y="230" fill="#f3f1ec" font-family="Inter, Liberation Sans, sans-serif" font-size="48" font-weight="500">Apparel &amp; licensing</text>
  <text x="72" y="292" fill="#8d8a83" font-family="Inter, Liberation Sans, sans-serif" font-size="48" font-weight="500">graphic designer</text>
  <text x="72" y="370" fill="#bdb9b1" font-family="Inter, Liberation Sans, sans-serif" font-size="22">Vintage-inspired apparel graphics for</text>
  <text x="72" y="404" fill="#bdb9b1" font-family="Inter, Liberation Sans, sans-serif" font-size="22">music, fashion and culture brands.</text>
  <circle cx="84" cy="470" r="6" fill="#4ade80"/>
  <text x="104" y="477" fill="#e3dfd7" font-family="Inter, Liberation Sans, sans-serif" font-size="18">Open to contract &amp; full-time roles</text>
</svg>`;

  const base = await sharp(Buffer.from(svg)).png().toBuffer();
  const originX = 668;
  const originY = 59;
  const size = 248;
  const gap = 16;
  await sharp(base)
    .composite([
      { input: buffers[0], left: originX, top: originY },
      { input: buffers[1], left: originX + size + gap, top: originY },
      { input: buffers[2], left: originX, top: originY + size + gap },
      { input: buffers[3], left: originX + size + gap, top: originY + size + gap },
    ])
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(path.join(root, 'public/og.jpg'));

  const icon = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" viewBox="0 0 32 32">
  <rect width="32" height="32" rx="6" fill="#0a0a0a"/>
  <path d="M6 26V7L16 16L26 7V26" fill="none" stroke="#f3f1ec" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M12 18.5L16 25L20 18.5" fill="none" stroke="#f0a92a" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;
  await sharp(Buffer.from(icon)).png().toFile(path.join(root, 'public/apple-touch-icon.png'));
}

async function removeOriginalRasters() {
  const keep = new Set([
    path.join(root, 'public/og.jpg'),
    path.join(root, 'public/apple-touch-icon.png'),
  ]);
  const files = await walk(path.join(root, 'public'));
  for (const file of files) {
    if (file.startsWith(outDir + path.sep)) continue;
    if (!isRaster(file)) continue;
    if (keep.has(file)) continue;
    await rm(file);
  }
  for (const dir of ['Digital Campaigns', 'Experiential Marketing']) {
    const full = path.join(root, 'public', dir);
    await rm(full, { recursive: true, force: true });
  }
}

async function main() {
  const beforeFiles = (await walk(path.join(root, 'public'))).filter(isRaster);
  let beforeBytes = 0;
  for (const file of beforeFiles) beforeBytes += (await stat(file)).size;

  const missing = [];
  for (const [, , , source] of catalog) {
    try {
      await stat(path.join(root, source));
    } catch {
      missing.push(source);
    }
  }
  if (missing.length) {
    console.error('Missing sources:\n' + missing.join('\n'));
    process.exit(1);
  }

  await mkdir(outDir, { recursive: true });
  const records = [];
  let optimizedBytes = 0;
  for (const [id, title, category, source] of catalog) {
    const piece = await convertOne(id, source);
    optimizedBytes += piece.bytes;
    records.push(pieceLiteral(piece, title, category));
    process.stdout.write(`ok ${id} ${Math.round(piece.bytes / 1024)}KB\n`);
  }

  await writeWorkModule(records);
  await buildOg();
  await removeOriginalRasters();

  const afterFiles = (await walk(path.join(root, 'public'))).filter(isRaster);
  let afterBytes = 0;
  for (const file of afterFiles) afterBytes += (await stat(file)).size;

  const report = {
    beforeBytes,
    beforeMB: +(beforeBytes / 1048576).toFixed(2),
    beforeCount: beforeFiles.length,
    afterBytes,
    afterMB: +(afterBytes / 1048576).toFixed(2),
    afterCount: afterFiles.length,
    pieces: catalog.length,
    optimizedBytes,
  };
  await writeFile(path.join(root, 'scripts/image-report.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
