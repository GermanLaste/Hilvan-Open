using System;
using System.IO;
using System.Drawing;
using System.Windows.Forms;
using D=System.Collections.Generic.Dictionary<string,object>;
class Test {
 public static string Resp(object val){return Nube.Json(new {status="completed",output=new[]{new {type="message",content=new[]{new {type="output_text",text=Nube.Json(val)}}}},usage=new {total_tokens=50}});}
 public static int n;
 static string Pieza(string label,params int[] xy){
  string data="0\nLWPOLYLINE\n8\n"+label+"\n90\n"+(xy.Length/2)+"\n70\n1\n";
  for(int i=0;i<xy.Length;i+=2)data+="10\n"+xy[i]+"\n20\n"+xy[i+1]+"\n";
  return data;
 }
 static string Fake(string body){
 n++;var obj=Nube.Objeto(body);
 if((bool)obj["store"]||body.Contains("data:image/")!=(n==1))throw new Exception("Envío incorrecto");
 if(n==1)return Resp(new {supported=true,view="frente",fit=48,shoulder=29,length=66,sleeve=32,neck=37,hem=3,yoke=100});
 if(n!=2||!body.Contains("fit")||body.Contains("\"yoke\\\":100")||!body.Contains("advice"))throw new Exception("Validación");
 return Resp(new {@base=1,reason="Prueba OK",advice="Simulado"});
 }
 [STAThread] static void Main(string[] args){
 string sheet=Nube.Json(new {format="HilvanFicha1",unidad="mm",@ref="H1234abcd",pedido="Alargar 5 mm",photo="PRIVADA",nombre="PRIVADO",
  vertices=new[]{new {punto=1,xy=new[]{0,0}},new {punto=2,xy=new[]{80,0}},new {punto=3,xy=new[]{80,40}},new {punto=4,xy=new[]{0,40}}}});
 int calls=0;
 Func<string,string> fakeEdit=body=>{
  calls++;
  if(body.Contains("PRIVAD")||body.Contains("H1234abcd")||body.Contains("input_image")||!body.Contains("Alargar 5 mm")||(bool)Nube.Objeto(body)["store"])throw new Exception("Envío de ficha incorrecto");
  return Resp(new {nota="",cambios=new[]{new {punto=3,dx=0,dy=5},new {punto=4,dx=0,dy=5}}});
 };
 if(Retoque.Proponer(sheet,(p,v)=>false,fakeEdit)!=null||calls!=0)throw new Exception("Cancelación incorrecta");
 foreach(string bad in new[]{sheet.Replace("HilvanFicha1","HilvanDXF1"),sheet.Replace("\"mm\"","\"u\""),sheet.Replace("Alargar 5 mm","")}){
  bool blocked=false;try{Retoque.Proponer(bad,(p,v)=>true,fakeEdit);}catch{blocked=true;}
  if(!blocked||calls!=0)throw new Exception("Se envió una ficha inválida");
 }
 int tokens=0;
 var edit=Nube.Objeto(Retoque.Proponer(sheet,(p,v)=>v==4&&p=="Alargar 5 mm",fakeEdit,n=>tokens=n));
 if(calls!=1||(string)edit["ref"]!="H1234abcd"||(string)edit["format"]!="HilvanCambios1")throw new Exception("Respuesta inválida");
 if(tokens!=50)throw new Exception("Falta el consumo del retoque");
 string curved=sheet.Replace("\"xy\":[0,0]","\"xy\":[0,0],\"salida\":[1,-2]").Replace("\"xy\":[80,0]","\"xy\":[80,0],\"entrada\":[78.25,-2]");
 string original=null;
 Retoque.Proponer(curved,(p,v)=>true,body=>{
  original=body;
  if(!body.Contains("[[1,0,0,null,[1,-2]],[2,80,0,[78.25,-2]],[3,80,40],[4,0,40]]"))throw new Exception("Tiradores o numeración perdidos");
  return fakeEdit(body);
 });
 var compact=Nube.Objeto(curved);
 compact["filas"]=true;
 compact["vertices"]=new object[]{new object[]{1,0,0,null,new[]{1,-2}},new object[]{2,80,0,new[]{78.25,-2}},new[]{3,80,40},new[]{4,0,40}};
 var rows=Nube.Json(compact);
 Retoque.Proponer(rows,(p,v)=>true,body=>{
  if(body!=original)throw new Exception("Cambió el pedido con filas");
  return fakeEdit(body);
 });
 foreach(string invalid in new[]{"[3,80]","[2,80,40]","[3,80,40,null]","[3,80,40,[2]]","[3,80,40,null,[1,2],3]","[3,80,40,null,[1,\"PRIVADO\"]]"}){
  int before=calls;
  bool blocked=false;try{Retoque.Proponer(rows.Replace("[3,80,40]",invalid),(p,v)=>true,fakeEdit);}catch{blocked=true;}
  if(!blocked||calls!=before)throw new Exception("Fila inválida aceptada");
 }
 foreach(var reply in new[]{Resp(new {nota="",cambios=new[]{new {punto=3,dx=24,dy=24}}}),Resp(new {nota="¿Qué borde?",cambios=new object[0]})}){
  bool blocked=false;try{Retoque.Proponer(sheet,(p,v)=>true,x=>reply);}catch{blocked=true;}
  if(!blocked)throw new Exception("Cambio dudoso");
 }
 Console.WriteLine("OK retoque IA · confirmación, privacidad y respuesta simulada");
 Nube.Verificar("prueba",(k,b)=>{if(k!="prueba"||b!=null)throw new Exception("Comprobación incorrecta");return Nube.Json(new {id=Nube.Modelo});});
 bool denied=false;try{Nube.Verificar("prueba",(k,b)=>"{}");}catch{denied=true;}
 if(!denied)throw new Exception("Acceso inválido");
 string path=args[0];using(var b=new Bitmap(1200,1500)){b.Save(path+"\\prueba.png");}
 var photo=Nube.Foto(path+"\\prueba.png");
 foreach(bool extra in new[]{false,true}){
 n=0;string result=Nube.Generar(photo,Fake,extra,Console.WriteLine);
 if(n!=(extra?2:1)||result.Contains("/*RESULT*/null"))throw new Exception("Flujo");
 if(!extra)File.WriteAllText(path+"\\resultado.html",result);
 }
 n=0;
 var fallback=Nube.Generar(photo,x=>n==0?Fake(x):Resp(new {error=true}),true,Console.WriteLine);
 if(fallback!=File.ReadAllText(path+"\\resultado.html"))throw new Exception("Se perdió la lectura tras una revisión fallida");
 string basePath=Path.Combine(path,"base.json");
 File.WriteAllText(basePath,Nube.Json(new {format="HilvanBase1",name="PrivadaQA",legacy=false,@params=new {fit=50,shoulder=38,length=49,sleeve=25,neck=28,hem=5,yoke=0},ops=new {},mm=2}));
 var lote=Nube.Bases(new[]{basePath});n=0;
 string local=Nube.Generar(photo,x=>{if(x.Contains("PrivadaQA")||x.Contains("HilvanBase1"))throw new Exception("Datos locales en consulta");return Fake(x);},true,Console.WriteLine,lote);
 if(n!=1||local.Contains("/*RESULT*/null"))throw new Exception("Flujo local");
 File.WriteAllText(path+"\\propias.html",local);
 string dxfPath=Path.Combine(path,"LocalQA.dxf");
 File.WriteAllText(dxfPath,"0\nSECTION\n2\nHEADER\n9\n$INSUNITS\n70\n4\n0\nENDSEC\n0\nSECTION\n2\nENTITIES\n"+
  Pieza("Delantero",-90,680,0,615,90,680,230,640,260,450,260,0,-260,0,-260,450,-230,640)+
  Pieza("Espalda",510,680,600,661,690,680,830,640,860,450,860,0,340,0,340,450,370,640)+
  Pieza("Manga",900,90,1050,200,1200,90,1180,0,920,0)+"0\nENDSEC\n0\nEOF\n");
 var dxfs=Nube.Bases(new[]{dxfPath});n=0;
 string entrega=Nube.Generar(photo,x=>{
  if(x.Contains("LocalQA")||x.Contains("HilvanDxfSource1")||x.Contains("LWPOLYLINE"))throw new Exception("DXF en consulta");
  return Fake(x);
 },false,Console.WriteLine,dxfs);
 if(n!=1)throw new Exception("Consultas DXF");
 File.WriteAllText(path+"\\dxf.html",entrega);
 bool mixed=false;try{Nube.Bases(new[]{dxfPath,basePath});}catch(Exception){mixed=true;}
 if(!mixed)throw new Exception("Lote mezclado");
 n=0;bool rejected=false;try{Nube.Generar(photo,x=>Resp(new {supported=false}),false,Console.WriteLine);}catch(Exception){rejected=true;}
 if(!rejected)throw new Exception("Fallo en filtro");
 foreach(var input in new object[]{new {supported=true,view="frente",fit=48,shoulder=29,length=66,sleeve=32,neck=37,hem=3,yoke=60},new {supported=true,view="frente",fit=48,shoulder=29,length=66,sleeve=32,neck=37,hem=3,yoke=0,extra="x"}}){
 n=0;rejected=false;
 try{Nube.Generar(photo,x=>{n++;return Resp(input);},false,x=>{});}catch{rejected=true;}
 if(!rejected||n!=1)throw new Exception("Validación tardía");}
 Application.EnableVisualStyles();using(var f=new Inicio()){f.ShowInTaskbar=false;f.StartPosition=FormStartPosition.Manual;f.Location=new Point(-5000,-5000);f.Show();Application.DoEvents();using(var b=new Bitmap(f.Width,f.Height)){f.DrawToBitmap(b,new Rectangle(0,0,b.Width,b.Height));b.Save(path+"\\form.png");}f.Close();}
 Console.WriteLine("OK conector, sin red");
 }
}
