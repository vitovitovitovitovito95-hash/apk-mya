// Genera gli schemi di Connect the Dots: griglia N x N divisa in strade che riempiono tutte le caselle.
// Una strada non tocca mai se stessa; lo schema è accettato solo se la soluzione è UNICA.
// Uso: dots <lato> <colori> <quanti> <seme> <secondi> [maschera: caselle vuote '#', le altre '.'] [ponti] [sforzoMin sforzoMax]
// Ogni riga: "sforzo tavola [ponti]" — tavola: una lettera per casella (la soluzione), '#' = buco;
// ponti: "casella+lettera della strada verticale" (nella tavola c'è la strada orizzontale).
#include <bits/stdc++.h>
using namespace std;typedef unsigned long long U;
static mt19937_64 rg;static int rnd(int a,int b){return a+(int)(rg()%(U)(b-a+1));}
int N,K,V;vector<vector<int>>adj;vector<int>cellOf;vector<char>isB;// nodi: una casella = un nodo; un ponte = due nodi (0 orizzontale, 1 verticale)
vector<int>twin;
static void build(const string&mask,const vector<int>&br){
  int C=N*N;vector<int>h(C,-1),v(C,-1);adj.clear();cellOf.clear();isB.clear();twin.clear();
  for(int c=0;c<C;c++){if(mask[c]=='#')continue;bool b=find(br.begin(),br.end(),c)!=br.end();h[c]=cellOf.size();cellOf.push_back(c);isB.push_back(b);if(b){v[c]=cellOf.size();cellOf.push_back(c);isB.push_back(1);}else v[c]=h[c];}
  V=cellOf.size();adj.assign(V,{});twin.assign(V,-1);
  for(int c=0;c<C;c++){if(h[c]<0)continue;if(h[c]!=v[c]){twin[h[c]]=v[c];twin[v[c]]=h[c];}
    if(c%N<N-1&&h[c+1]>=0){adj[h[c]].push_back(h[c+1]);adj[h[c+1]].push_back(h[c]);}
    if(c/N<N-1&&v[c+N]>=0){adj[v[c]].push_back(v[c+N]);adj[v[c+N]].push_back(v[c]);}}
}
// riempie la griglia con K strade che non si toccano da sole
static bool fill(vector<int>&col,vector<vector<int>>&paths){
  col.assign(V,-1);paths.clear();int left=V;
  while(left){
    if((int)paths.size()==K)return false;int best=99;vector<int>st;for(int i=0;i<V;i++)if(col[i]<0&&!isB[i]){int f=0;for(int j:adj[i])f+=col[j]<0;if(f<best){best=f;st.clear();}if(f==best)st.push_back(i);}
    if(st.empty())return false;int s=st[rnd(0,st.size()-1)],id=paths.size();deque<int>p{s};col[s]=id;left--;
    int cap=rnd(max(3,V/K-V/K/2),V/K+V/K*3/4+2);
    for(int side=0;side<2;side++)for(;;){
      int e=side?p.front():p.back();vector<int>c;int bf=99;
      for(int j:adj[e])if(col[j]<0){int t=0;for(int k:adj[j])t+=col[k]==id;if(t>1)continue;if(isB[j]){if(twin[j]>=0&&col[twin[j]]==id)continue;// deve poter uscire dall'altra parte
            int o=-1;for(int k:adj[j])if(k!=e)o=k;if(o<0||col[o]>=0)continue;int t2=0;for(int k:adj[o])t2+=col[k]==id;if(t2>0)continue;}
          int f=0;for(int k:adj[j])f+=col[k]<0;if(f<bf){bf=f;c.clear();}if(f==bf||rnd(0,5)==0)c.push_back(j);}
      if(c.empty())break;if((int)p.size()>=cap&&!isB[e]&&bf>0)break;
      int j=c[rnd(0,c.size()-1)];col[j]=id;left--;if(side)p.push_front(j);else p.push_back(j);
    }
    if((int)p.size()<3||isB[p.front()]||isB[p.back()])return false;paths.push_back(vector<int>(p.begin(),p.end()));
  }
  return (int)paths.size()==K;
}
// conta le soluzioni (si ferma a 2) partendo solo dai pallini; nodes = tentativi, cioè la fatica del ragionamento
static int found;static long long nodes,limitN;static vector<int>g,head,tail;static vector<char>fin;
static bool okay(int c){// ogni casella vuota deve avere almeno due vicini utili
  auto good=[&](int x){if(g[x]>=0)return true;int f=0;for(int j:adj[x]){if(g[j]<0)f++;else for(int k=0;k<K;k++)if(!fin[k]&&(head[k]==j||tail[k]==j))f++;}return f>=2;};
  for(int j:adj[c])if(!good(j))return false;
  return true;
}
static bool reach(){// ogni strada aperta deve poter arrivare; ogni zona vuota deve toccare una strada aperta
  static vector<int>comp;comp.assign(V,-1);int n=0;static vector<int>q;
  for(int i=0;i<V;i++)if(g[i]<0&&comp[i]<0){q.assign(1,i);comp[i]=n;for(size_t a=0;a<q.size();a++)for(int j:adj[q[a]])if(g[j]<0&&comp[j]<0){comp[j]=n;q.push_back(j);}n++;}
  vector<char>used(n,0);
  for(int k=0;k<K;k++)if(!fin[k]){bool ok=false;for(int j:adj[head[k]]){if(j==tail[k]){ok=true;}if(g[j]<0){for(int t:adj[tail[k]])if(g[t]<0&&comp[t]==comp[j]){ok=true;used[comp[j]]=1;}}}if(!ok)return false;}
  for(int i=0;i<n;i++)if(!used[i])return false;return true;
}
static void solve(){
  if(found>1||nodes>limitN)return;nodes++;int bk=-1,bn=99;bool any=false;
  for(int k=0;k<K;k++)if(!fin[k]){any=true;int m=0;for(int j:adj[head[k]])m+=g[j]<0||j==tail[k];if(m<bn){bn=m;bk=k;}}
  if(!any){for(int i=0;i<V;i++)if(g[i]<0)return;found++;return;}
  if(!bn)return;int h=head[bk];
  for(int j:adj[h]){
    if(j==tail[bk]){fin[bk]=1;bool ok=true;for(int i=0;i<V&&ok;i++)if(g[i]<0){int f=0;for(int x:adj[i]){if(g[x]<0)f++;else for(int k=0;k<K;k++)if(!fin[k]&&(head[k]==x||tail[k]==x))f++;}if(f<2)ok=false;}if(ok&&reach())solve();fin[bk]=0;}
    else if(g[j]<0){
      // una strada che gira subito attorno a se stessa non serve mai: basta cercare quelle che non si toccano
      int t=0;for(int x:adj[j])if(g[x]==bk&&x!=h&&x!=tail[bk])t++;if(t)continue;
      g[j]=bk;head[bk]=j;if(okay(h)&&okay(j)&&reach())solve();head[bk]=h;g[j]=-1;}
  }
}
int main(int c,char**v){
  N=atoi(v[1]);K=atoi(v[2]);int many=atoi(v[3]);rg.seed(atoi(v[4]));int secs=atoi(v[5]);string mask=c>6&&strlen(v[6])==(size_t)N*N?v[6]:string(N*N,'.');int bridges=c>7?atoi(v[7]):0;long long lo=c>9?atoll(v[8]):0,hi=c>9?atoll(v[9]):1LL<<40;
  set<string>seen;int got=0;auto t0=chrono::steady_clock::now();vector<int>col;vector<vector<int>>P;long long tries=0,full=0;vector<int>br;build(mask,br);
  while(got<many&&chrono::steady_clock::now()-t0<chrono::seconds(secs)){
    if(bridges&&tries%400==0){br.clear();int g=0;while((int)br.size()<bridges&&g++<500){int x=rnd(1,N-2),y=rnd(1,N-2),q=y*N+x;bool ok=mask[q]!='#'&&mask[q-1]!='#'&&mask[q+1]!='#'&&mask[q-N]!='#'&&mask[q+N]!='#';for(int b:br)if(abs(b%N-x)+abs(b/N-y)<3)ok=false;if(ok)br.push_back(q);}build(mask,br);}
    tries++;if(!fill(col,P))continue;full++;
    int straight=0;for(auto&p:P){bool turn=false;for(size_t i=2;i<p.size();i++){int a=cellOf[p[i]]-cellOf[p[i-1]],b=cellOf[p[i-1]]-cellOf[p[i-2]];if(a!=b)turn=true;}straight+=!turn;}if(straight>K/3)continue;
    g.assign(V,-1);head.assign(K,0);tail.assign(K,0);fin.assign(K,0);for(int k=0;k<K;k++){head[k]=P[k][0];tail[k]=P[k].back();g[head[k]]=g[tail[k]]=k;}
    found=0;nodes=0;limitN=300000;solve();if(found!=1||nodes>limitN||nodes<lo||nodes>hi)continue;
    // lettere in ordine di lettura, così lo stesso schema ha sempre lo stesso testo
    vector<int>name(K,-1);int nx=0;for(int i=0;i<V;i++)if(name[col[i]]<0)name[col[i]]=nx++;
    string s(N*N,'#'),b;for(int i=0;i<V;i++){int q=cellOf[i];if(isB[i]&&i>0&&twin[i]==i-1)b+=(b.empty()?" ":",")+to_string(q)+(char)('a'+name[col[i]]);else s[q]='a'+name[col[i]];}
    if(!seen.insert(s).second)continue;got++;printf("%lld %s%s\n",nodes,s.c_str(),b.c_str());fflush(stdout);
  }
  fprintf(stderr,"%d %d: %d schemi, %lld tentativi, %lld pieni\n",N,K,got,tries,full);
}
