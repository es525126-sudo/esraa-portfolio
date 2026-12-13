/* Small chart helpers: plain SVG, no libraries. */
var D = (function () {
  var NS = 'http://www.w3.org/2000/svg';
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function fmtNum(v, d){ if(v===null||v===undefined||isNaN(v)) return '–';
    var a=Math.abs(v); if(d===undefined) d = a>=100?0:(a>=10?1:2);
    return v.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d}); }
  function money(v){ if(v===null||v===undefined||isNaN(v)) return '–';
    var a=Math.abs(v);
    if(a>=1e12) return '$'+fmtNum(v/1e12,2)+'T';
    if(a>=1e9) return '$'+fmtNum(v/1e9,2)+'B';
    if(a>=1e6) return '$'+fmtNum(v/1e6,1)+'M';
    if(a>=1e3) return '$'+fmtNum(v/1e3,0)+'K';
    return '$'+fmtNum(v,0); }
  function moneyM(v){ return money(v*1e6); }
  function pct(v,d){ return (v===null||isNaN(v))?'–':fmtNum(v*100, d===undefined?1:d)+'%'; }
  function svg(w,h,inner){ return '<svg viewBox="0 0 '+w+' '+h+'" role="img" preserveAspectRatio="xMidYMid meet">'+inner+'</svg>'; }
  function mount(el, html){ if(typeof el==='string') el=document.getElementById(el); el.innerHTML=html; return el; }
  function niceMax(v){ if(v<=0) return 1; var p=Math.pow(10,Math.floor(Math.log10(v))); var n=v/p;
    var m = n<=1?1:n<=2?2:n<=2.5?2.5:n<=5?5:10; return m*p; }
  function tick(v){ var a=Math.abs(v); if(a>=1e9) return fmtNum(v/1e9,1)+'B'; if(a>=1e6) return fmtNum(v/1e6,1)+'M'; if(a>=1e3) return fmtNum(v/1e3,0)+'K'; return fmtNum(v,0); }

  /* horizontal bars, items: [{label, value, color}] */
  function hbar(el, items, o){ o=o||{};
    var f=o.valueFmt||tick, rowH=o.rowH||24, padL=o.padL||130, padR=52, top=6;
    var w=620, h=top+items.length*rowH+8;
    var max=o.max||niceMax(Math.max.apply(null, items.map(function(d){return Math.abs(d.value)||0;}).concat([0.0001])));
    var s='';
    items.forEach(function(d,i){
      var y=top+i*rowH, bw=Math.max(1,(Math.abs(d.value)/max)*(w-padL-padR));
      s+='<text x="'+(padL-8)+'" y="'+(y+rowH*0.62)+'" text-anchor="end" font-size="11" fill="#6f6490">'+esc(d.label.length>22?d.label.slice(0,21)+'…':d.label)+'</text>';
      s+='<rect x="'+padL+'" y="'+(y+3)+'" width="'+bw+'" height="'+(rowH-10)+'" rx="4" fill="'+(d.color||o.color||'#7c5cd6')+'" opacity="0.9"></rect>';
      s+='<text x="'+(padL+bw+6)+'" y="'+(y+rowH*0.62)+'" font-size="11" fill="#2b2340">'+esc(f(d.value))+'</text>';
    });
    return mount(el, svg(w,h,s));
  }

  /* grouped horizontal bars: rows [{label, values:[v1,v2]}], series [{name,color}] */
  function groupedHBar(el, rows, series, o){ o=o||{};
    var f=o.valueFmt||tick, rowH=o.rowH||30, padL=o.padL||130, padR=64, top=4;
    var w=620, h=top+rows.length*rowH+8;
    var all=[]; rows.forEach(function(r){ all=all.concat(r.values.map(Math.abs)); });
    var max=o.max||niceMax(Math.max.apply(null, all.concat([0.0001])));
    var s='', bw=(w-padL-padR);
    rows.forEach(function(r,i){
      var y=top+i*rowH, bh=(rowH-12)/Math.max(1,series.length);
      s+='<text x="'+(padL-8)+'" y="'+(y+rowH*0.66)+'" text-anchor="end" font-size="11" fill="#6f6490">'+esc(r.label.length>20?r.label.slice(0,19)+'…':r.label)+'</text>';
      r.values.forEach(function(v,j){
        var len=Math.max(1,(Math.abs(v)/max)*bw);
        s+='<rect x="'+padL+'" y="'+(y+4+j*bh)+'" width="'+len+'" height="'+(bh-2)+'" rx="3" fill="'+series[j].color+'"></rect>';
      });
      s+='<text x="'+(w-padR+6)+'" y="'+(y+rowH*0.62)+'" font-size="10" fill="#6f6490">'+esc(r.values.map(f).join(' / '))+'</text>';
    });
    return mount(el, svg(w,h,s));
  }

  /* line chart: xLabels [], series [{name,color,values}] */
  function line(el, xLabels, series, o){ o=o||{};
    var f=o.valueFmt||tick, w=620, h=o.h||260, padL=54, padR=14, padT=12, padB=34;
    var all=[]; series.forEach(function(s){ all=all.concat(s.values.filter(function(v){return v!==null;})); });
    var max=o.max||niceMax(Math.max.apply(null, all.concat([0.0001])));
    var min=o.min!==undefined?o.min:0;
    var iw=w-padL-padR, ih=h-padT-padB;
    function X(i){ return padL + (xLabels.length<2?iw/2:(i/(xLabels.length-1))*iw); }
    function Y(v){ return padT + ih - ((v-min)/(max-min))*ih; }
    var s='';
    for(var g=0;g<=4;g++){ var val=min+(max-min)*g/4, y=Y(val);
      s+='<line x1="'+padL+'" y1="'+y+'" x2="'+(w-padR)+'" y2="'+y+'" stroke="#eee6fa" stroke-width="1"></line>';
      s+='<text x="'+(padL-6)+'" y="'+(y+4)+'" text-anchor="end" font-size="10" fill="#9a8fbd">'+esc(f(val))+'</text>'; }
    xLabels.forEach(function(lb,i){ s+='<text x="'+X(i)+'" y="'+(h-12)+'" text-anchor="middle" font-size="11" fill="#6f6490">'+esc(lb)+'</text>'; });
    series.forEach(function(se){
      var pts=se.values.map(function(v,i){ return v===null?null:[X(i),Y(v)]; }).filter(Boolean);
      var d=pts.map(function(p,i){ return (i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1); }).join(' ');
      if(o.area){ s+='<path d="'+d+' L'+pts[pts.length-1][0]+' '+Y(min)+' L'+pts[0][0]+' '+Y(min)+' Z" fill="'+se.color+'" opacity="0.10"></path>'; }
      s+='<path d="'+d+'" fill="none" stroke="'+se.color+'" stroke-width="2.2" stroke-linejoin="round"></path>';
      pts.forEach(function(p){ s+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="3" fill="#fff" stroke="'+se.color+'" stroke-width="2"></circle>'; });
    });
    return mount(el, svg(w,h,s));
  }

  /* vertical grouped columns: xLabels [], series [{name,color,values}] */
  function cols(el, xLabels, series, o){ o=o||{};
    var f=o.valueFmt||tick, w=620, h=o.h||250, padL=50, padR=12, padT=10, padB=44;
    var all=[]; series.forEach(function(s){ all=all.concat(s.values); });
    var max=o.max||niceMax(Math.max.apply(null, all.concat([0.0001])));
    var iw=w-padL-padR, ih=h-padT-padB, gw=iw/xLabels.length, bw=Math.min(26,(gw-10)/series.length);
    var s='';
    for(var g=0;g<=4;g++){ var val=max*g/4, y=padT+ih-(val/max)*ih;
      s+='<line x1="'+padL+'" y1="'+y+'" x2="'+(w-padR)+'" y2="'+y+'" stroke="#eee6fa"></line>';
      s+='<text x="'+(padL-6)+'" y="'+(y+4)+'" text-anchor="end" font-size="10" fill="#9a8fbd">'+esc(f(val))+'</text>'; }
    xLabels.forEach(function(lb,i){
      var cx=padL+gw*i+gw/2;
      series.forEach(function(se,j){
        var v=se.values[i]||0, bh=(v/max)*ih;
        var x=cx-(series.length*bw)/2+j*bw;
        s+='<rect x="'+x+'" y="'+(padT+ih-bh)+'" width="'+(bw-3)+'" height="'+Math.max(1,bh)+'" rx="3" fill="'+se.color+'"></rect>';
      });
      s+='<text x="'+cx+'" y="'+(h-22)+'" text-anchor="middle" font-size="10" fill="#6f6490">'+esc(lb)+'</text>';
    });
    return mount(el, svg(w,h,s));
  }

  /* scatter: pts [{x,y,label,color,r}] */
  function scatter(el, pts, o){ o=o||{};
    var w=620, h=o.h||300, padL=56, padR=16, padT=14, padB=42;
    var xs=pts.map(function(p){return p.x;}), ys=pts.map(function(p){return p.y;});
    var xmin=o.xmin!==undefined?o.xmin:Math.min.apply(null,xs), xmax=o.xmax!==undefined?o.xmax:Math.max.apply(null,xs);
    var ymin=o.ymin!==undefined?o.ymin:Math.min.apply(null,ys), ymax=o.ymax!==undefined?o.ymax:Math.max.apply(null,ys);
    if(xmax===xmin) xmax=xmin+1; if(ymax===ymin) ymax=ymin+1;
    var iw=w-padL-padR, ih=h-padT-padB;
    function X(v){ return padL+((v-xmin)/(xmax-xmin))*iw; }
    function Y(v){ return padT+ih-((v-ymin)/(ymax-ymin))*ih; }
    var s='';
    for(var g=0;g<=4;g++){
      var xv=xmin+(xmax-xmin)*g/4, yv=ymin+(ymax-ymin)*g/4;
      s+='<line x1="'+X(xv)+'" y1="'+padT+'" x2="'+X(xv)+'" y2="'+(padT+ih)+'" stroke="#f1ebfb"></line>';
      s+='<line x1="'+padL+'" y1="'+Y(yv)+'" x2="'+(w-padR)+'" y2="'+Y(yv)+'" stroke="#f1ebfb"></line>';
      s+='<text x="'+X(xv)+'" y="'+(h-24)+'" text-anchor="middle" font-size="10" fill="#9a8fbd">'+esc(o.xFmt?o.xFmt(xv):tick(xv))+'</text>';
      s+='<text x="'+(padL-6)+'" y="'+(Y(yv)+4)+'" text-anchor="end" font-size="10" fill="#9a8fbd">'+esc(o.yFmt?o.yFmt(yv):tick(yv))+'</text>';
    }
    if(o.zeroX!==undefined){ s+='<line x1="'+X(0)+'" y1="'+padT+'" x2="'+X(0)+'" y2="'+(padT+ih)+'" stroke="#c9b8ee" stroke-dasharray="4 3"></line>'; }
    pts.forEach(function(p){
      s+='<circle cx="'+X(p.x)+'" cy="'+Y(p.y)+'" r="'+(p.r||4)+'" fill="'+(p.color||'#7c5cd6')+'" opacity="0.8"><title>'+esc(p.label+': '+ (o.tip?o.tip(p):''))+'</title></circle>';
    });
    if(o.xLabel) s+='<text x="'+(padL+iw/2)+'" y="'+(h-6)+'" text-anchor="middle" font-size="11" fill="#6f6490">'+esc(o.xLabel)+'</text>';
    return mount(el, svg(w,h,s));
  }

  /* donut: items [{label,value,color}] */
  function donut(el, items, o){ o=o||{};
    var w=620,h=o.h||260,cx=180,cy=h/2,R=Math.min(h/2-10,90),r=R*0.58;
    var total=items.reduce(function(a,b){return a+b.value;},0)||1, a0=-Math.PI/2, s='';
    items.forEach(function(it){
      var a1=a0+(it.value/total)*Math.PI*2;
      var large=(a1-a0)>Math.PI?1:0;
      var x0=cx+R*Math.cos(a0), y0=cy+R*Math.sin(a0), x1=cx+R*Math.cos(a1), y1=cy+R*Math.sin(a1);
      var xi1=cx+r*Math.cos(a1), yi1=cy+r*Math.sin(a1), xi0=cx+r*Math.cos(a0), yi0=cy+r*Math.sin(a0);
      s+='<path d="M'+x0+' '+y0+' A'+R+' '+R+' 0 '+large+' 1 '+x1+' '+y1+' L'+xi1+' '+yi1+' A'+r+' '+r+' 0 '+large+' 0 '+xi0+' '+yi0+' Z" fill="'+it.color+'" opacity="0.9"></path>';
      a0=a1;
    });
    var step=34, ly=cy-(items.length*step)/2+8;
    items.forEach(function(it,i){
      s+='<rect x="360" y="'+(ly+i*step-8)+'" width="10" height="10" rx="3" fill="'+it.color+'"></rect>';
      s+='<text x="378" y="'+(ly+i*step+1)+'" font-size="12" fill="#2b2340">'+esc(it.label)+'</text>';
      s+='<text x="378" y="'+(ly+i*step+16)+'" font-size="11" fill="#6f6490">'+esc((o.valueFmt||tick)(it.value))+' &middot; '+esc(fmtNum(it.value/total*100,1))+'% of sales</text>';
    });
    return mount(el, svg(w,h,s));
  }

  /* table: cols [{key,label,num,fmt}], rows [obj] */
  function table(el, cols, rows, o){ o=o||{};
    var h='<table class="dt"><thead><tr>';
    cols.forEach(function(c){ h+='<th class="'+(c.num?'num':'')+'">'+esc(c.label)+'</th>'; });
    h+='</tr></thead><tbody>';
    rows.forEach(function(r){
      h+='<tr>';
      cols.forEach(function(c){
        var v=r[c.key]; var cls=c.num?'num':'';
        if(c.cls) cls+=' '+c.cls(r);
        h+='<td class="'+cls+'">'+esc(c.fmt?c.fmt(v,r):v)+'</td>';
      });
      h+='</tr>';
    });
    h+='</tbody></table>';
    if(o.foot) h+='<p class="csub" style="margin-top:8px">'+esc(o.foot)+'</p>';
    return mount(el, h);
  }

  return {esc:esc,fmtNum:fmtNum,money:money,moneyM:moneyM,pct:pct,svg:svg,mount:mount,niceMax:niceMax,tick:tick,
          hbar:hbar,groupedHBar:groupedHBar,line:line,cols:cols,scatter:scatter,donut:donut,table:table};
})();
