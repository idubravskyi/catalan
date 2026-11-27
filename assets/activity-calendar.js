(function(){
  const dayFormat=new Intl.DateTimeFormat("uk-UA",{timeZone:"Europe/Kyiv",year:"numeric",month:"2-digit",day:"2-digit"});
  const monthFormat=new Intl.DateTimeFormat("uk-UA",{timeZone:"UTC",month:"long",year:"numeric"});
  const fullFormat=new Intl.DateTimeFormat("uk-UA",{timeZone:"UTC",day:"numeric",month:"long",year:"numeric"});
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

  function recordWork(state,id,timestamp=Date.now()){
    const key=keyFor(timestamp);
    if(!key||typeof id!=="string"||!id)return;
    const items=((state.activityWork??={})[key]??=[]);
    if(!items.includes(id))items.push(id);
    record(state,timestamp);
  }

  function setCompletion(state,id,mastered,timestamp=Date.now()){
    const completion=state.activityCompletion??={};
    if(mastered && completion[id]>0)return;
    completion[id]=mastered?timestamp:-timestamp;
  }

  const shortMonth=new Intl.DateTimeFormat("uk-UA",{timeZone:"UTC",month:"short"});
  const percent=new Intl.NumberFormat("uk-UA",{style:"percent",maximumFractionDigits:2});

  function renderChart(root,detail,start,width,state,total,unit,isCompleted){
    const bucketKey=day=>width===1?day:day.slice(0,7);
    const workByBucket=new Map();
    const measuredDays=new Set();
    const creditedByBucket=new Map();
    function addWork(day,id){
      if(!day)return;
      const key=bucketKey(day);
      if(!workByBucket.has(key))workByBucket.set(key,new Set());
      workByBucket.get(key).add(id);
      measuredDays.add(day);
    }
    for(const [day,items] of Object.entries(state.activityWork||{})){
      if(Array.isArray(items))for(const id of items)addWork(day,id);
    }
    for(const [id,timestamp] of Object.entries(state.activityCompletion||{})){
      const day=keyFor(Math.abs(timestamp));
      addWork(day,id);
      if(!day||timestamp<=0)continue;
      const key=bucketKey(day);
      creditedByBucket.set(key,(creditedByBucket.get(key)||0)+1);
    }
    const dateOnlyBuckets=new Set(Object.entries(state.activityDays||{})
      .filter(([day,active])=>active===true&&!measuredDays.has(day))
      .map(([day])=>bucketKey(day)));
    const first=monthAt(start);
    const end=monthAt(start+width);
    const bins=[];
    for(let cursor=new Date(first);cursor<end;){
      const date=new Date(cursor);
      const key=date.toISOString().slice(0,width===1?10:7);
      bins.push({items:workByBucket.get(key)||new Set(),credited:creditedByBucket.get(key)||0,dateOnly:dateOnlyBuckets.has(key),date,label:width===1?String(date.getUTCDate()):shortMonth.format(date)});
      if(width===1)cursor.setUTCDate(cursor.getUTCDate()+1);
      else cursor.setUTCMonth(cursor.getUTCMonth()+1);
    }

    const unique=new Set();
    for(const {items} of bins)for(const id of items)unique.add(id);
    const credited=isCompleted?[...unique].filter(isCompleted).length:bins.reduce((sum,bin)=>sum+bin.credited,0);
    const best=Math.max(1,...bins.map(({items})=>items.size));
    const summary=total>0
      ?"Опрацьовано "+unique.size+" із "+total+" "+unit+" · "+percent.format(unique.size/total)+" від загального обсягу. Зараховано: "+credited+"."
      :"Поки немає даних про обсяг роботи.";
    detail.textContent=summary;
    const bars=create("div","","activity-bars");
    const scale=create("p",total>0?"Шкала до "+percent.format(best/total):"","activity-chart-scale");
    for(const {items,dateOnly,date,label} of bins){
      const count=items.size;
      const completed=isCompleted?[...items].filter(isCompleted).length:0;
      const share=total>0?percent.format(count/total):"";
      const dateOnlyNote="Є заняття без запису про обсяг";
      const result=dateOnly&&count===0?dateOnlyNote:"Опрацьовано: "+count+" "+unit+(share?" · "+share:"")+(dateOnly?" · "+dateOnlyNote:"");
      const breakdown=isCompleted&&count?" · Вивчено: "+completed+" · Ще в роботі: "+(count-completed):"";
      const description=(width===1?fullFormat:monthFormat).format(date)+" · "+result+breakdown;
      const item=create("button","","activity-bar-item");
      item.type="button";
      item.title=description;
      item.setAttribute("aria-label",description);
      item.addEventListener("click",()=>{detail.textContent=description+" · За весь період: "+summary});
      const track=create("span","","activity-bar-track");
      const fill=create("span","","activity-bar-fill");
      fill.style.height=(count/best*100)+"%";
      if(isCompleted&&count){
        fill.classList.add("activity-bar-fill-split");
        fill.style.setProperty("--completed-share",(completed/count*100)+"%");
      }
      track.append(fill);
      if(dateOnly)track.append(create("span","","activity-history-mark"));
      item.append(track,create("span",label,"activity-bar-label"));
      bars.append(item);
    }
    root.replaceChildren(scale,bars);
    if(isCompleted){
      const legend=create("div","","activity-work-legend");
      legend.append(create("span","Усі вправи пройдено","activity-key-complete"),
                    create("span","Ще в роботі","activity-key-pending"));
      root.append(legend);
    }
    if(bins.some(({dateOnly})=>dateOnly)){
      root.append(create("p","Заняття, для яких збереглася лише дата","activity-history-legend"));
    }
  }

  function seedVocabulary(state,phrases){
    for(const [id,word] of Object.entries(state.words||{}))recordWork(state,id,word.last??0);
    for(const phrase of phrases){
      record(state,phrase.timestamp??0);
      if(String(phrase.answer??"").trim()){
        for(const id of phrase.matchedWords||[])recordWork(state,id,phrase.timestamp??0);
      }
    }
  }

  function create(tag,text,className){
    const el=document.createElement(tag);
    if(text)el.textContent=text;
    if(className)el.className=className;
    return el;
  }

  function monthAt(index){
    const date=new Date(0);
    date.setUTCFullYear(Math.floor(index/12),((index%12)+12)%12,1);
    return date;
  }

  function mount(root,state,total,unit,isCompleted){
    const today=keyFor(Date.now());
    const [year,month]=today.split("-").map(Number);
    let anchor=year*12+month-1;
    const view=root.querySelector("[data-activity-view]");
    const previous=root.querySelector("[data-activity-prev]");
    const next=root.querySelector("[data-activity-next]");
    const period=root.querySelector("[data-activity-period]");
    const yearInput=root.querySelector("[data-activity-year]");
    const part=root.querySelector("[data-activity-part]");
    const chart=root.querySelector("[data-activity-chart]");
    const detail=root.querySelector("[data-activity-detail]");

    function updatePart(date,width){
      const options=width===1?12:width===3?4:0;
      part.hidden=!options;
      part.setAttribute("aria-label",width===1?"Місяць":"Квартал");
      if(part.options.length!==options){
        part.replaceChildren(...Array.from({length:options},(_,i)=>{
          const option=create("option",width===1?shortMonth.format(monthAt(i+12)):(i+1)+" квартал");
          option.value=String(i);
          return option;
        }));
      }
      part.value=String(Math.floor(date.getUTCMonth()/width));
    }

    function render(){
      const width=widths[view.value];
      const start=Math.floor(anchor/width)*width;
      const date=monthAt(start);
      const label=width===1?monthFormat.format(date):width===3
        ?Math.floor(date.getUTCMonth()/3)+1+" квартал "+date.getUTCFullYear()
        :String(date.getUTCFullYear());
      period.textContent=label;
      yearInput.value=date.getUTCFullYear();
      updatePart(date,width);
      renderChart(chart,detail,start,width,state,total,unit,isCompleted);
      previous.disabled=start<=12;
      next.disabled=start+width>=120000;
    }

    function jump(){
      const chosen=Number(yearInput.value);
      if(Number.isInteger(chosen)&&chosen>=1&&chosen<=9999){
        anchor=chosen*12+(Number(part.value)||0)*widths[view.value];
      }
      render();
    }
    yearInput.addEventListener("change",jump);
    part.addEventListener("change",jump);
    view.addEventListener("change",render);
    previous.addEventListener("click",()=>{anchor-=widths[view.value];render()});
    next.addEventListener("click",()=>{anchor+=widths[view.value];render()});
    render();
  }

  window.CATALAN_ACTIVITY={record,recordWork,setCompletion,seedVocabulary,mount};
})();
