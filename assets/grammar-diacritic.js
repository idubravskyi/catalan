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
    {id:"diacritic-extra-0-0",type:"choice",stage:2,q:"La sopa ha quedat molt ___.",a:pairs[0].forms[0],help:hint(pairs[0],0),opts:[...pairs[0].forms].reverse()},
    {id:"diacritic-extra-1-1",type:"choice",stage:2,q:"El tren surt a les ___.",a:pairs[1].forms[1],help:hint(pairs[1],1),opts:pairs[1].forms},
    {id:"diacritic-extra-2-0",type:"choice",stage:2,q:"Aquesta cadira ___ còmoda.",a:pairs[2].forms[0],help:hint(pairs[2],0),opts:[...pairs[2].forms].reverse()},
    {id:"diacritic-extra-3-1",type:"choice",stage:2,q:"___ germana estudia música.",a:pairs[3].forms[1],help:hint(pairs[3],1),opts:pairs[3].forms},
    {id:"diacritic-extra-4-0",type:"choice",stage:2,q:"Posa-hi una mica ___ de sal.",a:pairs[4].forms[0],help:hint(pairs[4],0),opts:[...pairs[4].forms].reverse()},
    {id:"diacritic-extra-5-1",type:"choice",stage:2,q:"___ germà fa els deures.",a:pairs[5].forms[1],help:hint(pairs[5],1),opts:pairs[5].forms},
    {id:"diacritic-extra-6-0",type:"choice",stage:2,q:"Hi ha un ___ a la màniga.",a:pairs[6].forms[0],help:hint(pairs[6],0),opts:[...pairs[6].forms].reverse()},
    {id:"diacritic-extra-7-1",type:"choice",stage:2,q:"Crec ___ avui farà fred.",a:pairs[7].forms[1],help:hint(pairs[7],1),opts:pairs[7].forms},
    {id:"diacritic-extra-8-0",type:"choice",stage:2,q:"___ llegir en català.",a:pairs[8].forms[0],help:hint(pairs[8],0),opts:[...pairs[8].forms].reverse()},
    {id:"diacritic-extra-9-1",type:"choice",stage:2,q:"___ acabes aviat, podem sortir.",a:pairs[9].forms[1],help:hint(pairs[9],1),opts:pairs[9].forms},
    {id:"diacritic-extra-10-0",type:"choice",stage:2,q:"El ___ del jardí és argilós.",a:pairs[10].forms[0],help:hint(pairs[10],0),opts:[...pairs[10].forms].reverse()},
    {id:"diacritic-extra-11-1",type:"choice",stage:2,q:"Tinc ___ després del viatge.",a:pairs[11].forms[1],help:hint(pairs[11],1),opts:pairs[11].forms},
    {id:"diacritic-extra-12-0",type:"choice",stage:2,q:"La meva cosina ___ un gos petit.",a:pairs[12].forms[0],help:hint(pairs[12],0),opts:[...pairs[12].forms].reverse()},
    {id:"diacritic-extra-13-1",type:"choice",stage:2,q:"___ enviaré una foto demà.",a:pairs[13].forms[1],help:hint(pairs[13],1),opts:pairs[13].forms},
    {id:"diacritic-extra-14-0",type:"choice",stage:2,q:"He escrit aquesta carta per a ___.",a:pairs[14].forms[0],help:hint(pairs[14],0),opts:[...pairs[14].forms].reverse()},
    ...pairs.map((pair,i)=>({
      id:"diacritic-fill-"+i,type:"fill",stage:3,
      q:pair.fill[0],a:pair.forms[pair.fill[1]],help:hint(pair,pair.fill[1])
    })),
    {id:"diacritic-extra-0-1",type:"fill",stage:3,q:"El pastor porta un ___ als braços.",a:pairs[0].forms[1],help:hint(pairs[0],1)},
    {id:"diacritic-extra-1-0",type:"fill",stage:3,q:"En la mitologia grega, Zeus és un ___.",a:pairs[1].forms[0],help:hint(pairs[1],0)},
    {id:"diacritic-extra-2-1",type:"fill",stage:3,q:"La Nina ___ posa l’abric.",a:pairs[2].forms[1],help:hint(pairs[2],1)},
    {id:"diacritic-extra-3-0",type:"fill",stage:3,q:"Dona’m la ___ quan travessem el carrer.",a:pairs[3].forms[0],help:hint(pairs[3],0)},
    {id:"diacritic-extra-4-1",type:"fill",stage:3,q:"El ___ que ve comencen les classes.",a:pairs[4].forms[1],help:hint(pairs[4],1)},
    {id:"diacritic-extra-5-0",type:"fill",stage:3,q:"Hi ha països de tot el ___ al mapa.",a:pairs[5].forms[0],help:hint(pairs[5],0)},
    {id:"diacritic-extra-6-1",type:"fill",stage:3,q:"Passegem ___ barri després de dinar.",a:pairs[6].forms[1],help:hint(pairs[6],1)},
    {id:"diacritic-extra-7-0",type:"fill",stage:3,q:"___ portes a la motxilla?",a:pairs[7].forms[0],help:hint(pairs[7],0)},
    {id:"diacritic-extra-8-1",type:"fill",stage:3,q:"No ___ sap quan arribarà el tren.",a:pairs[8].forms[1],help:hint(pairs[8],1)},
    {id:"diacritic-extra-9-0",type:"fill",stage:3,q:"___, ja he acabat els deures.",a:pairs[9].forms[0],help:hint(pairs[9],0)},
    {id:"diacritic-extra-10-1",type:"fill",stage:3,q:"El ___ escalfa la terrassa.",a:pairs[10].forms[1],help:hint(pairs[10],1)},
    {id:"diacritic-extra-11-0",type:"fill",stage:3,q:"Les finestres ___ obertes.",a:pairs[11].forms[0],help:hint(pairs[11],0)},
    {id:"diacritic-extra-12-1",type:"fill",stage:3,q:"Demano un ___ de menta.",a:pairs[12].forms[1],help:hint(pairs[12],1)},
    {id:"diacritic-extra-13-0",type:"fill",stage:3,q:"Aquesta porta és d’___ exclusiu del personal.",a:pairs[13].forms[0],help:hint(pairs[13],0)},
    {id:"diacritic-extra-14-1",type:"fill",stage:3,q:"Puc acompanyar-___ fins a la porta.",a:pairs[14].forms[1],help:hint(pairs[14],1)},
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
    examples:[["Ella té fred. / Beu te calent.","Їй холодно. / Вона п’є гарячий чай."],["Sí, vinc. / Si puc, vinc.","Так, я прийду. / Якщо зможу, прийду."],["Vull més pa. / El mes de maig.","Я хочу більше хліба. / Місяць травень."]],
    tasks
  };
})();
