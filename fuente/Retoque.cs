using System;
using System.Collections;
using System.Collections.Generic;
using System.Drawing;
using System.Linq;
using System.Threading.Tasks;
using System.Windows.Forms;
using D=System.Collections.Generic.Dictionary<string,object>;

// Volver a construir el pedido con campos permitidos. Nunca reenviar el JSON pegado.
public static class Retoque {
 static void Exigir(bool ok,string error){
  if(!ok)throw new Exception(error);
 }
 static double Numero(object x){
  Exigir(x is int||x is double||x is decimal,"Se esperaba un número.");
  double n=Convert.ToDouble(x);
  Exigir(Math.Abs(n)<=1000000,"Valor fuera de rango.");
  return n;
 }
 static double[] Par(object x){
  var p=x as IList;
  Exigir(p!=null&&p.Count==2,"Coordenada incompleta.");
  return new[]{Numero(p[0]),Numero(p[1])};
 }
 public static string Proponer(string json,Func<string,int,bool> confirmar,Func<string,string> enviar,Action<int> consumo=null){
  Exigir(json.Length<=120000,"La ficha es demasiado grande para el conector.");
  D ficha;
  try{ficha=Nube.Objeto(json);}catch{throw new Exception("Pegá la ficha obtenida en Modificar con IA.");}
  Exigir(ficha!=null&&ficha.ContainsKey("format")&&object.Equals(ficha["format"],"HilvanFicha1"),
   "Usá Copiar JSON en Modificar con IA. No pegues una edición completa.");
  Exigir(ficha.ContainsKey("unidad")&&object.Equals(ficha["unidad"],"mm"),"Definí la escala con Medir y copiá otra ficha.");
  string pedido=ficha.ContainsKey("pedido")?ficha["pedido"] as string:null;
  Exigir(!String.IsNullOrWhiteSpace(pedido)&&pedido.Length<=500,"Escribí el pedido en Hilván antes de copiar la ficha.");
  string referencia=ficha.ContainsKey("ref")?ficha["ref"] as string:null;
  Exigir(referencia!=null&&System.Text.RegularExpressions.Regex.IsMatch(referencia,@"^H[0-9a-f]{8}\z"),"Referencia de pieza inválida.");
  var raw=ficha.ContainsKey("vertices")?ficha["vertices"] as IList:null;
  Exigir(raw!=null&&raw.Count>=3&&raw.Count<=800,"Se requiere un contorno de 3 a 800 puntos.");
  var vertices=new List<object[]>();
  bool filas=ficha.ContainsKey("filas");
  Exigir(!filas||object.Equals(ficha["filas"],true),"Formato de filas inválido.");
  foreach(object item in raw){
   var v=item as D;
   if(filas){
    var fila=item as IList;
    Exigir(fila!=null&&fila.Count>=3&&fila.Count<=5,"Fila de vértice inválida.");
    v=new D{{"punto",fila[0]},{"xy",new[]{fila[1],fila[2]}}};
    if(fila.Count==4||(fila.Count==5&&fila[3]!=null))v["entrada"]=fila[3];
    if(fila.Count==5)v["salida"]=fila[4];
   }
   Exigir(v!=null&&v.ContainsKey("punto")&&object.Equals(v["punto"],vertices.Count+1)&&v.ContainsKey("xy"),"Revisá la numeración de los vértices.");
   var xy=Par(v["xy"]);
   // Numeración explícita incluso en piezas largas. No redondear ni omitir tiradores.
   var punto=new List<object>{vertices.Count+1,xy[0],xy[1]};
   if(v.ContainsKey("entrada")||v.ContainsKey("salida")){
    punto.Add(v.ContainsKey("entrada")?Par(v["entrada"]):null);
    if(v.ContainsKey("salida"))punto.Add(Par(v["salida"]));
   }
   vertices.Add(punto.ToArray());
  }
  if(!confirmar(pedido,vertices.Count))return null;
  var delta=new {type="number",minimum=-30,maximum=30};
  var cambio=new {type="object",additionalProperties=false,required=new[]{"punto","dx","dy"},
   properties=new {punto=new {type="integer",minimum=1,maximum=vertices.Count},dx=delta,dy=delta}};
  var campos=new D{{"nota",new {type="string"}},{"cambios",new {type="array",items=cambio,maxItems=24}}};
  var prompt="Solo lo pedido. Contorno cerrado en mm, X derecha, Y abajo. Filas [punto,x,y,entrada?,salida?]. Tiradores Bézier [x,y] absolutos, se mueven con su punto. Hasta 24 puntos distintos, distancia máxima 30 mm cada uno, sin cruces. No supongas otras piezas, márgenes, costuras ni calce. Si faltan datos o es inviable, cambios vacío y pregunta breve en nota. Si no, nota vacía. "+
    Nube.Json(new {pedido=pedido,vertices=vertices});
  int tokens=0;
  var respuesta=Nube.Consulta(enviar,"retoque",prompt,null,campos,ref tokens);
  if(consumo!=null&&tokens>0)consumo(tokens);
  Exigir(respuesta!=null&&respuesta.ContainsKey("cambios")&&respuesta.ContainsKey("nota")&&respuesta["nota"] is string,"Respuesta incompleta.");
  var lista=respuesta["cambios"] as IList;
  var nota=(string)respuesta["nota"];
  Exigir(lista!=null&&lista.Count>0&&lista.Count<=24&&String.IsNullOrWhiteSpace(nota),
    String.IsNullOrWhiteSpace(nota)?"Sin propuesta válida. Revisá el pedido.":"Revisá el pedido. "+nota);
  var vistos=new HashSet<int>();
  var cambios=new List<object>();
  foreach(object item in lista){
   var v=item as D;
   Exigir(v!=null&&v.Count==3&&v.ContainsKey("punto")&&v["punto"] is int&&v.ContainsKey("dx")&&v.ContainsKey("dy"),"Cambio incompleto.");
   int punto=(int)v["punto"];double dx=Numero(v["dx"]),dy=Numero(v["dy"]);
   Exigir(punto>=1&&punto<=vertices.Count&&vistos.Add(punto)&&dx*dx+dy*dy>0&&dx*dx+dy*dy<=900,"Revisá los puntos y el límite de 30 mm.");
   cambios.Add(new {punto=punto,dx=dx,dy=dy});
  }
  return Nube.Json(new {format="HilvanCambios1",@ref=referencia,unidad="mm",cambios=cambios});
 }
}

public class VentanaRetoque:Form {
 public VentanaRetoque(string clave){
  Text="Hilván · Modificar con IA";StartPosition=FormStartPosition.CenterParent;
  FormBorderStyle=FormBorderStyle.FixedDialog;MaximizeBox=false;MinimizeBox=false;
  Font=new Font("Segoe UI",10);BackColor=Color.White;ClientSize=new Size(524,470);
  var titulo=new Label{Left=20,Top=16,Width=480,Height=48,Text="Pegá el JSON de Modificar con IA con tu pedido en mm. Solo se enviarán el pedido y las coordenadas de una pieza."};
  var entrada=new TextBox{Left=20,Top=70,Width=484,Height=105,Multiline=true,ScrollBars=ScrollBars.Vertical,MaxLength=120000};
  var pedir=new Button{Left=20,Top=185,Width=484,Height=39,Text="Preparar consulta a OpenAI · 1 consulta paga",BackColor=Color.FromArgb(81,69,200),ForeColor=Color.White,FlatStyle=FlatStyle.Flat};
  var aviso=new Label{Left=20,Top=235,Width=484,Height=60,Text="Usá solo geometría autorizada. Revisá el pedido antes de confirmar."};
  var salida=new TextBox{Left=20,Top=298,Width=484,Height=99,ReadOnly=true,Multiline=true,ScrollBars=ScrollBars.Vertical};
  var copiar=new Button{Left=20,Top=410,Width=484,Height=38,Text="Copiar propuesta",Enabled=false};
  Controls.AddRange(new Control[]{titulo,entrada,pedir,aviso,salida,copiar});
  entrada.TextChanged+=(s,e)=>{salida.Clear();copiar.Enabled=false;};
  copiar.Click+=(s,e)=>{
   try{Clipboard.SetText(salida.Text);aviso.Text="Propuesta copiada. En Hilván elegí Modificar con IA → Respuesta y pegala con Ctrl + V.";}
   catch{salida.Focus();salida.SelectAll();aviso.Text="Presioná Ctrl + C para copiar la propuesta seleccionada.";}
  };
  pedir.Click+=async(s,e)=>{
   var json=entrada.Text;
   pedir.Enabled=entrada.Enabled=copiar.Enabled=ControlBox=false;salida.Clear();
   try{
    Func<string,int,bool> confirmar=(texto,n)=>(bool)Invoke((Func<bool>)(()=>{
     var ok=MessageBox.Show(this,"¿Enviar el pedido y las coordenadas de "+n+" puntos a OpenAI en una consulta paga?\n\n"+texto,"Revisar envío",MessageBoxButtons.YesNo,MessageBoxIcon.Question,MessageBoxDefaultButton.Button2)==DialogResult.Yes;
     aviso.Text=ok?"Esperando la propuesta…":"No se envió la ficha.";return ok;
    }));
    int usados=0;
    string result=await Task.Run(()=>Retoque.Proponer(json,confirmar,body=>Nube.Consultar(clave,body),n=>usados=n));
    if(result!=null){salida.Text=result;copiar.Enabled=true;aviso.Text=(usados>0?usados+" tokens · ":"")+"Copiá el resultado y revisalo en la mesa antes de aplicarlo.";}
   }catch(Exception ex){aviso.Text=ex.Message;}
   finally{pedir.Enabled=entrada.Enabled=ControlBox=true;}
  };
 }
}
