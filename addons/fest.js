/* Mana Illu add-on: which festival or holy day is it? Works for any date and city, on the device, from the page's own panchangam engine.
   Each festival is decided at its own part of the day (sunrise, morning, midday, afternoon, dusk, midnight), as the almanacs do.
   k: 0 = Shukla Padyami ... 14 = Pournami, 15 = Krishna Padyami ... 29 = Amavasya. m: 0 = Chaitra ... 11 = Phalguna (month ends at Amavasya). */
(function (G) {
  'use strict';
  // id: [name, month, tithi, part of the day, what it is, how it is kept (steps), 'big' if a main festival, good for new starts: 1 yes / 0 prayer day]
  var F = [
    ['ugadi', 'Ugadi', 0, 0, 'rise', 'The Telugu new year. A new samvatsaram begins today.', ['Oil bath at sunrise and new clothes', 'Mango leaves at the door', 'Make Ugadi pachadi: six tastes for the year\u2019s ups and downs', 'Listen to the Panchanga Sravanam'], 1, 1],
    ['rama', 'Sri Rama Navami', 0, 8, 'noon', 'The birthday of Sri Rama, born at midday.', ['Pooja around midday', 'Offer panakam and vadapappu', 'Read or listen to the Ramayana'], 1, 0],
    ['hanch', 'Hanuman Jayanti (Chaitra Pournami)', 0, 14, 'rise', 'Hanuman\u2019s day in much of India. Telugu families often keep it again in Vaisakha.', ['Hanuman Chalisa in the morning', 'Offer a betel leaf garland or fruit'], 0, 0],
    ['akshaya', 'Akshaya Tritiya', 1, 2, 'morn', '\u201cThe third that never lessens.\u201d What is begun or given today is said to keep growing.', ['Lakshmi pooja in the morning', 'Give food, water or money to someone in need', 'A small saving counts too. No need to buy gold'], 1, 1],
    ['nara', 'Narasimha Jayanti', 1, 13, 'dusk', 'Vishnu came as Narasimha at dusk to protect Prahlada.', ['Pooja around sunset', 'Offer panakam'], 0, 0],
    ['buddha', 'Buddha Pournami', 1, 14, 'rise', 'The full Moon of Vaisakha, kept as the Buddha\u2019s birthday.', ['Give food or water', 'Sit quietly for ten minutes'], 0, 0],
    ['hantel', 'Hanuman Jayanti (Telugu)', 1, 24, 'rise', 'The day Telugu families keep for Hanuman.', ['Hanuman Chalisa in the morning', 'Visit a Hanuman temple if you can'], 0, 0],
    ['eruvaka', 'Eruvaka Pournami', 2, 14, 'rise', 'The farmers\u2019 festival: ploughing begins and the oxen are thanked.', ['Thank the people who grow your food', 'Plant something'], 0, 0],
    ['toli', 'Toli Ekadasi', 3, 10, 'rise', 'The first big Ekadasi. Vishnu begins his four-month sleep, so weddings pause in many families.', ['Vishnu pooja', 'Eat simply', 'Share pelala pindi'], 1, 0],
    ['guru', 'Guru Pournami', 3, 14, 'rise', 'The day to thank your teachers, and the sage Vyasa.', ['Call or message a teacher who helped you', 'Pray to Sai Baba, Dattatreya or your guru', 'Read one page of a holy book'], 1, 0],
    ['nagap', 'Naga Panchami', 4, 4, 'rise', 'Prayer to the serpent gods for the family\u2019s safety.', ['Offer milk or flowers at a temple', 'Do not dig the ground, by tradition'], 0, 0],
    ['rakhi', 'Rakhi Pournami', 4, 14, 'aft', 'Sisters tie a rakhi for their brothers\u2019 safety. Many also change the sacred thread today.', ['Tie the rakhi in the afternoon', 'Call a brother or sister who is far away'], 1, 0],
    ['krish', 'Sri Krishna Janmashtami', 4, 22, 'mid', 'Krishna\u2019s birthday. He was born at midnight.', ['Draw small feet from the door to the pooja place', 'Offer butter, milk and atukulu', 'Main pooja is near midnight, or in the evening if there is work tomorrow'], 1, 0],
    ['polala', 'Polala Amavasya', 4, 29, 'rise', 'Mothers pray for their children\u2019s long life.', ['Pray to Poleramma for the children', 'Cook garelu and share them'], 0, 0],
    ['vinay', 'Vinayaka Chavithi', 5, 3, 'noon', 'Ganapati\u2019s festival, done before any other work.', ['Pooja around midday, with patri (leaves) and a clay Ganapati', 'Offer undrallu', 'Read the vratha katha', 'By tradition do not look at the Moon tonight'], 1, 1],
    ['ananta', 'Ananta Chaturdasi', 5, 13, 'rise', 'Prayer to Ananta (Vishnu), and the usual day of Ganesh nimajjanam.', ['Vishnu pooja in the morning', 'Take the Ganapati for nimajjanam'], 0, 0],
    ['mahal', 'Mahalaya Amavasya', 5, 29, 'aft', 'The day to remember all the elders of the family who have passed.', ['Offer food in their name', 'Give to someone in need', 'Tell the children one story about them'], 1, 0],
    ['nava', 'Devi Navaratri begins', 6, 0, 'rise', 'Nine nights of Durga start today. Dasara has begun.', ['Set the kalasam in the morning', 'Light a lamp every evening for nine days', 'Arrange the bommala koluvu'], 1, 1],
    ['durga', 'Durgashtami', 6, 7, 'rise', 'The eighth day of Navaratri, for Durga. Saddula Bathukamma is kept around today in Telangana.', ['Durga pooja', 'Read Lalitha or Durga stotram'], 1, 0],
    ['mahan', 'Maha Navami', 6, 8, 'noon', 'The ninth day of Navaratri. Ayudha pooja: tools, books and vehicles are thanked.', ['Clean and bless the car, laptop and tools', 'Put the children\u2019s books in the pooja'], 1, 0],
    ['dasami', 'Vijaya Dasami (Dasara)', 6, 9, 'aft', 'The victory of good over evil. One of the best days of the year to begin something.', ['Start something new: study, a course, a plan', 'Best in the afternoon (Vijaya muhurtham)', 'Visit the jammi tree or a temple', 'Take the blessing of elders'], 1, 1],
    ['atla', 'Atla Tadde', 6, 17, 'rise', 'Women pray to Gauri for the family, with atlu (dosas) and the Moon.', ['Gauri pooja in the evening', 'Offer atlu after seeing the Moon'], 0, 0],
    ['dhan', 'Dhanteras (Dhana Trayodasi)', 6, 27, 'dusk', 'Lakshmi and Dhanvantari, the god of healing, are prayed to. Diwali begins.', ['Clean the house', 'Light a lamp at the door at dusk', 'Buy only what you planned'], 1, 1],
    ['narak', 'Naraka Chaturdasi', 6, 28, 'dawn', 'Krishna and Satyabhama ended Narakasura. Morning of light before Diwali.', ['Oil bath before sunrise', 'Light lamps in the evening'], 1, 0],
    ['diwali', 'Deepavali', 6, 29, 'dusk', 'The festival of lights. Lakshmi pooja at dusk.', ['Clean the house and light the first lamp at the door', 'Lakshmi pooja after sunset', 'Crackers only where the city allows them'], 1, 1],
    ['nagulac', 'Nagula Chavithi', 7, 3, 'noon', 'Prayer to the serpent gods, for children and health.', ['Offer milk or chimmili at a temple', 'Fast lightly only if your plan allows'], 1, 0],
    ['ksheer', 'Ksheerabdi Dwadasi', 7, 11, 'dusk', 'Tulasi is married to Vishnu. Weddings start again.', ['Light lamps near the tulasi plant at dusk'], 0, 0],
    ['kartik', 'Karthika Pournami', 7, 14, 'dusk', 'The holiest night of Karthika, for Shiva and Vishnu.', ['Light the 365-wick lamp in the evening', 'Shiva abhishekam or a temple visit'], 1, 0],
    ['subbu', 'Subrahmanya Shashti', 8, 5, 'rise', 'Prayer to Subrahmanya, for courage and children.', ['Visit a Subrahmanya temple', 'Offer milk or fruit'], 0, 0],
    ['gita', 'Gita Jayanti', 8, 10, 'rise', 'The day Krishna spoke the Bhagavad Gita to Arjuna.', ['Read one chapter, or even one verse, together'], 0, 0],
    ['datta', 'Datta Jayanti', 8, 14, 'dusk', 'The birthday of Dattatreya: Brahma, Vishnu and Shiva together.', ['Datta pooja in the evening'], 0, 0],
    ['vasant', 'Vasanta Panchami', 10, 4, 'morn', 'Saraswati\u2019s day. Children begin their letters (aksharabhyasam) today.', ['Put books and pens before Saraswati', 'Let the girls study something they love', 'Wear or offer yellow'], 1, 1],
    ['ratha', 'Ratha Saptami', 10, 6, 'dawn', 'Surya turns his chariot north. The Sun god\u2019s birthday.', ['Bath at sunrise with jilledu leaves, or plain water', 'Offer water to the Sun', 'Offer paramannam'], 1, 0],
    ['bhishma', 'Bhishma Ekadasi', 10, 10, 'rise', 'The Vishnu Sahasranamam was first told by Bhishma. It is recited today.', ['Read or play Vishnu Sahasranamam'], 0, 0],
    ['shiva', 'Maha Sivaratri', 10, 28, 'mid', 'The great night of Shiva.', ['Shiva abhishekam in the evening', 'Om Namah Shivaya through the night, as long as you can', 'Eat lightly. Fast only as your VamFit plan allows'], 1, 0],
    ['holi', 'Holi', 11, 14, 'duskNext', 'The festival of colours, the day after the Holika fire.', ['Play with colours', 'Make up with someone after an old quarrel'], 1, 0]];
  var PART = { rise: 'at sunrise', dawn: 'before sunrise', morn: 'in the morning', noon: 'at midday', aft: 'in the afternoon', dusk: 'at dusk', mid: 'at midnight', duskNext: 'the evening before' };
  function make(JY, day) { // day([y,m,d]) -> the panchangam of that date in the chosen city
    var add = function (a, n) { var d = new Date(Date.UTC(a[0], a[1] - 1, a[2] + n)); return [d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()]; };
    var tith = function (t) { return Math.floor(((JY.moon(t) - JY.sun(t) + 720) % 360) / 12); };
    function part(P, p) { var L = P.set - P.rise; return p === 'dawn' ? [P.rise - 0.06, P.rise] : p === 'morn' ? [P.rise, P.rise + L / 2] : p === 'noon' ? [P.rise + L * 2 / 5, P.rise + L * 3 / 5] : p === 'aft' ? [P.rise + L * 3 / 5, P.rise + L * 4 / 5] : p === 'dusk' ? [P.set, P.set + (P.next - P.set) / 5] : p === 'mid' ? [(P.set + P.next) / 2 - 1 / 60, (P.set + P.next) / 2 + 1 / 60] : [P.rise, P.rise + 0.02]; }
    // how much of that part of the day the tithi covers, and the right month for that moment
    function cover(a, m, k, p) { var P = day(a), w = part(P, p), n = 0, S = 12; for (var i = 0; i < S; i++) { var t = w[0] + (w[1] - w[0]) * (i + 0.5) / S; if (tith(t) === k) n++; } if (!n) return 0;
      // month: if the new Moon falls between sunrise and that moment, the next day's month counts (and the other way for dawn)
      var k0 = P.tithi[0].k, Q = P; if (k0 > 25 && k < 5) Q = day(add(a, 1)); else if (k0 < 5 && k > 25) Q = day(add(a, -1)); if (Q.tithi[0].k > 25 && k < 5) return 0;
      return Q.masa === m && !Q.adhika ? n / S : 0; }
    function on(f, a) { var m = f[2], k = f[3], p = f[4]; if (p === 'duskNext') { a = add(a, -1); p = 'dusk'; }
      var c = cover(a, m, k, p), y = cover(add(a, -1), m, k, p), z = cover(add(a, 1), m, k, p);
      if (c) { if (p === 'rise' || p === 'dawn') return !y; if (p === 'mid') return !z; return c > y && c >= z; }
      if (y || z) return false; // it covers that part on neither day: the day it begins after sunrise
      if (cover(add(a, -1), m, k, 'rise') || cover(add(a, 1), m, k, 'rise')) return false; var P = day(a); if (p === 'rise' || p === 'dawn') { var N = day(add(a, 1)); return P.tithi.length > 2 && P.tithi[1].k === k && (k ? P : N).masa === m && !(k ? P : N).adhika; } return !!cover(a, m, k, 'rise'); }
    function enters(a, s) { // the Sun's step into a sign: this date if before sunset, else the next one
      var P = day(a), Y = day(add(a, -1)), g = function (t) { return Math.floor(JY.sun(t) / 30); }; return g(P.set) === s && g(Y.set) === (s + 11) % 12; }
    function of(a) { var P = day(a), o = [], put = function (id, n, why, steps, big, start, at) { o.push({ id: id, n: n, why: why, steps: steps, big: !!big, start: !!start, at: at || '' }); };
      if (enters(a, 9)) put('sank', 'Makara Sankranti', 'The Sun turns north into Makara: Uttarayana. The biggest harvest festival of the Telugu people, day two of three.', ['Bath before or at sunrise, then offer water to the Sun', 'Muggulu and gobbemmalu at the door', 'Cook pongali and ariselu', 'Give food or clothes', 'Remember your elders'], 1, 1, 'when the Sun enters Makara');
      if (enters(add(a, 1), 9)) put('bhogi', 'Bhogi', 'The day before Sankranti. Old things go, new ones come.', ['Bhogi fire only where the city allows it, or light a lamp', 'Clear out what you do not need', 'Bhogi pallu for little children in the evening'], 1, 0);
      if (enters(add(a, -1), 9)) put('kanuma', 'Kanuma', 'The day after Sankranti, to thank cattle, birds and everyone who works for your food.', ['Feed birds or animals', 'Eat together as a family', 'By tradition no long trip today'], 1, 0);
      if (enters(a, 8)) put('dhanur', 'Dhanurmasam begins', 'The holy month of Vishnu and Goda Devi starts. Weddings pause until Sankranti.', ['Read one Tiruppavai verse each morning'], 0, 0);
      F.forEach(function (f) { if (on(f, a)) put(f[0], f[1], f[5], f[6], f[7], f[8], PART[f[4]]); });
      if (P.sun === 8 && P.tithi[0].k === 10) put('vaik', 'Vaikunta Ekadasi (Mukkoti)', 'The northern door of Vishnu\u2019s temple opens today.', ['Visit a Vishnu or Balaji temple early, through the north door', 'Vishnu Sahasranamam', 'Eat simply. Fast only as your VamFit plan allows'], 1, 0, 'at sunrise');
      if (P.masa === 4 && !P.adhika && P.w === 5) { var ok = false; for (var i = 0; i < 7; i++) { var Z = day(add(a, i)); if (Z.tithi[0].k === 14 || (Z.tithi.length > 2 && Z.tithi[1].k === 14)) ok = true; } if (ok && P.tithi[0].k <= 14) put('vara', 'Varalakshmi Vratam', 'The Friday before the full Moon of Sravana, for Lakshmi and the family\u2019s wellbeing.', ['Kalasam and Lakshmi pooja', 'Tie the toram', 'Invite other women for tambulam'], 1, 0); }
      if (P.masa === 6 && !P.adhika && P.tithi[0].k < 9 && P.nak[0].k === 18) put('saras', 'Saraswati Pooja (Moola star)', 'In Navaratri, the day of the star Moola belongs to Saraswati.', ['Put the children\u2019s books in the pooja', 'Let the children write \u201cOm\u201d first, then study'], 1, 1, 'by the star');
      if (P.masa === 7 && !P.adhika && P.w === 1) put('ksom', 'Karthika Somavaram', 'A Monday in Karthika, dear to Shiva.', ['Light a lamp in the evening', 'Shiva temple or Om Namah Shivaya at home'], 0, 0);
      return o.sort(function (x, y) { return y.big - x.big; }); }
    function next(a, n, big) { var o = []; for (var i = 1; i < 400 && o.length < n; i++) { var b = add(a, i); of(b).forEach(function (x) { if ((!big || x.big) && o.length < n) o.push({ a: b, in: i, f: x }); }); } return o; }
    return { of: of, next: next, add: add, tith: tith }; }
  G.MANA_FEST = { make: make, list: F, ver: 'fest-1.0 (2026-12-23)' };
  if (typeof module !== 'undefined') module.exports = G.MANA_FEST;
})(typeof window !== 'undefined' ? window : globalThis);
