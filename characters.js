// Personages: bijnaam, echte naam, omschrijving, stats en special.
// Pas hier gerust teksten aan: zowel het grote scherm als de telefoons lezen dit bestand.
(function (root) {
  const CHARACTERS = [
    {
      id: 'nadir', nick: 'DIRTY TEACHER', name: 'Nadir', color: '#5aa0ff',
      tagline: 'Weet het altijd beter (en heeft gelijk)',
      bio: 'Marokkaanse docent die elke discussie wint, ook die waar hij niet bij was. Begint iedere zin met "Eigenlijk..." en het irritante is: hij heeft dan ook nog gelijk.',
      stats: { hp: 100, speed: 1.0, power: 1.05 },
      special: { name: 'Nablijven!', cd: 6, quote: 'Eigenlijk... heb ik gewoon gelijk.', desc: 'Gooit een rode pen met FOUT! erop. Wie geraakt wordt staat 1,5 sec stil en moet nablijven.' },
      quotes: ['Eigenlijk...', 'Dat staat gewoon in de syllabus.', 'Ik had het toch gezegd.', 'Huiswerk voor morgen: verliezen.', 'Correctie: ik win.'],
    },
    {
      id: 'cengiz', nick: 'PIÇ', name: 'Cengiz', color: '#9aa3b5',
      tagline: 'Turks-Nederlands, sinds kort diep Koerdisch',
      bio: 'Was tot vorige maand gewoon Turks-Nederlands. Nu draagt hij een puşi, kent hij drie halay-passen en vertelt hij iedereen over zijn "echte roots".',
      stats: { hp: 100, speed: 1.05, power: 1.0 },
      special: { name: 'Halay Draaikolk', cd: 7, quote: 'Ez Kurd im! (sinds vorige week)', desc: 'Pakt zijn puşi en draait als een razende halay-danser. Iedereen in de buurt wordt meerdere keren geraakt.' },
      quotes: ['Ez Kurd im! (sinds vorige week)', 'Mijn roots gaan heel diep. Sinds kort.', 'Halay, iedereen in de rij!', 'Noem me geen Turk, broer.'],
    },
    {
      id: 'rahim', nick: 'THE CHEATER', name: 'Rahim', color: '#ff8a6a',
      tagline: 'Droge humor, en speelt altijd vals',
      bio: 'Surinaams-Hindoestaans, vertrekt geen spier bij zijn eigen grappen en speelt bij elk bordspel vals. Heeft altijd nog een aas in zijn mouw.',
      stats: { hp: 110, speed: 0.95, power: 1.05 },
      special: { name: 'Kaart uit de Mouw', cd: 8, quote: 'Dit stond gewoon in de spelregels.', desc: 'Gooit een waaier azen uit zijn mouw. Elke kaart pikt 5 HP van de ander. Huisregel.' },
      quotes: ['Rustig. Ik heb nog drie azen in mijn mouw.', 'Dit stond gewoon in de spelregels.', 'Huisregel, broer.', 'Ik win altijd. Eerlijk is eerlijk. Bijna.'],
    },
    {
      id: 'nana', nick: 'THE JUDGE', name: 'Nana', color: '#ffb347',
      tagline: 'Food-influencer: alles moet op camera',
      bio: 'Ghanees-Nederlands en altijd aan het filmen. Eet pas als het eten gefotografeerd is en vecht pas als de ringlamp aan staat. "Jongens wacht, nog één take."',
      stats: { hp: 95, speed: 1.08, power: 1.0 },
      special: { name: 'Ringlamp Flits', cd: 8, quote: 'Wacht, even content pakken!', desc: 'Ringlamp vol aan en filmen maar: iedereen vóór hem is 2 sec verblind.' },
      quotes: ['Wacht, even content pakken!', 'Like en abonneer!', 'Dit gaat viral, ik voel het.', 'Mijn oordeel: jij verliest.'],
    },
    {
      id: 'raquim', nick: 'BHAI', name: 'Raquim', color: '#3fd1bf',
      tagline: 'De goodguy met de beste verhalen',
      bio: 'Surinaams, lacht met iedereen en houdt echt van het leven. Elk verhaal begint met "Ik zweer het, dit is echt gebeurd..." en daarna kan niemand nog vechten van het lachen.',
      stats: { hp: 110, speed: 1.0, power: 0.95 },
      special: { name: 'Verhaal van Toen', cd: 9, quote: 'Ik zweer het, dit is echt gebeurd...', desc: 'Begint een verhaal. Tegenstanders in de buurt liggen 2 sec dubbel van het lachen. Goede vibes: +8 HP.' },
      quotes: ['Ik zweer het, dit is echt gebeurd...', 'Wacht, laat me dit verhaal afmaken!', 'Hahaha, gewoon genieten man!', 'Bhai, rustig, rustig.'],
    },
    {
      id: 'ritchi', nick: 'THE DRUNK', name: 'Ritchi', color: '#b388ff',
      tagline: 'Feestbeest met een zak chips',
      bio: 'Somalisch-Nederlands en altijd in voor een feestje. Heeft altijd een zak chips bij zich (paprika, uiteraard) en deelt alleen als hij wint.',
      stats: { hp: 100, speed: 1.12, power: 0.95 },
      special: { name: 'Chipsregen', cd: 6, quote: 'Wie heeft er nog chips?', desc: 'Strooit een waaier paprikachips over de straat. Daarna feestboost: 3 sec sneller.' },
      quotes: ['Wie heeft er nog chips?', 'Na dit gevecht: feestje!', 'Nog eentje dan.', 'De afterparty is bij mij.'],
    },
    {
      id: 'alex', nick: 'EL STONERO', name: 'Alex', color: '#7fb0e8',
      tagline: 'Altijd te laat, maar wel met vlees',
      bio: 'Argentijn die zegt dat hij "er over vijf minuten" is en drie kwartier later binnenkomt. Agenda: asado, sigaretje, nog een sigaretje.',
      stats: { hp: 100, speed: 0.95, power: 1.12 },
      special: { name: 'Ben er over 5 min', cd: 8, quote: 'Sorry, file.', desc: 'Verdwijnt en valt "iets later" uit de lucht op de dichtstbijzijnde tegenstander. Rookwolk vertraagt.' },
      quotes: ['Ben er over 5 minuten!', 'Sorry, file.', 'Eerst een sigaretje.', 'Is het vlees al klaar?'],
    },
    {
      id: 'felicio', nick: 'LEIS MAN', name: 'Felicio', color: '#7ad86f',
      tagline: 'Bordspelkoning, lui als hij stoned is',
      bio: 'Surinaams-Javaans en heeft voor elke avond een bordspel bij zich. Is hij eenmaal stoned, dan wordt hij de Leis Man: giechelen en niet meer van de bank af.',
      stats: { hp: 100, speed: 0.95, power: 1.0 },
      special: { name: 'Dobbelen maar!', cd: 7, quote: 'Hihihi... wie was er aan de beurt?', desc: 'Gooit een dobbelsteen. 1: raakt zichzelf. 6: YAHTZEE, schade aan iedereen. Daartussen een verrassing.' },
      quotes: ['Hihihi...', 'Wacht, wie was er aan de beurt?', 'Nog één potje Catan?', 'Ik ga even liggen, hoor.'],
    },
  ];
  if (typeof module !== 'undefined' && module.exports) module.exports = CHARACTERS;
  else root.CHARACTERS = CHARACTERS;
})(this);
