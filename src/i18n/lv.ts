import type { Text } from './en';

/** Latvian uses the singular for 1, 21, 31 and so on, but not for 11. */
const isSingular = (count: number) => count % 10 === 1 && count % 100 !== 11;

export const lv: Text = {
  title: 'Dāvanu rats',
  merryChristmas: 'Priecīgus Ziemassvētkus',
  defaultNames: ['Mamma', 'Gerda', 'Brālis', '4. spēlētājs'],
  newPlayer: (number) => `${number}. spēlētājs`,
  someone: 'Kāds',

  sound: 'Skaņa',
  language: 'Valoda',
  fullscreen: 'Pilnekrāns',
  leaveFullscreen: 'Iziet no pilnekrāna',
  editGifts: 'Dāvanas',
  notSaved: 'Nav saglabāts. Pārlūka krātuve ir pilna vai izslēgta.',

  spin: 'Griezt',
  theEnd: 'Beigas',
  edit: (name) => `Labot: ${name}`,
  left: (count) => `Vēl ${count}`,
  allOpened: 'Viss atvērts',
  chance: (percent) => `${percent}% iespēja`,
  giftCount: (count) => `${count} ${isSingular(count) ? 'dāvana' : 'dāvanas'}`,

  tapTheGift: 'Pieskaries dāvanai',
  openTheGift: 'Atvērt dāvanu',
  openSize: {
    small: 'Atver mazu dāvanu',
    medium: 'Atver vidēju dāvanu',
    big: 'Atver LIELO dāvanu!',
  },
  openAny: 'Izvēlies dāvanu un atver to',
  leftAfterThis: (count) =>
    count === 0
      ? 'Šī ir pēdējā!'
      : `Pēc šīs vēl ${count} ${isSingular(count) ? 'dāvana' : 'dāvanas'}`,
  whichGift: 'Kura dāvana tā ir?',
  sizeChoice: { small: 'maza', medium: 'vidēja', big: 'lielā' },
  anySize: 'jebkura',
  openedNext: 'Atvērta, tālāk!',
  dontCount: 'Neskaitīt šo griezienu',
  washingMachine: 'Samsung veļas mašīna!',

  panelTitle: 'Dāvanas un spēlētāji',
  done: 'Gatavs',
  savedHint:
    'Izmaiņas attiecas uz šo spēli. Saglabā, lai atiestatot atgrieztos tieši šeit redzamie skaitļi.',
  addPerson: 'Pievienot spēlētāju',
  removePerson: 'Noņemt šo spēlētāju',
  removeQuestion: (name) => `Noņemt spēlētāju ${name} un visas viņa dāvanas?`,
  name: 'Vārds',
  color: 'Krāsa',
  giftsLeft: 'Atlikušās dāvanas',
  fewer: (label) => `Mazāk: ${label}`,
  more: (label) => `Vairāk: ${label}`,
  sizes: 'Izmēri',
  optional: 'pēc izvēles',
  sizeLabel: { small: 'Mazas', medium: 'Vidējas', big: 'LIELĀ dāvana' },
  withoutSize: (count) => `Bez izmēra: ${count}.`,
  lastIsBig: 'Pēdējā dāvana bez izmēra kļūst par lielo.',

  surprises: 'Pārsteigums uz ekrāna',
  surprisesReady: (count) => `sagatavoti: ${count}`,
  hiddenSurprise: 'Slēpts pārsteigums',
  peek: 'Palūrēt',
  hide: 'Paslēpt',
  remove: 'Noņemt',
  revealHint: 'Rats parāda aizvērtu dāvanu. Pieskaries tai, un tā atveras uz ekrāna.',
  countStays: (count) =>
    `Pārsteigumu pieliek dāvanai, kas jau ir saskaitīta. Dāvanu skaits nemainās: ${count}.`,
  noGiftForSurprise: 'Nav dāvanas, kurai pielikt pārsteigumu. Vispirms pievieno to ar +.',
  removeSurprise: 'Noņemt pārsteigumu',
  surpriseSize: 'Kurai dāvanai pielikt pārsteigumu?',
  sized: { small: 'maza dāvana', medium: 'vidēja dāvana', big: 'lielā dāvana' },
  gift: 'dāvana',
  addWashingMachine: 'Tā ir Samsung veļas mašīna',
  ownSurprise: 'Vai cits pārsteigums',
  whatIsInside: 'Kas ir iekšā?',
  addSurprise: 'Pielikt dāvanai',
  addPhoto: 'Pievienot foto',
  photoAdded: 'Foto pievienots',
  changePhoto: 'Mainīt foto',
  photoFailed: 'Šo foto neizdevās atvērt. Pamēģini JPG vai PNG.',

  removeSpin: 'Noņemt kļūdainu griezienu',
  undoLast: 'Atsaukt pēdējo',
  undoQuestion: (name) => `${name} dāvanu neatvēra? Grieziens tiks noņemts.`,
  balanceTitle: 'Ko ratam izlīdzināt?',
  sameCount: 'Visi atver vienādu skaitu dāvanu',
  finishTogether: 'Visi pabeidz aptuveni vienā laikā',

  newGame: 'Jauna spēle',
  newGameQuestion: 'Beigt šo spēli un sagatavot jaunu?',
  newGameHint:
    'Ievadi vārdus un dāvanas un sāc. Atiestatot vienmēr atgriezīsies tas, ko ievadi šeit.',
  startGame: 'Sākt',
  save: 'Saglabāt',
  savedStart: 'Saglabāts. Atiestatot atgriezīsies:',
  reset: 'Atiestatīt',
  resetQuestion: 'Atgriezties pie saglabātajiem vārdiem un dāvanām?',
  version: 'Versija',
  yes: 'Jā',
  no: 'Nē',
};
