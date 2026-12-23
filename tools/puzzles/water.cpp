// Genera gli schemi di Water Sort e ne calcola la soluzione più corta trovata (A*: ogni versamento toglie al massimo uno strato).
// Per ogni schema gioca anche 1.000 partite a caso: se si vince spesso così, non serve ragionare e lo schema si scarta.
// Uso: water <colori> <capienza> <vuote> <piccola 0|capienza> <chiusa 0|1> <casoMin> <casoMax> <quanti> <seme> <secondi>
// casoMin e casoMax: partite vinte a caso su 1.000, entro il limite di versamenti del gioco (1,4 volte la soluzione + 2).
// Provette: prima quelle piene, poi le vuote, poi la piccola, per ultima quella chiusa (si apre al primo colore completato).
// Ogni riga: "versamenti caso provette", dal fondo alla cima: "13 142 abca.bcab.…"
#include <bits/stdc++.h>
using namespace std;static mt19937_64 rg;static int rnd(int a,int b){return a+(int)(rg()%(unsigned long long)(b-a+1));}
int n,cap,emp,small_,lock_;typedef vector<string>T;vector<int>C;int L=-1;
static bool full(const string&s){return (int)s.size()==cap&&s.find_first_not_of(s[0])==string::npos;}
static int done(const T&t){int d=0;for(auto&s:t)d+=full(s);return d;}
static int runs(const T&t){int r=0;for(auto&s:t)for(size_t i=0;i<s.size();i++)r+=!i||s[i]!=s[i-1];return r;}
static string key(const T&t){vector<string>a;string o;for(size_t i=0;i<t.size();i++)if(C[i]==cap&&(int)i!=L)a.push_back(t[i]);sort(a.begin(),a.end());for(auto&s:a)o+=s+'.';for(size_t i=0;i<t.size();i++)if(C[i]!=cap||(int)i==L)o+=t[i]+'.';return o;}
static void moves(const T&t,vector<pair<int,int>>&m){
  m.clear();bool open=L<0||done(t)>0||!t[L].empty();
  for(size_t i=0;i<t.size();i++){if(t[i].empty()||full(t[i]))continue;char c=t[i].back();size_t k=t[i].size();while(k&&t[i][k-1]==c)k--;bool uni=!k,em=false;
    for(size_t j=0;j<t.size();j++){if(i==j||((int)j==L&&!open)||(int)t[j].size()>=C[j])continue;if(t[j].empty()){if(uni&&C[i]==C[j])continue;if(uni&&C[j]<C[i])continue;if(C[j]==cap&&(int)j!=L){if(em)continue;em=true;}m.push_back({i,j});}else if(t[j].back()==c)m.push_back({i,j});}}
}
static void pour(T&t,int i,int j){char c=t[i].back();while(!t[i].empty()&&t[i].back()==c&&(int)t[j].size()<C[j]){t[i].pop_back();t[j]+=c;}}
static int solve(const T&s,double w,size_t limit){
  struct Q{double f;int g;T t;};auto cmp=[](const Q&a,const Q&b){return a.f>b.f||(a.f==b.f&&a.g<b.g);};priority_queue<Q,vector<Q>,decltype(cmp)>q(cmp);unordered_map<string,int>best;q.push({w*(runs(s)-n),0,s});best[key(s)]=0;vector<pair<int,int>>m;size_t cnt=0;
  while(!q.empty()){Q x=q.top();q.pop();if(best[key(x.t)]<x.g)continue;if(done(x.t)==n)return x.g;if(++cnt>limit)return -2;moves(x.t,m);for(auto&p:m){T t=x.t;pour(t,p.first,p.second);string k=key(t);auto it=best.find(k);if(it!=best.end()&&it->second<=x.g+1)continue;best[k]=x.g+1;q.push({x.g+1+w*(runs(t)-n),x.g+1,t});}}
  return -1;
}
static int chance(const T&s,int b,int K){int w=0,lim=(b*14+9)/10+2;vector<pair<int,int>>m;for(int k=0;k<K;k++){T t=s;int p=0;for(;;){moves(t,m);if(m.empty())break;auto z=m[rnd(0,m.size()-1)];pour(t,z.first,z.second);if(done(t)==n){w++;break;}if(++p>=lim)break;}}return (w*1000+K/2)/K;}
int main(int c,char**v){
  n=atoi(v[1]);cap=atoi(v[2]);emp=atoi(v[3]);small_=atoi(v[4]);lock_=atoi(v[5]);int lo=atoi(v[6]),hi=atoi(v[7]),many=atoi(v[8]);rg.seed(atoi(v[9]));int secs=atoi(v[10]);
  for(int i=0;i<n+emp;i++)C.push_back(cap);if(small_)C.push_back(small_);if(lock_){L=C.size();C.push_back(cap);}
  set<string>seen;int got=0,tried=0,bad=0;map<int,int>hist;auto t0=chrono::steady_clock::now();
  while(got<many&&chrono::steady_clock::now()-t0<chrono::seconds(secs)){
    string all;for(int i=0;i<n;i++)all+=string(cap,'a'+i);shuffle(all.begin(),all.end(),rg);T t;int twin=0;for(int i=0;i<n;i++){t.push_back(all.substr(i*cap,cap));for(int k=1;k<cap;k++)twin+=t[i][k]==t[i][k-1];}
    bool ok=true;for(auto&s:t)if(full(s))ok=false;if(!ok||twin>n/3+(n<4))continue;while(t.size()<C.size())t.push_back("");
    tried++;int r=solve(t,1,60000);if(r==-2)r=solve(t,1.6,60000);if(r<0){bad++;continue;}hist[r]++;int ch=chance(t,r,200);if(ch<lo*.5-10||ch>hi*1.6+15)continue;ch=chance(t,r,4000);if(ch<lo||ch>hi)continue;
    // i colori prendono il nome nell'ordine in cui si vedono
    map<char,char>nm;string o;for(int i=0;i<n;i++){if(i)o+='.';for(char&x:t[i]){if(!nm.count(x)){char y='a'+nm.size();nm[x]=y;}o+=nm[x];}}
    if(!seen.insert(o).second)continue;got++;printf("%d %d %s\n",r,ch,o.c_str());fflush(stdout);
  }
  fprintf(stderr,"%d colori: %d schemi, %d provati, %d senza soluzione; versamenti:",n,got,tried,bad);for(auto&h:hist)fprintf(stderr," %d×%d",h.first,h.second);fprintf(stderr,"\n");
}
