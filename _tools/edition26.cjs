// Run from the Jekyll root. The two covers remain intact under the same SVG masthead.
const fs=require('node:fs');
const dir='assets/img/';
// Custom high-contrast figures. The curved feet share a baseline.
const year = `
<defs>
 <path id="two" d="M4 29C9 10 22 -2 43 -2C62 -2 76 8 76 25C76 46 58 57 33 75L10 92C31 86 55 99 68 91Q73 88 76 80L78 80L72 100C50 106 23 92 3 101L2 98C14 87 28 77 41 65C55 52 63 39 63 24C63 10 56 1 42 1C24 1 12 13 7 30Z"/>
 <path id="zero" fill-rule="evenodd" d="M43 -2C69 -2 85 21 85 50S69 102 43 102S1 79 1 50S17 -2 43 -2ZM43 1C22 1 15 23 15 50S22 99 43 99S71 77 71 50S64 1 43 1Z"/>
 <path id="six" fill-rule="evenodd" d="M74 -3C42 5 20 24 16 53C22 44 33 39 45 39C65 39 79 51 79 69C79 88 64 102 41 102C17 102 2 85 2 60C2 25 32 2 74 -6ZM42 42C26 42 15 52 15 65C15 86 24 99 42 99C58 99 66 86 66 70C66 53 57 42 42 42Z"/>
</defs>
<g fill="#fffaf0" transform="translate(104 564) scale(1.43 1.52)">
 <use xlink:href="#two"/>
 <use xlink:href="#zero" x="85"/>
 <use xlink:href="#two" x="176"/>
 <use xlink:href="#six" x="261"/>
</g>`;
for(const [kind,cover,top] of [
 ['albums','28-maxime-denuc-club-imperiale.webp',62],
 ['songs','7038634357-score-for-oracle-vocal.png',202]
]){
 const data=fs.readFileSync(dir+'albums-2026/'+cover).toString('base64');
 fs.writeFileSync(dir+'edition26-'+kind+'.svg',`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1600" height="828" viewBox="0 0 1600 828">
 <image width="1600" height="1600" y="${-top*2.5}" xlink:href="data:image/${cover.split('.').pop()};base64,${data}"/>
${year}
</svg>`);
}
