import{mkdirSync,readdirSync,readFileSync,writeFileSync}from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR||'/input',O=process.env.MAKEFUN_OUTPUT_DIR||'/output';
const V='#VALUE!',D='#DIV/0!',R='#REF!',A='#N/A',U='#NUM!',M='#NAME?';
const th=e=>{throw e};
const fl=Math.floor;
const at=s=>[s.charCodeAt(0)-64,+s.slice(1)];
const TOK=/\s*(?:(\d+\.?\d*)|("(?:[^"]|"")*")|(\$?[A-Z]\$?\d+(?::\$?[A-Z]\$?\d+)?)(?![A-Za-z0-9_.(])|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
function parse(src){
const ts=[],refs=[];let m;TOK.lastIndex=0;
while(TOK.lastIndex<src.length&&(m=TOK.exec(src)))ts.push(m);
let i=0;
const op=v=>ts[i]&&ts[i][5]==v;
const prim=()=>{
const t=ts[i++];
if(!t)throw 0;
if(t[1])return['l',+t[1]];
if(t[2])return['l',t[2].slice(1,-1).replaceAll('""','"')];
if(t[3]){const[p,q=p]=t[3].replaceAll('$','').split(':').map(at),g=['g',p[0],p[1],q[0],q[1]];refs.push(g);return g;}
if(t[4]){const w=t[4].toUpperCase();if(op('(')){i++;const a=[];for(;!op(')');op(',')&&i++)a.push(ex(0));i++;return['f',w,a];}return w=='TRUE'||w=='FALSE'?['l',w=='TRUE']:['x',w];}
if(t[5]=='('){const e=ex(0);if(!op(')'))throw 0;i++;return e;}
throw 0;
};
const un=()=>{let a=op('-')||op('+')?['n',ts[i++][5],un()]:prim();while(op('%')){i++;a=['p',a];}return a;};
const P={'^':5,'*':4,'/':4,'+':3,'-':3,'&':2,'=':1,'<>':1,'<':1,'>':1,'<=':1,'>=':1};
const ex=m=>{let a=un();while(ts[i]&&ts[i][5]&&P[ts[i][5]]>m){const o=ts[i++][5];a=[o,a,ex(P[o])];}return a;};
const tree=ex(0);
if(i<ts.length)throw 0;
return[tree,refs];
}
const dfc=(y,m,d)=>{y-=m<3;const e=fl(y/400),o=y-e*400;return e*146097+o*365+(o>>2)-fl(o/100)+fl((153*((m+9)%12)+2)/5)+d-1-719468;};
const cfd=z=>{z+=719468;const e=fl(z/146097),d=z-e*146097,o=fl((d-fl(d/1460)+fl(d/36524)-fl(d/146096))/365),y=d-(365*o+(o>>2)-fl(o/100)),p=fl((5*y+2)/153),m=(p+3)%12||12;return[o+e*400+(m<3),m,y-fl((153*p+2)/5)+1];};
function sheet(text){
const cells={},fs=[];
for(const line of text.split('\n')){
if(!line)continue;
const[ref,s]=line.split('\t'),[c,r]=at(ref),x={c,r,ref};
if(s[0]=='='){const[a,q]=parse(s.slice(1));x.ast=a;x.q=q;fs.push(x);}
else x.v=s[0]=="'"?s.slice(1):s=='TRUE'?true:s=='FALSE'?false:s!=''&&+s==+s?+s:s;
cells[r*32+c]=x;
}
for(const f of fs){const s=new Set([f]),st=[f];L:while(st.length){const w=st.pop();for(const r of w.q)for(const g of fs)if(g.c>=r[1]&&g.c<=r[3]&&g.r>=r[2]&&g.r<=r[4]){if(g==f){f.z=1;break L;}if(!s.has(g)){s.add(g);st.push(g);}}}}
const get=(c,r)=>{const x=cells[r*32+c];if(!x)return null;if(!x.ast)return x.v;if(x.z)throw'#CIRC!';x.v??=ev(x.ast)??0;return x.v;};
const gv=(c,r)=>{try{return get(c,r)}catch(e){}};
const NR=/^\s*([+-]?[\d.]+(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const num=v=>{if(typeof v=='number')return v;if(v==null)return 0;if(typeof v=='boolean')return v?1:0;const m=NR.exec(v);return m?m[2]?+m[1]/100:+m[1]:th(V);};
const txt=v=>typeof v=='string'?v:v==null?'':typeof v=='boolean'?v?'TRUE':'FALSE':''+ +v.toPrecision(15);
const bln=v=>typeof v=='boolean'?v:v==null?false:typeof v=='number'?v!=0:({TRUE:1,FALSE:0}[v.toUpperCase()]??th(V));
const rk=v=>typeof v=='number'?0:typeof v=='string'?1:2;
const d0=v=>typeof v=='number'?0:typeof v=='string'?'':false;
const ord=(a,b)=>{a??=b==null?0:d0(b);b??=d0(a);const x=rk(a),y=rk(b);if(x!=y)return x<y?-1:1;if(x==1)a=a.toLowerCase(),b=b.toLowerCase();return a<b?-1:a>b?1:0;};
const rect=n=>n[0]=='g'?n:null;
const rc=(n,s)=>{const q=rect(n);if(!q)return null;const o=[];for(let r=q[2];r<=q[4];r++)for(let c=q[1];c<=q[3];c++){const v=s?gv(c,r):get(c,r);if(v!==undefined)o.push(v);}return o;};
const look=(v,l,t)=>{let f=-1,k=-1;for(const x of l){k++;if(x==null||rk(x)!=rk(v))continue;const o=ord(x,v);if(!o&&!t)return k;if(t)if(t>0?o<=0:o>=0)f=k;else break;}return f;};
const fin=x=>isFinite(x)?x:th(U);
const ag=(a,k)=>{const x=a.flatMap(y=>{const q=rc(y);return q?q.filter(v=>typeof v=='number'):[num(ev(y))];});if(k==1&&!x.length)throw D;let s=k<2?0:x[0]??0;for(const v of x)s=k==2?(v<s?v:s):k==3?(v>s?v:s):s+v;return k==1?fin(s/x.length):k==0?fin(s):s;};
const W=n=>num(ev(n))|0;
const side=(a,l)=>{const t=txt(ev(a[0]));const n=W(a[1]??['l',1]);if(n<0)throw V;return l?t.slice(0,n):n?t.slice(-n):'';};
const part=(a,k)=>{let n=fl(num(ev(a[0])));if(n<61||n>2958465)throw U;return cfd(n-25569)[k];};
const F={
SUM:a=>ag(a,0),
AVERAGE:a=>ag(a,1),
MIN:a=>ag(a,2),
MAX:a=>ag(a,3),
COUNT:a=>{let n=0;for(const x of a){const q=rc(x,1);if(q){for(const v of q)if(typeof v=='number')n++;continue;}let v;try{v=ev(x);}catch(e){continue;}if(typeof v=='number')n++;else if(typeof v=='boolean'||typeof v=='string'&&NR.test(v))n++;}return n;},
IF:a=>bln(ev(a[0]))?ev(a[1]):ev(a[2]??['l',false]),
VLOOKUP:a=>{const v=ev(a[0]);if(v==null)throw A;const q=rect(a[1]);if(!q)throw V;const c=W(a[2]),ap=bln(ev(a[3]??['l',true]));if(c<1||c>q[3]-q[1]+1)throw c<1?V:R;const k=F.MATCH([a[0],['g',q[1],q[2],q[1],q[4]],['l',ap]]);return get(q[1]+c-1,q[2]+k-1);},
INDEX:a=>{const q=rect(a[0]);if(!q)throw V;let r=W(a[1]),c=W(a[2]??['l',1]);if(a.length<3&&q[2]==q[4]&&q[3]>q[1]){c=r;r=1;}if(r<1||c<1||r>q[4]-q[2]+1||c>q[3]-q[1]+1)throw r<1||c<1?V:R;return get(q[1]+c-1,q[2]+r-1);},
MATCH:a=>{const v=ev(a[0]);if(v==null)throw A;const q=rect(a[1]);if(!q)throw V;const t=W(a[2]??['l',1]);if(q[2]!=q[4]&&q[1]!=q[3])throw A;const k=look(v,rc(q),t);if(k<0)throw A;return k+1;},
CONCAT:a=>{let s='';for(const x of a){const q=rc(x);for(const v of q||[ev(x)])s+=txt(v);}return s;},
LEFT:a=>side(a,1),
RIGHT:a=>side(a,0),
LEN:a=>txt(ev(a[0])).length,
DATE:a=>{const[y,m,d]=a.map(W);if(y<1900||y>9999)throw U;const o=y*12+m-1,s=dfc(fl(o/12),o%12+1,1)+d-1+25569;if(s<61||s>2958465)throw U;return s;},
YEAR:a=>part(a,0),
MONTH:a=>part(a,1),
DAY:a=>part(a,2),
};
const ev=n=>{const k=n[0];if(k=='l')return n[1];if(k=='g')return n[1]==n[3]&&n[2]==n[4]?get(n[1],n[2]):th(V);if(k=='x')throw M;if(k=='p')return num(ev(n[1]))/100;if(k=='n'){const v=ev(n[2]);if(n[1]=='+')return v;return -num(v)||0;}if(k=='f')return(F[n[1]]??th(M))(n[2]);const a=ev(n[1]),b=ev(n[2]),o=k;if(o=='&')return txt(a)+txt(b);if('=<>'.includes(o[0])){const r=ord(a,b);return o=='='?r==0:o=='<>'?r!=0:o=='<'?r<0:o=='>'?r>0:o=='<='?r<=0:r>=0;}const x=num(a),y=num(b);if(o=='/'&&y==0)throw D;if(o!='^')return fin(o=='+'?x+y:o=='-'?x-y:o=='/'?x/y:x*y);if(x==0&&y<=0)throw y==0?U:D;return fin(x**y);};
const fmt=v=>typeof v=='boolean'?v?'TRUE':'FALSE':typeof v=='string'?JSON.stringify(v):v==null?'0':String(v||0);
return fs.map(x=>{try{return x.ref+'\t'+fmt(get(x.c,x.r))+'\n';}catch(e){return x.ref+'\t'+e+'\n';}}).join('');
}
for(const id of readdirSync(I)){mkdirSync(O+'/'+id,{recursive:true});writeFileSync(O+'/'+id+'/values.txt',sheet(readFileSync(I+'/'+id+'/workbook.txt','utf8')));}
