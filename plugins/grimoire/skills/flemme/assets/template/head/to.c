// helpers in C: triangles into a picture, noise and cells in space
#include <math.h>
#include <stdint.h>
// in: tri[n][3][2+k]; out: o[H][W][k], a[H][W]. deep=1: the first attribute is the height, the highest wins
void to(const float*t,int n,int k,float*o,unsigned char*a,int W,int H,int deep){int s=2+k;for(int i=0;i<n;i++){const float*A=t+(long)i*3*s,*B=A+s,*C=B+s;float d=(B[0]-A[0])*(C[1]-A[1])-(C[0]-A[0])*(B[1]-A[1]);if(fabsf(d)<1e-9f)continue;
 int x0=floorf(fminf(A[0],fminf(B[0],C[0]))-1),x1=ceilf(fmaxf(A[0],fmaxf(B[0],C[0]))+1),y0=floorf(fminf(A[1],fminf(B[1],C[1]))-1),y1=ceilf(fmaxf(A[1],fmaxf(B[1],C[1]))+1);if(x0<0)x0=0;if(y0<0)y0=0;if(x1>=W)x1=W-1;if(y1>=H)y1=H-1;
 for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++){float px=x+.5f,py=y+.5f,b=((px-A[0])*(C[1]-A[1])-(C[0]-A[0])*(py-A[1]))/d,c=((B[0]-A[0])*(py-A[1])-(px-A[0])*(B[1]-A[1]))/d,w=1-b-c;const float e=-.002f;if(w<e||b<e||c<e)continue;long q=y*(long)W+x;float*p=o+q*k,z=w*A[2]+b*B[2]+c*C[2];if(deep&&a[q]&&p[0]>z)continue;for(int j=0;j<k;j++)p[j]=w*A[2+j]+b*B[2+j]+c*C[2+j];a[q]=1;}}}
static inline uint32_t h3(int x,int y,int z,uint32_t s){uint32_t h=x*374761393u+y*668265263u+z*2147483647u*3u+s*1274126177u;h=(h^(h>>13))*1274126177u;h^=h>>16;h*=2246822519u;return h^(h>>13);}
static inline float gr(uint32_t h,float x,float y,float z){h&=15;float u=h<8?x:y,v=h<4?y:(h==12||h==14?x:z);return((h&1)?-u:u)+((h&2)?-v:v);}
static inline float f5(float t){return t*t*t*(t*(t*6-15)+10);}
void perlin(const float*P,long n,float f,int seed,float*o){
#pragma omp parallel for num_threads(8)
 for(long i=0;i<n;i++){float x=P[i*3]*f,y=P[i*3+1]*f,z=P[i*3+2]*f;int X=floorf(x),Y=floorf(y),Z=floorf(z);x-=X;y-=Y;z-=Z;float u=f5(x),v=f5(y),w=f5(z),r[2][2];for(int a=0;a<2;a++)for(int b=0;b<2;b++){float p=gr(h3(X,Y+a,Z+b,seed),x,y-a,z-b),q=gr(h3(X+1,Y+a,Z+b,seed),x-1,y-a,z-b);r[b][a]=p+(q-p)*u;}float p=r[0][0]+(r[0][1]-r[0][0])*v,q=r[1][0]+(r[1][1]-r[1][0])*v;o[i]=p+(q-p)*w;}}
// nearest and second nearest point, and a number belonging to the nearest; f may differ from place to place through F (or 0)
void cells(const float*P,long n,float f,int seed,float*o){
#pragma omp parallel for num_threads(8)
 for(long i=0;i<n;i++){float x=P[i*3]*f,y=P[i*3+1]*f,z=P[i*3+2]*f;int X=floorf(x),Y=floorf(y),Z=floorf(z);float d1=9,d2=9,id=0;for(int a=-1;a<2;a++)for(int b=-1;b<2;b++)for(int c=-1;c<2;c++){uint32_t h=h3(X+a,Y+b,Z+c,seed);float q=X+a+.1f+.8f*(h&1023)/1023.f-x,r=Y+b+.1f+.8f*((h>>10)&1023)/1023.f-y,s=Z+c+.1f+.8f*((h>>20)&1023)/1023.f-z,d=q*q+r*r+s*s;if(d<d1){d2=d1;d1=d;id=(h3(X+a,Y+b,Z+c,seed+77)&0xffff)/65535.f;}else if(d<d2)d2=d;}o[i*3]=sqrtf(d1);o[i*3+1]=sqrtf(d2);o[i*3+2]=id;}}
