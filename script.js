const G=[["A",4,"93 and above"],["A-",3.7,"90–92"],["B+",3.3,"87–89"],["B",3,"83–86"],["B-",2.7,"80–82"],["C+",2.3,"77–79"],["C",2,"73–76"],["C-",1.7,"70–72"],["D+",1.3,"67–69"],["D",1,"60–66"],["F",0,"Below 60"]];
const $=id=>document.getElementById(id), E=1e-9;
const f2=n=>n.toFixed(2), up=n=>(Math.ceil(n*100-1e-7)/100).toFixed(2);
const cls=c=>c>=3-E?"First Class":c>=2.5-E?"Second Class":c>=2-E?"Third Class":"Below Third Class";
let uid=0;

function addRetake(){
  const i=++uid, d=document.createElement("div"); d.className="row";
  const opts=(list,sel)=>list.map(g=>`<option value="${g[1]}"${g[0]===sel?" selected":""}>${g[0]} (${g[1].toFixed(1)})</option>`).join("");
  d.innerHTML=`<label for="n${i}">Course<input id="n${i}" placeholder="Course code (optional)"></label>
  <label for="c${i}">Credits<input id="c${i}" class="rc" type="number" min="0" step="1" value="3"></label>
  <label for="o${i}">Old grade<select id="o${i}" class="ro">${opts(G.slice(3),"C")}</select></label>
  <label for="w${i}">Expected<select id="w${i}" class="rn">${opts(G,"A")}</select></label>
  <button type="button" aria-label="Remove retake">Remove</button>`;
  d.querySelector("button").onclick=()=>{d.remove();calc()};
  $("retakes").appendChild(d); calc();
}

function show(num,tag,tone,msg,mix){
  $("need").textContent=num; $("tag").textContent=tag; $("tag").hidden=!tag;
  $("result").style.setProperty("--tone",`var(--${tone})`);
  $("msg").textContent=msg; $("mix").textContent=mix||""; $("mix").hidden=!mix;
}

function calc(){
  const raw=["cur","done","target","rem","per"].map(i=>$(i).value.trim());
  const [cur,done,target,rem,per]=raw.map(Number);
  let gain=0, retCr=0;
  document.querySelectorAll("#retakes .row").forEach(r=>{
    const c=Math.max(0,Number(r.querySelector(".rc").value)||0);
    const o=+r.querySelector(".ro").value, n=+r.querySelector(".rn").value;
    gain+=c*Math.max(0,n-o); retCr+=c;
  });
  let err="";
  if(raw.slice(0,4).some(v=>v===""))err="Fill in your CGPA, target and both credit fields.";
  else if(cur<0||cur>4||target<0||target>4)err="CGPA must be between 0.00 and 4.00.";
  else if(done<0||rem<0)err="Credits cannot be negative.";
  else if(done+rem===0)err="Enter your credits to calculate.";
  else if(retCr>done)err="Retake credits cannot be more than your counted credits.";
  else if(cur*done+gain>4*done+0.01*done+E)err="These retake grades don't fit your current CGPA. Check the old grades and credits.";
  $("fill").style.width="0"; $("stats").innerHTML=""; paint(null);
  if(err){show("–","","bad",err);return}

  const total=done+rem, base=Math.min(cur*done+gain,4*done);
  const need=rem?(target*total-base)/rem:null;
  const max=(base+4*rem)/total;
  const stats=[["Highest CGPA you can reach",f2(Math.floor(max*100+1e-7)/100)]];
  if(retCr)stats.push(["CGPA after retakes only",done?f2(base/done):"–"]);
  stats.push(["Class at your target",cls(target)]);
  if(rem&&per>0)stats.push(["Semesters left",String(Math.ceil(rem/per))]);

  $("rtitle").textContent=rem?`GPA you need in your next ${rem} credits`:"CGPA with your retakes";
  if(!rem){
    const c=base/done, ok=c>=target-E;
    show(f2(Math.floor(c*100+1e-7)/100),ok?"Target reached":"Short of target",ok?"ok":"bad",
      ok?`This meets your target of ${f2(target)}.`:`With no new credits, you need more retakes to reach ${f2(target)}.`);
    $("fill").style.width=c/4*100+"%";
  } else if(need>4+E){
    let m=`Even an A in all ${rem} credits gives ${f2(Math.floor(max*100+1e-7)/100)}, below ${f2(target)}. Try adding retakes below.`;
    let mix="";
    if(target<4){const x=Math.ceil((target*done-base)/(4-target)-1e-7);mix=`Without more retakes, you would need ${x} new credits of straight A (${x-rem} more than you entered), if your program allows it.`}
    show(up(need),"Not reachable","bad",m,mix);
    $("fill").style.width="100%";
  } else if(need<=E){
    show("0.00","Already secured","ok",`Your CGPA stays at or above ${f2(target)} whatever you score in the remaining credits.`);
  } else {
    const [lab,tone]=need>3.7+E?["Very demanding","bad"]:need>3.3+E?["Challenging","warn"]:need>cur+E?["Achievable with improvement","accent"]:["On track","ok"];
    const diff=need-cur;
    const hiI=G.map(g=>g[1]>=need-E).lastIndexOf(true), hi=G[hiI], lo=G[hiI+1];
    show(up(need),lab,tone,diff>0.005?`That is ${f2(diff)} points above your current CGPA of ${f2(cur)}. Average at least ${hi[0]} (${hi[2].toLowerCase()} marks) to be safe.`:`Keep your average at ${up(need)} or higher to finish at ${f2(target)}.`);
    let k=Math.ceil((need-lo[1])/(hi[1]-lo[1])*rem-1e-7); k=Math.min(rem,Math.max(0,k));
    const kc=Math.min(rem,Math.ceil(k/3)*3), rest=rem-kc;
    const unit=n=>n%3===0?`${n} credits (${n/3} three-credit course${n===3?"":"s"})`:`${n} credits`;
    $("mix").textContent="";
    $("mix").textContent=rest?`One way to do it: ${hi[0]} in at least ${unit(kc)} and ${lo[0]} in the other ${unit(rest)}.`:`One way to do it: ${hi[0]} in all ${unit(rem)}.`;
    $("mix").hidden=false;
    $("fill").style.width=need/4*100+"%";
    paint(hi[0]);
  }
  $("stats").innerHTML=stats.map(s=>`<dt>${s[0]}</dt><dd>${s[1]}</dd>`).join("");
}
function paint(h){$("scale").innerHTML=G.map(g=>`<tr class="${g[0]===h?"hit":""}"><td>${g[2]}</td><td>${g[0]}</td><td>${g[1].toFixed(1)}</td></tr>`).join("")}
document.addEventListener("input",e=>{calc();save();if(e.target.closest("#clist")){calcCourses();saveCourses();$("cnote").textContent=""}});
function save(){try{localStorage.setItem("cgpa",JSON.stringify(["cur","done","target","rem","per"].map(i=>$(i).value)))}catch(e){}}
try{const s=JSON.parse(localStorage.getItem("cgpa"));if(s)["cur","done","target","rem","per"].forEach((i,n)=>$(i).value=s[n])}catch(e){}
let cuid=0, cg=null;
const GOPT=(sel)=>G.map(g=>`<option value="${g[1]}"${g[0]===sel?" selected":""}>${g[0]} (${g[1].toFixed(1)})</option>`).join("")+'<option value="x"'+(sel==="x"?" selected":"")+'>W / I (not counted)</option>';
function addCourse(name="",cr=3,g="A"){
  const i=++cuid, d=document.createElement("div"); d.className="crow";
  d.innerHTML=`<label for="cn${i}">Course<input id="cn${i}" class="cn" placeholder="Course code (optional)"></label>
  <label for="cc${i}">Credits<input id="cc${i}" class="cc" type="number" min="0" step="1" inputmode="numeric"></label>
  <label for="cg${i}">Grade<select id="cg${i}" class="cgr">${GOPT(g)}</select></label>
  <button type="button" aria-label="Remove course">Remove</button>`;
  d.querySelector(".cn").value=name; d.querySelector(".cc").value=cr;
  d.querySelector("button").onclick=()=>{d.remove();calcCourses();saveCourses()};
  $("clist").appendChild(d);
}
function calcCourses(){
  let pts=0,cr=0,n=0;
  document.querySelectorAll("#clist .crow").forEach(r=>{
    const c=Math.max(0,Number(r.querySelector(".cc").value)||0), v=r.querySelector(".cgr").value;
    if(v==="x"||!c)return; pts+=c*(+v); cr+=c; n++;
  });
  cg=cr?{v:pts/cr,cr,pts,n}:null;
  $("cgpa").textContent=cg?f2(cg.v):"–";
  $("cuse").disabled=!cg;
  $("cstats").innerHTML=cg?`<dt>Credits counted</dt><dd>${cr}</dd><dt>Grade points</dt><dd>${pts.toFixed(1)}</dd><dt>Courses counted</dt><dd>${n}</dd><dt>Class</dt><dd>${cls(cg.v)}</dd>`:"<dt>Add a course with credits to see your CGPA.</dt><dd></dd>";
}
function saveCourses(){try{localStorage.setItem("courses",JSON.stringify([...document.querySelectorAll("#clist .crow")].map(r=>[r.querySelector(".cn").value,r.querySelector(".cc").value,r.querySelector(".cgr").value])))}catch(e){}}
let saved=null;
try{saved=JSON.parse(localStorage.getItem("courses"))}catch(e){}
(Array.isArray(saved)&&saved.length?saved.map(c=>[c[0],c[1],c[2]]):[["CSE115",3,"3.7"],["MAT116",3,"3.3"],["ENG102",3,"4"],["PHY107",4,"3"]]).forEach(c=>{
  const g=G.find(x=>String(x[1])===String(c[2])); addCourse(c[0],c[1],c[2]==="x"?"x":g?g[0]:"A");
});
$("cadd").onclick=()=>{addCourse();calcCourses();saveCourses()};
$("cuse").onclick=()=>{if(!cg)return;$("cur").value=f2(cg.v);$("done").value=cg.cr;calc();save();$("cnote").textContent=`Filled in your CGPA ${f2(cg.v)} and ${cg.cr} credits above.`};
$("add").onclick=addRetake;
const root=document.documentElement, system=matchMedia("(prefers-color-scheme: dark)");
const isDark=()=>root.dataset.theme?root.dataset.theme==="dark":system.matches;
const label=()=>$("theme").textContent=isDark()?"Light mode":"Dark mode";
try{const t=localStorage.getItem("theme");if(t)root.dataset.theme=t}catch(e){}
$("theme").onclick=()=>{root.dataset.theme=isDark()?"light":"dark";try{localStorage.setItem("theme",root.dataset.theme)}catch(e){}};
new MutationObserver(label).observe(root,{attributes:true,attributeFilter:["data-theme"]});
system.addEventListener("change",label);
label();
calc();
calcCourses();
