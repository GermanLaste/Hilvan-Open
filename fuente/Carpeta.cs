// Iniciador para Windows. Ninguna conexión de red ni índice permanente.
using System;
using System.IO;
using System.Text;
using System.Diagnostics;
using System.Threading;
using System.Text.RegularExpressions;

public static class HilvanCarpeta {
 const int MaxFiles=1500, MaxBytes=128*1024*1024;
 const string Marker="<script type=\"text/plain\" id=\"lotBoot\">";
 static string Plantilla(string root){
  var src=Path.Combine(root,"fuente");
  var path=Path.Combine(src,"plantilla.html");
  if(!File.Exists(path))return File.ReadAllText(Path.Combine(root,"Hilvan.html"));
  var html=File.ReadAllText(path).Replace("<link rel=\"stylesheet\" href=\"mesa.css\">",
    "<style>"+File.ReadAllText(Path.Combine(src,"mesa.css"))+"</style>");
  return Regex.Replace(html,"<script src=\"([a-z-]+\\.js)\"></script>",m=>
    "<script>"+File.ReadAllText(Path.Combine(src,m.Groups[1].Value))+"</script>");
 }
 sealed class Lote {
  public string Carpeta;
  public StreamWriter Salida;
  public int Cantidad,Bytes,Directorios;
  public bool Limite;
  void Fila(string file,string data){
   var rel=file.Substring(Carpeta.Length).TrimStart('\\').Replace('\\','/');
   Salida.Write(Convert.ToBase64String(Encoding.UTF8.GetBytes(rel)));
   Salida.Write(':');Salida.WriteLine(data);
  }
  public void Leer(string dir){
   if(++Directorios>5000){Limite=true;return;}
   try{
    if((File.GetAttributes(dir)&FileAttributes.ReparsePoint)!=0){Fila(dir,"!enlace");return;}
    string[] paths=Directory.GetFileSystemEntries(dir);
    Array.Sort(paths,StringComparer.OrdinalIgnoreCase);
    foreach(string path in paths){
     if(Limite)return;
     try{
      var attr=File.GetAttributes(path);
      if((attr&FileAttributes.ReparsePoint)!=0){Fila(path,"!enlace");continue;}
      if((attr&FileAttributes.Directory)!=0){Leer(path);continue;}
      if(!String.Equals(Path.GetExtension(path),".ads",StringComparison.OrdinalIgnoreCase))continue;
      if(++Cantidad>MaxFiles){Limite=true;return;}
      using(var input=new FileStream(path,FileMode.Open,FileAccess.Read,FileShare.Read)){
       if(input.Length<1||input.Length>2097152){Fila(path,"!tamaño");continue;}
       if(Bytes+input.Length>MaxBytes){Limite=true;return;}
       var raw=new BinaryReader(input).ReadBytes((int)input.Length);
       if(raw.Length!=input.Length){Fila(path,"!incompleto");continue;}
       Bytes+=raw.Length;
       Fila(path,Convert.ToBase64String(raw));
      }
     }catch(UnauthorizedAccessException){Fila(path,"!acceso");}
      catch(IOException){Fila(path,"!lectura");}
     }
   }catch(UnauthorizedAccessException){Fila(dir,"!acceso");}
    catch(IOException){Fila(dir,"!lectura");}
  }
 }
 public static FileStream Preparar(string root){
  root=Path.GetFullPath(root);
  var folder=Path.Combine(root,"Agregar moldes");
  var html=Plantilla(root);
  int pos=html.IndexOf(Marker+"</script>",StringComparison.Ordinal);
  if(pos<0)throw new InvalidDataException("Revisá la versión de la mesa y el iniciador.");
  pos+=Marker.Length;
  var file=Path.Combine(Path.GetTempPath(),"Hilvan-"+Guid.NewGuid().ToString("N")+".html");
  var stream=new FileStream(file,FileMode.CreateNew,FileAccess.Write,FileShare.Read,65536,FileOptions.DeleteOnClose);
  try{
   using(var writer=new StreamWriter(stream,new UTF8Encoding(false),65536,true)){
    writer.Write(html.Substring(0,pos));
    writer.WriteLine("HilvanCarpeta1");
    if(Directory.Exists(folder)){
     var lot=new Lote{Carpeta=folder,Salida=writer};
     lot.Leer(folder);
     if(lot.Limite)writer.WriteLine("!limite");
    }else writer.WriteLine("!carpeta");
    writer.Write(html.Substring(pos));
   }
   return stream;
  }catch{stream.Dispose();throw;}
 }
 public static void Abrir(string root){
  using(var page=Preparar(root)){
   Process.Start(new ProcessStartInfo(page.Name){UseShellExecute=true});
   // Windows elimina la página incluso si se interrumpe el iniciador.
   Thread.Sleep(90000);
  }
 }
}
