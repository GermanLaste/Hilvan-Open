// SPDX-License-Identifier: MPL-2.0
// Ventana opcional. Solo la mesa local puede pedir inferencia, por entrada estándar.
using System;
using System.Diagnostics;
using System.IO;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;
using System.Threading.Tasks;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

class MesaSAM : Form {
 readonly string folder, python, weights, worker, html;
 readonly WebView2 view = new WebView2();
 readonly SemaphoreSlim turn = new SemaphoreSlim(1, 1);
 Process process;
 bool closing, checking, discard;
 int waiting;
 protected CoreWebView2 Browser { get { return view.CoreWebView2; } }

 public MesaSAM(string root) {
  folder = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Hilvan", "SAM2");
  python = Path.Combine(folder, @"venv\Scripts\python.exe");
  weights = Path.Combine(folder, "sam2.1_hiera_tiny.pt");
  worker = Path.Combine(folder, "mesa", "en_memoria.py");
  root = Path.GetFullPath(root);
  html = Path.Combine(root, "Hilvan.html");
  if(!File.Exists(html)) html = Path.Combine(root, "fuente", "plantilla.html");
  if(!File.Exists(html) || new Uri(html).IsUnc) throw new IOException("Abrí la carpeta local de Hilván.");
  Text = "Hilván · SAM 2 local";
  Width = 1250; Height = 810;
  view.Dock = DockStyle.Fill;
  Controls.Add(view);
 }

 bool IsDesk(string address) {
  Uri uri;
  return Uri.TryCreate(address, UriKind.Absolute, out uri) && uri.IsFile && !uri.IsUnc &&
   string.Equals(uri.LocalPath, html, StringComparison.OrdinalIgnoreCase);
 }

 protected async Task OpenDesk() {
  var env = await CoreWebView2Environment.CreateAsync(null, Path.Combine(folder, "perfil"));
  await view.EnsureCoreWebView2Async(env);
  Browser.Settings.AreHostObjectsAllowed = false;
  Browser.NavigationStarting += (s,e) => { if(!IsDesk(e.Uri)) e.Cancel = true; };
  Browser.FrameNavigationStarting += (s,e) => { e.Cancel = true; };
  Browser.NewWindowRequested += (s,e) => {
   e.Handled = true;
   Uri link;
   if(e.IsUserInitiated && Uri.TryCreate(e.Uri, UriKind.Absolute, out link) && link.Scheme == "https")
    Process.Start(new ProcessStartInfo(link.AbsoluteUri) { UseShellExecute = true });
  };
  bool installed = File.Exists(python) && File.Exists(worker) && File.Exists(weights);
  if(installed) Browser.WebMessageReceived += OnMessage;
  else Text = "Hilván · Sin SAM 2";
  Browser.Navigate(new Uri(html).AbsoluteUri + (installed ? "#hilvan-sam2" : ""));
 }

 Process StartWorker() {
  var info = new ProcessStartInfo(python, "-I -B -u \"" + worker + "\" \"" + weights + "\" --device auto") {
   UseShellExecute = false, CreateNoWindow = true, WorkingDirectory = folder,
   RedirectStandardInput = true, RedirectStandardOutput = true, RedirectStandardError = true,
   StandardOutputEncoding = Encoding.UTF8
  };
  var child = Process.Start(info);
  child.ErrorDataReceived += (s,e) => { }; // Vaciar diagnósticos sin registrar datos de la foto.
  child.BeginErrorReadLine();
  return child;
 }

 static string Exchange(Process child, string json) {
  // Escribir UTF-8 sin BOM. Una sola línea por solicitud y respuesta.
  var bytes = Encoding.UTF8.GetBytes(json + "\n");
  child.StandardInput.BaseStream.Write(bytes, 0, bytes.Length);
  child.StandardInput.BaseStream.Flush();
  string result = child.StandardOutput.ReadLine();
  if(string.IsNullOrEmpty(result) || result.Length > 65536) throw new IOException();
  return result;
 }

 void StopWorker() {
  var child = process;
  process = null;
  if(child == null) return;
  try { child.StandardInput.Close(); } catch(IOException) {}
  child.Dispose();
 }

 async void OnMessage(object sender, CoreWebView2WebMessageReceivedEventArgs e) {
  if(closing || !IsDesk(e.Source) || !IsDesk(Browser.Source)) return;
  string json = e.WebMessageAsJson;
  if(json.Length > 106732260 || json.IndexOfAny(new[]{'\r','\n'}) >= 0) return;
  var id = Regex.Match(json, "\"id\"\\s*:\\s*\"([0-9a-f]{32})\"");
  if(!id.Success) return;
  string failure = "{\"id\":\""+id.Groups[1].Value+"\",\"error\":\"SAM 2\"}";
  if(waiting >= 2) { Browser.PostWebMessageAsJson(failure); return; }
  waiting++;
  await turn.WaitAsync();
  try {
   if(closing) return;
   string response;
   try {
    if(process == null || process.HasExited) {
     StopWorker();
     process = StartWorker();
    }
    var current = process;
    var job = Task.Run(() => Exchange(current, json));
    if(await Task.WhenAny(job, Task.Delay(85000)) != job) throw new TimeoutException();
    response = await job;
   } catch(Exception) { StopWorker(); response = failure; }
   if(!closing && IsDesk(Browser.Source)) Browser.PostWebMessageAsJson(response);
  } finally { waiting--; turn.Release(); }
 }

 protected override async void OnFormClosing(FormClosingEventArgs e) {
  base.OnFormClosing(e);
  if(e.Cancel || discard || Browser == null || e.CloseReason != CloseReason.UserClosing) return;
  // El cierre de la ventana nativa no pasa por el aviso beforeunload del navegador.
  e.Cancel = true;
  if(checking) return;
  checking = true;
  try {
   bool dirty = await Browser.ExecuteScriptAsync("typeof dirty === 'boolean' && dirty") == "true";
   if(dirty && MessageBox.Show(this, "Hay cambios sin guardar. ¿Cerrar y descartarlos?", "Hilván",
      MessageBoxButtons.YesNo, MessageBoxIcon.Warning, MessageBoxDefaultButton.Button2) != DialogResult.Yes) return;
  } catch(Exception) {
   if(MessageBox.Show(this, "No se pudo verificar el guardado. ¿Cerrar igual?", "Hilván",
      MessageBoxButtons.YesNo, MessageBoxIcon.Warning, MessageBoxDefaultButton.Button2) != DialogResult.Yes) return;
  } finally { checking = false; }
  discard = true;
  BeginInvoke(new Action(Close));
 }

 protected override void OnFormClosed(FormClosedEventArgs e) {
  closing = true; StopWorker(); base.OnFormClosed(e);
 }
 [STAThread]
 static void Main(string[] args) {
  Application.EnableVisualStyles();
  try {
   var form = new MesaSAM(args[0]);
   form.WindowState = FormWindowState.Maximized;
   form.Shown += async (s,e) => {
    try { await form.OpenDesk(); }
    catch(Exception) {
     MessageBox.Show("No se pudo abrir la mesa integrada. Revisá WebView2 o usá el HTML común.", "Hilván");
     form.Close();
    }
   };
   Application.Run(form);
  } catch(Exception) { MessageBox.Show("Iniciá Hilván desde la carpeta del proyecto.", "Hilván"); }
 }
}
