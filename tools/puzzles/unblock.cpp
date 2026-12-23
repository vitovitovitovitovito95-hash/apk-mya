// Genera gli schemi di Unlock Me (6x6). Di ogni schema si visitano TUTTE le posizioni raggiungibili:
// il numero di mosse è quindi davvero il minimo (una mossa = un blocco trascinato, di quante caselle si vuole).
// Uso: unblock <mosse> <quanti> <bloccoMin> <bloccoMax> <pietre> <cancello 0|1> <seme>
// Ogni riga: "mosse posizioni tavola" — tavola: 36 caratteri, A = blocco rosso, # = pietra; con il cancello seguono
// il blocco d'oro e la casella del pulsante, per esempio "...|F17".
#include <bits/stdc++.h>
using namespace std;typedef unsigned long long U;
struct P{int h,l,f;};// h: 1 orizzontale, l: lunghezza, f: riga (se orizzontale) o colonna
struct Bd{vector<P>p;vector<int>s;U stone=0;int gold=-1,plate=-1;};
static mt19937_64 rg;static int rnd(int a,int b){return a+(int)(rg()%(U)(b-a+1));}
static U key(const vector<int>&s){U k=0;for(size_t i=0;i<s.size();i++)k|=(U)s[i]<<(3*i);return k;}
static U cells(const P&p,int a){U m=0;for(int i=0;i<p.l;i++)m|=1ULL<<(p.h?p.f*6+a+i:(a+i)*6+p.f);return m;}
static bool won(const Bd&b,const vector<int>&s){return s[0]==4&&(b.gold<0||(cells(b.p[b.gold],s[b.gold])>>b.plate&1));}
static bool explore(const Bd&b,unordered_map<U,int>&dist,size_t cap){
  size_t n=b.p.size();vector<vector<int>>st;unordered_map<U,int>id;vector<vector<int>>adj;st.push_back(b.s);id[key(b.s)]=0;adj.push_back({});
  for(size_t q=0;q<st.size();q++){vector<int>s=st[q];U occ=b.stone;for(size_t i=0;i<n;i++)occ|=cells(b.p[i],s[i]);
    for(size_t i=0;i<n;i++){U me=cells(b.p[i],s[i]),o=occ&~me;for(int d=-1;d<=1;d+=2){int a=s[i]+d;while(a>=0&&a+b.p[i].l<=6&&!(cells(b.p[i],a)&o)){vector<int>t=s;t[i]=a;U k=key(t);auto it=id.find(k);int j;if(it==id.end()){j=st.size();id[k]=j;st.push_back(t);adj.push_back({});if(st.size()>cap)return false;}else j=it->second;adj[q].push_back(j);a+=d;}}}}
  vector<int>D(st.size(),-1);deque<int>Q;for(size_t i=0;i<st.size();i++)if(won(b,st[i])){D[i]=0;Q.push_back(i);}
  while(!Q.empty()){int x=Q.front();Q.pop_front();for(int y:adj[x])if(D[y]<0){D[y]=D[x]+1;Q.push_back(y);}}
  dist.clear();for(size_t i=0;i<st.size();i++)dist[key(st[i])]=D[i];return true;
}
static int steps(const Bd&b){unordered_map<U,int>D;if(!explore(b,D,14000))return -2;return D[key(b.s)];}
static string show(const Bd&b){string s(36,'.');for(size_t i=0;i<b.p.size();i++){U m=cells(b.p[i],b.s[i]);for(int c=0;c<36;c++)if(m>>c&1)s[c]='A'+i;}for(int c=0;c<36;c++)if(b.stone>>c&1)s[c]='#';if(b.gold>0){s+="|";s+=(char)('A'+b.gold);s+=to_string(b.plate);}return s;}
int main(int c,char**v){
  int want=atoi(v[1]),many=atoi(v[2]),lo=atoi(v[3]),hi=atoi(v[4]),stones=atoi(v[5]),gate=atoi(v[6]);rg.seed(atoi(v[7]));set<string>seen;int got=0;auto t0=chrono::steady_clock::now();
  while(got<many&&chrono::steady_clock::now()-t0<chrono::seconds(100)){
    Bd b;b.p.push_back({1,2,2});b.s.push_back(rnd(0,2));U occ=cells(b.p[0],b.s[0]);int n=rnd(lo,hi);
    for(int t=0;t<stones;){int q=rnd(0,35);if(q/6==2||occ>>q&1)continue;occ|=1ULL<<q;b.stone|=1ULL<<q;t++;}
    for(int t=0;t<200&&(int)b.p.size()<n;t++){P p;p.h=rnd(0,1);p.l=rnd(0,2)?2:3;p.f=rnd(0,5);if(p.h&&p.f==2)continue;int a=rnd(0,6-p.l);U m=cells(p,a);if(m&occ)continue;occ|=m;b.p.push_back(p);b.s.push_back(a);}
    if(gate){if(b.p.size()<3)continue;b.gold=rnd(1,b.p.size()-1);const P&g=b.p[b.gold];int q;do{int a=rnd(0,5);q=g.h?g.f*6+a:a*6+g.f;}while(b.stone>>q&1);b.plate=q;if(q/6==2)continue;}
    unordered_map<U,int>D;if(!explore(b,D,14000))continue;int best=0;for(auto&x:D)best=max(best,x.second);if(best<want)continue;
    vector<U>ok;for(auto&x:D)if(x.second==want)ok.push_back(x.first);if(ok.empty())continue;U k=ok[rnd(0,ok.size()-1)];for(size_t i=0;i<b.s.size();i++)b.s[i]=k>>(3*i)&7;
    if(gate){bool covered=false;for(size_t i=0;i<b.p.size();i++)if(cells(b.p[i],b.s[i])>>b.plate&1)covered=true;if(covered)continue;}// all'inizio il pulsante si vede bene
    if(b.s[0]>3)continue;
    for(size_t i=b.p.size()-1;i>=1;i--){if((int)b.p.size()<=lo)break;if((int)i==b.gold)continue;Bd e=b;e.p.erase(e.p.begin()+i);e.s.erase(e.s.begin()+i);if(e.gold>(int)i)e.gold--;if(steps(e)==want)b=e;}
    if(steps(b)!=want)continue;
    if(gate){Bd e=b;e.gold=e.plate=-1;int w=steps(e);if(w<0||want-w<min(4,want/3))continue;}// il cancello deve contare davvero
    if(stones){bool use=false;for(int q=0;q<36;q++)if(b.stone>>q&1){Bd e=b;e.stone&=~(1ULL<<q);if(steps(e)<want)use=true;}if(!use)continue;}// e almeno una pietra pure
    unordered_map<U,int>F;explore(b,F,14000);string s=show(b);if(!seen.insert(s).second)continue;got++;printf("%d %zu %s\n",want,F.size(),s.c_str());fflush(stdout);
  }
}
