(function(){
  const dayFormat=new Intl.DateTimeFormat("uk-UA",{timeZone:"Europe/Kyiv",year:"numeric",month:"2-digit",day:"2-digit"});
  const monthFormat=new Intl.DateTimeFormat("uk-UA",{timeZone:"UTC",month:"long",year:"numeric"});
  const fullFormat=new Intl.DateTimeFormat("uk-UA",{timeZone:"UTC",day:"numeric",month:"long",year:"numeric"});
  const weekdays=["Пн","Вт","Ср","Чт","Пт","Сб","Нд"];
  const widths={month:1,quarter:3,year:12};

  function keyFor(timestamp){
    if(!Number.isFinite(timestamp)||timestamp<=0||!Number.isFinite(new Date(timestamp).getTime()))return "";
    const parts=Object.fromEntries(dayFormat.formatToParts(timestamp).map(({type,value})=>[type,value]));
    return parts.year.padStart(4,"0")+"-"+parts.month+"-"+parts.day;
  }

  function record(state,timestamp=Date.now()){
    const key=keyFor(timestamp);
    if(key)(state.activityDays??={})[key]=true;
  }

  function seedVocabulary(state,phrases){
    for(const word of Object.values(state.words||{}))record(state,word.last??0);
    for(const phrase of phrases)record(state,phrase.timestamp??0);
  }

  function create(tag,text,className){
    const el=document.createElement(tag);
    if(text)el.textContent=text;
    if(className)el.className=className;
    return el;
  }

  function renderMonth(date,days,today){
    const month=create("section","","activity-month");
    month.append(create("h3",monthFormat.format(date)));
    const grid=create("div","","activity-days");
    for(const day of weekdays)grid.append(create("span",day,"activity-weekday"));
    const offset=(date.getUTCDay()+6)%7;
    for(let i=0;i<offset;i++){
      const spacer=create("span");
      spacer.setAttribute("aria-hidden","true");
      grid.append(spacer);
    }
    const count=new Date(date.getTime());
    count.setUTCMonth(count.getUTCMonth()+1,0);
    for(let day=1;day<=count.getUTCDate();day++){
      const value=new Date(date.getTime());
      value.setUTCDate(day);
      const key=value.toISOString().slice(0,10);
      const active=days[key]===true;
      const cell=create("time",String(day),active?"activity-day is-active":"activity-day");
      cell.dateTime=key;
      cell.setAttribute("aria-label",fullFormat.format(value)+(active?" · було заняття":""));
      cell.title=fullFormat.format(value)+(active?" · було заняття":"");
      if(key===today)cell.setAttribute("aria-current","date");
      grid.append(cell);
    }
    month.append(grid);
    return month;
  }

  function monthAt(index){
    const date=new Date(0);
    date.setUTCFullYear(Math.floor(index/12),((index%12)+12)%12,1);
    return date;
  }

  function mount(root,state){
    const today=keyFor(Date.now());
    const [year,month]=today.split("-").map(Number);
    let anchor=year*12+month-1;
    const view=root.querySelector("[data-activity-view]");
    const previous=root.querySelector("[data-activity-prev]");
    const next=root.querySelector("[data-activity-next]");
    const period=root.querySelector("[data-activity-period]");
    const months=root.querySelector("[data-activity-months]");
    const days=state.activityDays||{};

    function render(){
      const width=widths[view.value];
      const start=Math.floor(anchor/width)*width;
      const date=monthAt(start);
      const label=width===1?monthFormat.format(date):width===3
        ?Math.floor(date.getUTCMonth()/3)+1+" квартал "+date.getUTCFullYear()
        :String(date.getUTCFullYear());
      period.textContent=label;
      previous.disabled=start<=12;
      next.disabled=start+width>=120000;
      months.replaceChildren(...Array.from({length:width},(_,i)=>renderMonth(monthAt(start+i),days,today)));
    }

    view.addEventListener("change",render);
    previous.addEventListener("click",()=>{anchor-=widths[view.value];render()});
    next.addEventListener("click",()=>{anchor+=widths[view.value];render()});
    render();
  }

  window.CATALAN_ACTIVITY={record,seedVocabulary,mount};
})();
