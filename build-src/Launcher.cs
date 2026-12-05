using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Text;
using System.Threading;
using System.Windows.Forms;

namespace NeonBastionTDLauncher
{
    static class Program
    {
        private static volatile bool _running = true;
        private static TcpListener _listener;
        private static string _resourceDir;
        private static string _gameUrl;

        [STAThread]
        static void Main()
        {
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);

            string baseDir = AppDomain.CurrentDomain.BaseDirectory;
            string candidateRes = Path.Combine(baseDir, "resources");
            _resourceDir = Directory.Exists(candidateRes) ? Path.GetFullPath(candidateRes) : Path.GetFullPath(baseDir);

            if (!File.Exists(Path.Combine(_resourceDir, "index.html")))
            {
                MessageBox.Show(
                    "게임 리소스 파일(resources\\index.html)을 찾을 수 없습니다.\n압축을 모두 푼 뒤 실행해 주세요.",
                    "네온 바스티온 TD",
                    MessageBoxButtons.OK,
                    MessageBoxIcon.Error
                );
                return;
            }

            try
            {
                _listener = new TcpListener(IPAddress.Loopback, 0);
                _listener.Start();
                int port = ((IPEndPoint)_listener.LocalEndpoint).Port;
                _gameUrl = string.Format("http://127.0.0.1:{0}/index.html", port);

                Thread serverThread = new Thread(ServeLoop);
                serverThread.IsBackground = true;
                serverThread.Start();

                LaunchBrowser(_gameUrl);
                Application.Run(new LauncherForm());
            }
            catch (Exception ex)
            {
                MessageBox.Show(
                    "게임을 시작하는 중 오류가 발생했습니다:\n" + ex.Message,
                    "네온 바스티온 TD",
                    MessageBoxButtons.OK,
                    MessageBoxIcon.Error
                );
            }
            finally
            {
                _running = false;
                if (_listener != null)
                {
                    try { _listener.Stop(); } catch { }
                }
            }
        }

        private static void LaunchBrowser(string url)
        {
            string[] edgePaths = new string[]
            {
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86), "Microsoft\\Edge\\Application\\msedge.exe"),
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), "Microsoft\\Edge\\Application\\msedge.exe")
            };

            foreach (string edge in edgePaths)
            {
                if (File.Exists(edge))
                {
                    Process.Start(edge, string.Format("--app=\"{0}\" --window-size=1360,860", url));
                    return;
                }
            }

            string[] chromePaths = new string[]
            {
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), "Google\\Chrome\\Application\\chrome.exe"),
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86), "Google\\Chrome\\Application\\chrome.exe"),
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Google\\Chrome\\Application\\chrome.exe")
            };

            foreach (string chrome in chromePaths)
            {
                if (File.Exists(chrome))
                {
                    Process.Start(chrome, string.Format("--app=\"{0}\" --window-size=1360,860", url));
                    return;
                }
            }

            Process.Start(url);
        }

        private static void ServeLoop()
        {
            while (_running)
            {
                try
                {
                    TcpClient client = _listener.AcceptTcpClient();
                    ThreadPool.QueueUserWorkItem(HandleClient, client);
                }
                catch
                {
                    if (!_running) break;
                }
            }
        }

        private static void HandleClient(object state)
        {
            TcpClient client = (TcpClient)state;
            try
            {
                using (client)
                using (NetworkStream stream = client.GetStream())
                {
                    byte[] buffer = new byte[4096];
                    int read = stream.Read(buffer, 0, buffer.Length);
                    if (read <= 0) return;

                    string requestText = Encoding.ASCII.GetString(buffer, 0, read);
                    string[] lines = requestText.Split(new string[] { "\r\n", "\n" }, StringSplitOptions.None);
                    if (lines.Length == 0) return;

                    string[] parts = lines[0].Split(' ');
                    if (parts.Length < 2) return;

                    string rawPath = Uri.UnescapeDataString(parts[1].Split('?')[0]);
                    if (rawPath == "/" || string.IsNullOrEmpty(rawPath)) rawPath = "/index.html";
                    string relPath = rawPath.TrimStart('/').Replace('/', Path.DirectorySeparatorChar);
                    string fullPath = Path.GetFullPath(Path.Combine(_resourceDir, relPath));

                    if (!fullPath.StartsWith(_resourceDir, StringComparison.OrdinalIgnoreCase) || !File.Exists(fullPath))
                    {
                        byte[] notFound = Encoding.UTF8.GetBytes("HTTP/1.1 404 Not Found\r\nContent-Length: 9\r\nConnection: close\r\n\r\nNot Found");
                        stream.Write(notFound, 0, notFound.Length);
                        return;
                    }

                    byte[] body = File.ReadAllBytes(fullPath);
                    string mime = GetMimeType(Path.GetExtension(fullPath));
                    string header = string.Format(
                        "HTTP/1.1 200 OK\r\nContent-Type: {0}\r\nContent-Length: {1}\r\nCache-Control: no-cache\r\nConnection: close\r\n\r\n",
                        mime,
                        body.Length
                    );
                    byte[] headerBytes = Encoding.ASCII.GetBytes(header);
                    stream.Write(headerBytes, 0, headerBytes.Length);
                    stream.Write(body, 0, body.Length);
                }
            }
            catch
            {
                // Ignore client disconnect errors
            }
        }

        private static string GetMimeType(string ext)
        {
            if (string.IsNullOrEmpty(ext)) return "application/octet-stream";
            switch (ext.ToLowerInvariant())
            {
                case ".html": return "text/html; charset=utf-8";
                case ".css": return "text/css; charset=utf-8";
                case ".js": return "application/javascript; charset=utf-8";
                case ".json": return "application/json; charset=utf-8";
                case ".png": return "image/png";
                case ".jpg":
                case ".jpeg": return "image/jpeg";
                case ".svg": return "image/svg+xml";
                case ".ico": return "image/x-icon";
                default: return "application/octet-stream";
            }
        }

        private class LauncherForm : Form
        {
            public LauncherForm()
            {
                Text = "네온 바스티온 TD";
                ClientSize = new Size(340, 155);
                FormBorderStyle = FormBorderStyle.FixedSingle;
                MaximizeBox = false;
                StartPosition = FormStartPosition.CenterScreen;
                BackColor = Color.FromArgb(11, 17, 34);
                ForeColor = Color.FromArgb(248, 250, 252);

                Label title = new Label();
                title.Text = "네온 바스티온 TD 실행 중";
                title.Font = new Font("Malgun Gothic", 11.5f, FontStyle.Bold);
                title.AutoSize = false;
                title.Size = new Size(300, 28);
                title.Location = new Point(20, 18);

                Label desc = new Label();
                desc.Text = "게임 창을 닫았거나 다시 열려면 아래 버튼을 누르세요.\n이 창을 닫으면 로컬 게임 서버가 종료됩니다.";
                desc.Font = new Font("Malgun Gothic", 8.5f, FontStyle.Regular);
                desc.ForeColor = Color.FromArgb(148, 163, 184);
                desc.AutoSize = false;
                desc.Size = new Size(300, 38);
                desc.Location = new Point(20, 50);

                Button reopenBtn = new Button();
                reopenBtn.Text = "게임 창 다시 열기";
                reopenBtn.Size = new Size(145, 36);
                reopenBtn.Location = new Point(20, 100);
                reopenBtn.FlatStyle = FlatStyle.Flat;
                reopenBtn.BackColor = Color.FromArgb(56, 189, 248);
                reopenBtn.ForeColor = Color.FromArgb(6, 12, 24);
                reopenBtn.Font = new Font("Malgun Gothic", 9f, FontStyle.Bold);
                reopenBtn.Click += delegate { LaunchBrowser(_gameUrl); };

                Button exitBtn = new Button();
                exitBtn.Text = "종료";
                exitBtn.Size = new Size(145, 36);
                exitBtn.Location = new Point(175, 100);
                exitBtn.FlatStyle = FlatStyle.Flat;
                exitBtn.BackColor = Color.FromArgb(30, 41, 59);
                exitBtn.ForeColor = Color.FromArgb(248, 250, 252);
                exitBtn.Font = new Font("Malgun Gothic", 9f, FontStyle.Bold);
                exitBtn.Click += delegate { Close(); };

                Controls.Add(title);
                Controls.Add(desc);
                Controls.Add(reopenBtn);
                Controls.Add(exitBtn);
            }
        }
    }
}
