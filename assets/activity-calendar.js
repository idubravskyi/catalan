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

  function setCompletion(state,id,mastered,timestamp=Date.now()){
    const completion=state.activityCompletion??={};
    if(mastered && completion[id]>0)return;
    completion[id]=mastered?timestamp:-timestamp;
  }

  const shortMonth=new Intl.DateTimeFormat("uk-UA",{timeZone:"UTC",month:"short"});
  const percent=new Intl.NumberFormat("uk-UA",{style:"percent",maximumFractionDigits:2});

  function renderChart(root,detail,start,width,state,total,unit){
    const counts=new Map();
    for(const timestamp of Object.values(state.activityCompletion||{})){
      if(timestamp<=0)continue;
      const key=keyFor(timestamp);
      if(!key)continue;
      const bucket=width===1?key:key.slice(0,7);
      counts.set(bucket,(counts.get(bucket)||0)+1);
    }
    const first=monthAt(start);
    const end=monthAt(start+width);
    const bins=[];
    for(let cursor=new Date(first);cursor<end;){
      const date=new Date(cursor);
      const key=date.toISOString().slice(0,width===1?10:7);
      bins.push({count:counts.get(key)||0,date,label:width===1?String(date.getUTCDate()):shortMonth.format(date)});
      if(width===1)cursor.setUTCDate(cursor.getUTCDate()+1);
      else cursor.setUTCMonth(cursor.getUTCMonth()+1);
    }

    const sum=bins.reduce((result,{count})=>result+count,0);
    const best=Math.max(1,...bins.map(({count})=>count));
    const summary=total>0
      ?percent.format(sum/total)+" від загального обсягу · "+sum+" із "+total+" "+unit
      :"Поки немає даних про виконані вправи.";
    detail.textContent=summary;
    const bars=create("div","","activity-bars");
    const scale=create("p",total>0?"Шкала до "+percent.format(best/total):"","activity-chart-scale");
    for(const {count,date,label} of bins){
      const share=total>0?percent.format(count/total):percent.format(0);
      const description=(width===1?fullFormat:monthFormat).format(date)+" · "+share+" · "+count+" "+unit;
      const item=create("button","","activity-bar-item");
      item.type="button";
      item.title=description;
      item.setAttribute("aria-label",description);
      item.addEventListener("click",()=>{detail.textContent=description+" · За весь період: "+summary});
      const track=create("span","","activity-bar-track");
      const fill=create("span","","activity-bar-fill");
      fill.style.height=(count/best*100)+"%";
      track.append(fill);
      item.append(track,create("span",label,"activity-bar-label"));
      bars.append(item);
    }
    root.replaceChildren(scale,bars);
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

  function mount(root,state,total,unit){
    const today=keyFor(Date.now());
    const [year,month]=today.split("-").map(Number);
    let anchor=year*12+month-1;
    const view=root.querySelector("[data-activity-view]");
    const previous=root.querySelector("[data-activity-prev]");
    const next=root.querySelector("[data-activity-next]");
    const period=root.querySelector("[data-activity-period]");
    const months=root.querySelector("[data-activity-months]");
    const days=state.activityDays||{};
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
      renderChart(chart,detail,start,width,state,total,unit);
      previous.disabled=start<=12;
      next.disabled=start+width>=120000;
      months.replaceChildren(...Array.from({length:width},(_,i)=>renderMonth(monthAt(start+i),days,today)));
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

  window.CATALAN_ACTIVITY={record,setCompletion,seedVocabulary,mount};
})();
