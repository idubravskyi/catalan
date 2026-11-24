(function(){
  const pairs=[
  {
    "forms": [
      "bé",
      "be"
    ],
    "meanings": [
      "добре",
      "ягня"
    ],
    "sentence": "Avui em trobo bé.",
    "translation": "Сьогодні я почуваюся добре.",
    "choices": [
      "Has fet la feina molt ___!",
      "El ___ blanc segueix l’ovella."
    ],
    "fill": [
      "El nen ajuda a cuidar un ___ acabat de néixer.",
      1
    ],
    "correction": [
      "La Laia canta molt ___.",
      0
    ]
  },
  {
    "forms": [
      "déu",
      "deu"
    ],
    "meanings": [
      "бог",
      "десять / повинен"
    ],
    "sentence": "El déu apareix en el conte.",
    "translation": "Бог з’являється в оповіданні.",
    "choices": [
      "Posidó era el ___ del mar.",
      "A la capsa hi ha ___ llapis."
    ],
    "fill": [
      "En aquell temple adoraven un ___ antic.",
      0
    ],
    "correction": [
      "Fa ___ dies que l’espero.",
      1
    ]
  },
  {
    "forms": [
      "és",
      "es"
    ],
    "meanings": [
      "є",
      "зворотний займенник"
    ],
    "sentence": "La cuina és neta.",
    "translation": "Кухня чиста.",
    "choices": [
      "La meva escola ___ a prop.",
      "La Marta ___ renta els cabells."
    ],
    "fill": [
      "Aquesta motxilla ___ massa pesada.",
      0
    ],
    "correction": [
      "El meu avi ___ metge.",
      0
    ]
  },
  {
    "forms": [
      "mà",
      "ma"
    ],
    "meanings": [
      "рука",
      "моя (перед іменником)"
    ],
    "sentence": "Aixeca la mà.",
    "translation": "Підніми руку.",
    "choices": [
      "Escriu el teu nom amb la ___ dreta.",
      "___ mare treballa a l’hospital."
    ],
    "fill": [
      "He deixat el got a la ___ esquerra del plat.",
      0
    ],
    "correction": [
      "Em fa mal la ___ esquerra.",
      0
    ]
  },
  {
    "forms": [
      "més",
      "mes"
    ],
    "meanings": [
      "більше",
      "місяць"
    ],
    "sentence": "Vull més aigua.",
    "translation": "Я хочу більше води.",
    "choices": [
      "Necessitem ___ temps per acabar.",
      "El gener és el primer ___ de l’any."
    ],
    "fill": [
      "Aquest ___ tenim vacances.",
      1
    ],
    "correction": [
      "Cada ___ llegeixo un llibre nou.",
      1
    ]
  },
  {
    "forms": [
      "món",
      "mon"
    ],
    "meanings": [
      "світ",
      "мій (перед іменником)"
    ],
    "sentence": "El món és gran.",
    "translation": "Світ великий.",
    "choices": [
      "Hi ha moltes llengües al ___.",
      "___ pare ha fet el dinar."
    ],
    "fill": [
      "Volem visitar molts països del ___.",
      0
    ],
    "correction": [
      "Aquest mapa mostra tot el ___.",
      0
    ]
  },
  {
    "forms": [
      "pèl",
      "pel"
    ],
    "meanings": [
      "волосина",
      "по / через (per + el)"
    ],
    "sentence": "Té un pèl a la jaqueta.",
    "translation": "У нього (неї) є волосина на куртці.",
    "choices": [
      "He trobat un ___ de gat al sofà.",
      "Hem passejat ___ parc."
    ],
    "fill": [
      "La pilota ha entrat ___ forat de la tanca.",
      1
    ],
    "correction": [
      "El gos ha sortit ___ jardí.",
      1
    ]
  },
  {
    "forms": [
      "què",
      "que"
    ],
    "meanings": [
      "що (питальне)",
      "що (сполучник)"
    ],
    "sentence": "Què vols menjar?",
    "translation": "Що ти хочеш їсти?",
    "choices": [
      "___ has comprat al mercat?",
      "La Júlia diu ___ vindrà demà."
    ],
    "fill": [
      "Em pots dir ___ significa aquesta paraula?",
      0
    ],
    "correction": [
      "No entenc ___ vols dir.",
      0
    ]
  },
  {
    "forms": [
      "sé",
      "se"
    ],
    "meanings": [
      "знаю",
      "зворотний займенник"
    ],
    "sentence": "Sé la resposta.",
    "translation": "Я знаю відповідь.",
    "choices": [
      "No ___ on són les claus.",
      "En Pau no ___ sent gaire bé."
    ],
    "fill": [
      "No ___ si el museu obre els dilluns.",
      0
    ],
    "correction": [
      "Ja ___ com es fa.",
      0
    ]
  },
  {
    "forms": [
      "sí",
      "si"
    ],
    "meanings": [
      "так",
      "якщо"
    ],
    "sentence": "Sí, vindré demà.",
    "translation": "Так, я прийду завтра.",
    "choices": [
      "___, vull jugar amb vosaltres.",
      "___ plou, ens quedarem a casa."
    ],
    "fill": [
      "Porta un paraigua ___ el cel es torna fosc.",
      1
    ],
    "correction": [
      "___ tens gana, hi ha fruita.",
      1
    ]
  },
  {
    "forms": [
      "sòl",
      "sol"
    ],
    "meanings": [
      "ґрунт",
      "сонце / сам"
    ],
    "sentence": "El sòl és humit.",
    "translation": "Ґрунт вологий.",
    "choices": [
      "Aquest ___ és bo per plantar-hi patates.",
      "Avui fa molt de ___."
    ],
    "fill": [
      "El ___ del bosc està cobert de fulles.",
      0
    ],
    "correction": [
      "El ___ de l’hort necessita aigua.",
      0
    ]
  },
  {
    "forms": [
      "són",
      "son"
    ],
    "meanings": [
      "є (множина)",
      "сон"
    ],
    "sentence": "Els nens són a casa.",
    "translation": "Діти вдома.",
    "choices": [
      "Les claus ___ damunt la taula.",
      "Badallo perquè tinc molta ___."
    ],
    "fill": [
      "Els meus amics ___ al pati.",
      0
    ],
    "correction": [
      "Els plats ___ a la cuina.",
      0
    ]
  },
  {
    "forms": [
      "té",
      "te"
    ],
    "meanings": [
      "має",
      "чай / займенник"
    ],
    "sentence": "Ella té un llibre.",
    "translation": "У неї є книжка.",
    "choices": [
      "El meu germà ___ una bicicleta.",
      "Al matí bec ___ amb llimona."
    ],
    "fill": [
      "Vols una tassa de ___ calent?",
      1
    ],
    "correction": [
      "La Marta ___ molta paciència.",
      0
    ]
  },
  {
    "forms": [
      "ús",
      "us"
    ],
    "meanings": [
      "використання",
      "вас / вам"
    ],
    "sentence": "L'ús del forn és fàcil.",
    "translation": "Користуватися духовкою легко.",
    "choices": [
      "L’___ del mòbil està prohibit a classe.",
      "Demà ___ portaré els llibres."
    ],
    "fill": [
      "___ he deixat els quaderns a l’entrada.",
      1
    ],
    "correction": [
      "L’___ del diccionari és permès.",
      0
    ]
  },
  {
    "forms": [
      "vós",
      "vos"
    ],
    "meanings": [
      "ви (шанобливо)",
      "вас (ненаголошений займенник)"
    ],
    "sentence": "Vós sou la professora.",
    "translation": "Ви — вчителька.",
    "choices": [
      "___ sou la persona que ens pot ajudar.",
      "Vaig dir-___ la veritat."
    ],
    "fill": [
      "Quan necessito consell, sempre penso en ___.",
      0
    ],
    "correction": [
      "___, senyor, podeu passar.",
      0
    ]
  }
];
  function insert(text,word){
    return text.replace("___",text.startsWith("___")?word[0].toLocaleUpperCase("ca")+word.slice(1):word);
  }
  function hint(pair,side){
    return "Тут потрібне значення «"+pair.meanings[side]+"». Порівняй "+pair.forms.join(" / ")+".";
  }

  const tasks=[
    ...pairs.map((pair,i)=>({
      id:"diacritic-build-"+i,type:"build",stage:1,
      q:"Склади речення: «"+pair.translation+"»",
      words:pair.sentence.split(" "),a:pair.sentence,help:hint(pair,0)
    })),
    ...pairs.flatMap((pair,i)=>pair.choices.map((sentence,side)=>({
      id:"diacritic-choice-"+i+"-"+side,type:"choice",stage:2,
      q:sentence,opts:(i+side)%2?[...pair.forms].reverse():[...pair.forms],
      a:pair.forms[side],help:hint(pair,side)
    }))),
    ...pairs.map((pair,i)=>({
      id:"diacritic-fill-"+i,type:"fill",stage:3,
      q:pair.fill[0],a:pair.forms[pair.fill[1]],help:hint(pair,pair.fill[1])
    })),
    ...pairs.map((pair,i)=>{
      const [sentence,side]=pair.correction;
      return {
        id:"diacritic-write-"+i,type:"write",stage:4,
        q:"Перепиши речення, виправивши наголос: «"+insert(sentence,pair.forms[1-side])+"»",
        a:insert(sentence,pair.forms[side]),help:hint(pair,side)
      };
    })
  ];

  window.CATALAN_DIACRITIC_TOPIC={
    id:"accent-diacritic",title:"L’accent diacrític",short:"Діакритичний наголос · 15 пар",
    subtitle:"Склади речення, обери форму, заповни пропуск і виправ наголос.",
    rules:[
      "Діакритичний наголос допомагає розрізняти значення слів. Наприклад, sí означає «так», а si — «якщо».",
      "У пропуску може знадобитися форма з наголосом або без нього. Визнач значення за контекстом.",
      pairs.map(pair=>pair.forms.join(" / ")).join(" · ")
    ],
    examples:[
      ["La sopa ha quedat molt bé. / El pastor porta un be als braços.","Суп вийшов дуже добре. / Пастух несе на руках ягня."],
      ["En la mitologia grega, Zeus és un déu. / El tren surt a les deu.","У грецькій міфології Зевс — бог. / Потяг вирушає о десятій."],
      ["Aquesta cadira és còmoda. / La Nina es posa l’abric.","Цей стілець зручний. / Ніна надягає пальто."],
      ["Dona’m la mà quan travessem el carrer. / Ma germana estudia música.","Дай мені руку, коли переходитимемо вулицю. / Моя сестра вивчає музику."],
      ["Posa-hi una mica més de sal. / El mes que ve comencen les classes.","Додай туди ще трохи солі. / Наступного місяця починаються заняття."],
      ["Hi ha països de tot el món al mapa. / Mon germà fa els deures.","На карті є країни з усього світу. / Мій брат робить домашні завдання."],
      ["Hi ha un pèl a la màniga. / Passegem pel barri després de dinar.","На рукаві є волосина. / Після обіду ми гуляємо районом."],
      ["Què portes a la motxilla? / Crec que avui farà fred.","Що ти несеш у рюкзаку? / Думаю, що сьогодні буде холодно."],
      ["Sé llegir en català. / No se sap quan arribarà el tren.","Я вмію читати каталонською. / Невідомо, коли прибуде потяг."],
      ["Sí, ja he acabat els deures. / Si acabes aviat, podem sortir.","Так, я вже закінчила домашні завдання. / Якщо закінчиш рано, ми можемо вийти."],
      ["El sòl del jardí és argilós. / El sol escalfa la terrassa.","Ґрунт у саду глинистий. / Сонце нагріває терасу."],
      ["Les finestres són obertes. / Tinc son després del viatge.","Вікна відчинені. / Після подорожі мені хочеться спати."],
      ["La meva cosina té un gos petit. / Demano un te de menta.","У моєї двоюрідної сестри є маленький пес. / Я замовляю м’ятний чай."],
      ["Aquesta porta és d’ús exclusiu del personal. / Us enviaré una foto demà.","Ці двері призначені лише для персоналу. / Завтра я надішлю вам фото."],
      ["He escrit aquesta carta per a vós. / Puc acompanyar-vos fins a la porta.","Я написала цього листа для Вас. / Можу провести вас до дверей."],
      ["Ella té fred. / Beu te calent.","Їй холодно. / Вона п’є гарячий чай."],
      ["Sí, vinc. / Si puc, vinc.","Так, я прийду. / Якщо зможу, прийду."],
      ["Vull més pa. / El mes de maig.","Я хочу більше хліба. / Місяць травень."]
    ],
    tasks
  };
})();
