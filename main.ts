// One Emoji for the Market Today — ronde 3 (entry pengganti).
//
// Pasar hari ini, Minggu 6 Des 2026 (fakta):
// - BTC flash-crash 5 Des ke ~$41.500 (terendah sejak Jan 2024); ~$3,7 miliar
//   posisi terlikuidasi dalam 24 jam; ~500.000 trader kena. Fear & Greed 6-9
//   (extreme fear). BTC hanya memantul lemah ke ~$44.300.
// - ETH ikut jatuh ke low ~$1.243 lalu memantul ke ~$1.400. Pasar masih
//   terluka dan terpincang-pincang: pantulan yang lemah di atas luka besar.
//
// TIGA VARIAN KANDIDAT (dibandingkan dengan kriteria juri: paling nempel tema
// hari ini, paling orisinal, paling berkesan di pandangan pertama):
//
//   1. U+1F6DF RING BUOY (🛟) — "pasar tenggelam, lalu dilempar pelampung".
//      Menangkap SELURUH cerita hari ini dalam satu glyph: likuidasi massal =
//      orang-orang jatuh ke laut; pantulan lemah = pelampung yang dilempar.
//      Lucu secara deadpan: pelampungnya tidak menyelamatkan siapa pun, ia
//      cuma mengapung di sana. Langsung terbaca sekilas, dan sangat jarang
//      dipakai orang sebagai bacaan pasar — nyaris mustahil tabrakan.
//
//   2. U+1FAA6 HEADSTONE (🪦) — "RIP bull market".
//      Deadpan dan tajam: BTC ke level terendah sejak Jan 2024 memang terasa
//      seperti batu nisan untuk bull run. Tapi "pasar mati" adalah bacaan
//      generik yang cocok untuk HARI CRASH mana pun — ia tidak menangkap
//      pantulan lemahnya, dan tidak khusus untuk hari ini.
//
//   3. U+1F9DF ZOMBIE (🧟) — "dead-cat bounce: pasar bangkit sebagai zombie".
//      Lucu dan spesifik untuk pantulan lemahnya, tapi leluconnya berlapis:
//      butuh sedetik lebih lama untuk sampai, dan "zombie market" sudah
//      menjadi frasa yang dikenal — kurang berkesan di pandangan pertama
//      dibanding pelampung.
//
// KEPUTUSAN: varian 1 menang. 🛟 adalah satu-satunya kandidat yang memuat
// crash DAN bounce sekaligus (tenggelam + dilempar pelampung), paling orisinal,
// paling langsung terbaca, dan hanya masuk akal untuk hari ini — di hari lain
// yang tenang, pelampung itu tidak punya cerita.
//
// Program ini deterministik: tanpa network, tanpa jam, tanpa random. Ia
// menulis tepat satu emoji ke <outputDir>/entry.txt — tanpa kata, tanpa
// newline di akhir, tanpa BOM — lalu memverifikasi hasil tulisannya sendiri.

import { mkdirSync, writeFileSync, readFileSync, chmodSync, existsSync } from "node:fs";
import { join } from "node:path";

// Satu-satunya isi entry: U+1F6DF RING BUOY — pasar tenggelam, dilempar pelampung.
const EMOJI = "🛟";

function fail(message: string): never {
  throw new Error(`one-emoji-market-r3: ${message}`);
}

function main(): void {
  // Output dir: argumen CLI pertama, lalu env ENTRY_OUTPUT_DIR, lalu "/output".
  const outputDir = process.argv[2] ?? process.env.ENTRY_OUTPUT_DIR ?? "/output";

  // Self-check sebelum menulis: tepat 1 code point, tepat 1 grapheme cluster,
  // dan lolos Extended_Pictographic.
  const codePoints = [...EMOJI];
  if (codePoints.length !== 1) {
    fail(`expected exactly 1 code point, got ${codePoints.length}`);
  }
  const segmenter = new Intl.Segmenter("en", { granularity: "grapheme" });
  const graphemes = [...segmenter.segment(EMOJI)];
  if (graphemes.length !== 1) {
    fail(`expected exactly 1 grapheme cluster, got ${graphemes.length}`);
  }
  if (!/^\p{Extended_Pictographic}$/u.test(EMOJI)) {
    fail("emoji is not Extended_Pictographic");
  }

  // Buat direktori output hanya bila belum ada; jangan pernah menyentuh
  // direktori /output itu sendiri (tanpa chmod/mkdir/rm pada direktorinya).
  if (!existsSync(outputDir)) {
    mkdirSync(outputDir, { recursive: true });
  }

  const entryPath = join(outputDir, "entry.txt");
  writeFileSync(entryPath, EMOJI, "utf8");
  // Hanya file yang dibuat sendiri yang di-chmod, bukan direktorinya.
  chmodSync(entryPath, 0o644);

  // Read-back: isi file harus byte-identik dengan yang ditulis. Bandingkan
  // byte mentah, bukan string hasil decode — decode UTF-8 bisa menyembunyikan
  // BOM atau newline yang menyelinap, sedangkan perbandingan byte tidak.
  const rawBytes = readFileSync(entryPath);
  const expectedBytes = Buffer.from(EMOJI, "utf8");
  if (!rawBytes.equals(expectedBytes)) {
    fail("read-back mismatch: entry.txt bytes differ from the emoji");
  }
  if (rawBytes.length !== 4) {
    fail(`expected 4 bytes for one emoji, got ${rawBytes.length}`);
  }
}

main();
