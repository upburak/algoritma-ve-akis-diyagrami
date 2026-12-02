using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Text;
using System.Threading;
using System.Windows.Forms;

internal static class Launcher
{
    private const int Port = 49736;
    private const string Address = "http://127.0.0.1:49736/";
    private const string Health = "Algoritma-ve-Akis-Desktop";
    private static readonly Dictionary<string, string> Types = new Dictionary<string, string>(StringComparer.Ordinal)
    {
        { "index.html", "text/html; charset=utf-8" },
        { "manifest.webmanifest", "application/manifest+json; charset=utf-8" },
        { "sw.js", "text/javascript; charset=utf-8" },
        { "icon-192.png", "image/png" },
        { "icon-512.png", "image/png" },
        { "icon-maskable-512.png", "image/png" }
    };
    private static readonly Dictionary<string, byte[]> Files = new Dictionary<string, byte[]>(StringComparer.Ordinal);
    private static readonly Semaphore Slots = new Semaphore(16, 16);

    [STAThread]
    public static int Main(string[] args)
    {
#if TEST
        bool openBrowser = Array.IndexOf(args, "--no-browser") < 0;
#else
        const bool openBrowser = true;
#endif
        try
        {
            var server = new TcpListener(IPAddress.Loopback, Port);
            server.Server.ExclusiveAddressUse = true;
            try
            {
                server.Start(32);
            }
            catch (SocketException)
            {
                if (!IsOurServer()) throw new IOException("Uygulamanın yerel adresi başka bir program tarafından kullanılıyor.");
                if (openBrowser) OpenBrowser();
                return 0;
            }

            using (server.Server)
            {
                foreach (var entry in Types)
                    Files.Add(entry.Key, File.ReadAllBytes(Path.Combine(AppDomain.CurrentDomain.BaseDirectory, entry.Key)));
                if (openBrowser) OpenBrowser();

                while (true)
                {
                    TcpClient client = server.AcceptTcpClient();
                    if (!Slots.WaitOne(0)) { client.Close(); continue; }
                    ThreadPool.QueueUserWorkItem(_ =>
                    {
                        try { Serve(client); }
                        catch (IOException) {}
                        catch (SocketException) {}
                        finally { Slots.Release(); }
                    });
                }
            }
        }
        catch (Exception ex)
        {
#if TEST
            Console.Error.WriteLine(ex.Message);
#else
            MessageBox.Show(ex.Message, "Algoritma ve Akış", MessageBoxButtons.OK, MessageBoxIcon.Error);
#endif
            return 1;
        }
    }

    private static bool IsOurServer()
    {
        try
        {
            var request = (HttpWebRequest)WebRequest.Create(Address + "__akis_status");
            request.Proxy = null;
            request.Timeout = 2000;
            request.ReadWriteTimeout = 2000;
            using (var response = request.GetResponse())
            using (var stream = response.GetResponseStream())
            using (var reader = new StreamReader(stream))
                return reader.ReadLine() == Health;
        }
        catch (WebException) { return false; }
        catch (IOException) { return false; }
    }

    private static void OpenBrowser()
    {
        Process.Start(new ProcessStartInfo(Address) { UseShellExecute = true, WorkingDirectory = Environment.SystemDirectory });
    }

    private static void Serve(TcpClient client)
    {
        using (client)
        {
            client.ReceiveTimeout = 3000;
            client.SendTimeout = 3000;
            using (var stream = client.GetStream())
            {
                string header = ReadHeader(stream);
                if (header == null) return;
                string[] lines = header.Split(new[] { "\r\n" }, StringSplitOptions.None);
                string[] request = lines[0].Split(' ');
                if (request.Length != 3 || !request[2].StartsWith("HTTP/1.", StringComparison.Ordinal)) return;
                bool head = request[0] == "HEAD";
                if (!head && request[0] != "GET") return;
                bool localHost = false;
                foreach (string line in lines)
                    if (line.StartsWith("Host:", StringComparison.OrdinalIgnoreCase))
                        localHost = line.Substring(5).Trim() == "127.0.0.1:" + Port;
                if (!localHost) { Reply(stream, 400, "Bad Request", "text/plain", new byte[0], head); return; }

                string route = request[1].Split('?')[0];
                if (route == "/__akis_status")
                {
                    Reply(stream, 200, "OK", "text/plain", Encoding.ASCII.GetBytes(Health + "\n"), head);
                    return;
                }
                if (route == "/") route = "/index.html";
                string file = route.StartsWith("/", StringComparison.Ordinal) ? route.Substring(1) : "";
                byte[] contents;
                if (Files.TryGetValue(file, out contents))
                    Reply(stream, 200, "OK", Types[file], contents, head);
                else
                    Reply(stream, 404, "Not Found", "text/plain", new byte[0], head);
            }
        }
    }

    private static string ReadHeader(Stream stream)
    {
        var text = new StringBuilder();
        for (int i = 0; i < 8192; i++)
        {
            int value = stream.ReadByte();
            if (value < 0) return null;
            text.Append((char)value);
            int length = text.Length;
            if (length >= 4 && text[length-4] == '\r' && text[length-3] == '\n' && text[length-2] == '\r' && text[length-1] == '\n')
                return text.ToString();
        }
        return null;
    }

    private static void Reply(Stream stream, int status, string reason, string type, byte[] contents, bool head)
    {
        string headers = "HTTP/1.1 " + status + " " + reason + "\r\nContent-Type: " + type +
            "\r\nContent-Length: " + contents.Length + "\r\nCache-Control: no-cache\r\nConnection: close\r\nX-Content-Type-Options: nosniff\r\n\r\n";
        byte[] bytes = Encoding.ASCII.GetBytes(headers);
        stream.Write(bytes, 0, bytes.Length);
        if (!head) stream.Write(contents, 0, contents.Length);
    }
}
