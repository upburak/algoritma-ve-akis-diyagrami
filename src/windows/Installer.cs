using System;
using System.IO;
using System.ComponentModel;
using System.Diagnostics;
using System.Threading;
using System.IO.Compression;
using System.Collections.Generic;
using System.Reflection;
using System.Security.AccessControl;
using System.Security.Principal;
using System.Text;
using System.Windows.Forms;

internal static class Installer
{
    private const string AppName = "Algoritma ve Akış";
    private const string ExamplesFolder = "Örnekler";
    private static readonly string[] ExampleGroups = { "Algoritma Editörü", "Akış Diyagramı Tasarımcısı" };
    private const string ExampleGuide = "Örnekleri Açma Rehberi.md";
    private const string Marker = ".algoritma-ve-akis";
    private static readonly string[] Payload = {
        "Algoritma-ve-Akis.exe", "index.html", "manifest.webmanifest", "sw.js",
        "icon-192.png", "icon-512.png", "icon-maskable-512.png", "KURULUM.md", "LICENSE", "THIRD_PARTY_NOTICES.txt"
    };

    [STAThread]
    public static int Main(string[] args)
    {
#if TEST
        if (args.Length != 2) return 2;
        string target = Path.GetFullPath(args[0]);
        string desktop = Path.GetFullPath(args[1]);
#else
        const string target = @"C:\Algoritma-ve-Akis";
        string desktop = Environment.GetFolderPath(Environment.SpecialFolder.CommonDesktopDirectory);
#endif
        try
        {
            using (Stream examples = Assembly.GetExecutingAssembly().GetManifestResourceStream("examples.zip"))
            using (var archive = new ZipArchive(examples, ZipArchiveMode.Read))
                Install(target, desktop, archive);
#if TEST
            Console.WriteLine("Installation succeeded.");
#else
            MessageBox.Show("Kurulum tamamlandı. Masaüstündeki “Algoritma ve Akış” kısayolundan açabilirsiniz. 100 örnek C:\\Algoritma-ve-Akis\\Örnekler klasörüne eklendi.",
                AppName, MessageBoxButtons.OK, MessageBoxIcon.Information);
#endif
            return 0;
        }
        catch (Exception ex)
        {
#if TEST
            Console.Error.WriteLine(ex.Message);
#else
            MessageBox.Show("Kurulum tamamlanamadı.\n\n" + ex.Message, AppName, MessageBoxButtons.OK, MessageBoxIcon.Error);
#endif
            return 1;
        }
    }

    private static void Install(string target, string desktop, ZipArchive archive)
    {
        if (String.IsNullOrWhiteSpace(desktop) || !Directory.Exists(desktop))
            throw new IOException("Windows masaüstü klasörü bulunamadı.");
        if (File.Exists(target) && !Directory.Exists(target))
            throw new IOException("Kurulum yolunda aynı adlı bir dosya var: " + target);
        string shortcut = Path.Combine(desktop, AppName + ".lnk");
        if (File.Exists(shortcut) && (File.GetAttributes(shortcut) & FileAttributes.ReparsePoint) != 0)
            throw new IOException("Masaüstündeki kısayol güvenli biçimde güncellenemedi.");
        string tag = Guid.NewGuid().ToString("N");
        string stage = target + ".kurulum-" + tag;
        bool newMoved = false;

        HashSet<string> examplePaths = ValidateArchive(archive);
        if (Directory.Exists(target)) VerifyInstallation(target, examplePaths);
        try
        {
#if TEST
            Directory.CreateDirectory(stage);
#else
            Directory.CreateDirectory(stage, ProtectedDirectorySecurity());
#endif
            foreach (string name in Payload)
            {
                using (Stream resource = Assembly.GetExecutingAssembly().GetManifestResourceStream(name))
                {
                    if (resource == null) throw new IOException("Kurulum paketi eksik: " + name);
                    using (Stream destination = new FileStream(Path.Combine(stage, name), FileMode.CreateNew, FileAccess.Write))
                        resource.CopyTo(destination);
                }
            }
            foreach (ZipArchiveEntry example in archive.Entries)
            {
                string destination = Path.Combine(stage, ExamplesFolder, example.FullName.Replace('/', Path.DirectorySeparatorChar));
                Directory.CreateDirectory(Path.GetDirectoryName(destination));
                using (Stream content = example.Open())
                using (var output = new FileStream(destination, FileMode.CreateNew, FileAccess.Write))
                    content.CopyTo(output);
            }
            File.WriteAllText(Path.Combine(stage, Marker), "Algoritma-ve-Akis", Encoding.ASCII);
            if (Directory.Exists(target))
            {
                StopInstalledLauncher(target);
                UpdateFiles(target, stage, shortcut, examplePaths);
            }
            else
            {
                Directory.Move(stage, target);
                newMoved = true;
                WriteShortcut(shortcut, target);
            }
        }
        catch
        {
            if (newMoved) Directory.Move(target, stage);
            throw;
        }
        finally
        {
            if (Directory.Exists(stage) && !Directory.Exists(Path.Combine(stage, "rollback"))) RemovePayload(stage, examplePaths);
        }
    }

    private static void StopInstalledLauncher(string directory)
    {
        string launcher = Path.Combine(directory, "Algoritma-ve-Akis.exe");
        foreach (Process process in Process.GetProcessesByName("Algoritma-ve-Akis"))
        {
            using (process)
            {
                string imagePath;
                try
                {
                    imagePath = process.MainModule.FileName;
                }
                catch (InvalidOperationException) { continue; }
                catch (Win32Exception) { continue; }

                if (!String.Equals(imagePath, launcher, StringComparison.OrdinalIgnoreCase)) continue;
                try
                {
                    if (process.HasExited) continue;
                    if (process.CloseMainWindow() && process.WaitForExit(1000)) continue;
                    process.Kill();
                    if (!process.WaitForExit(5000))
                        throw new IOException("Algoritma ve Akış başlatıcısı kapatılamadı.");
                }
                catch (InvalidOperationException) { }
            }
        }
    }

    private static void UpdateFiles(string target, string stage, string shortcut, HashSet<string> examplePaths)
    {
        string rollback = Path.Combine(stage, "rollback");
        Directory.CreateDirectory(rollback);
        var files = new List<string>(Payload);
        foreach (string path in examplePaths)
            files.Add(Path.Combine(ExamplesFolder, path.Replace('/', Path.DirectorySeparatorChar)));
        var changed = new List<string>();
        var createdDirectories = new List<string>();
        bool preserveBackup = false;
        try
        {
            for (int index = 0; index < files.Count; index++)
            {
                string relative = files[index];
                string destination = Path.Combine(target, relative);
                string folder = Path.GetDirectoryName(destination);
                if (!Directory.Exists(folder))
                {
                    string examples = Path.Combine(target, ExamplesFolder);
                    if (!Directory.Exists(examples))
                    {
                        Directory.CreateDirectory(examples);
                        createdDirectories.Add(examples);
                    }
                    if (!Directory.Exists(folder))
                    {
                        Directory.CreateDirectory(folder);
                        createdDirectories.Add(folder);
                    }
                }
                string source = Path.Combine(stage, relative);
                string backup = Path.Combine(rollback, index.ToString());
                for (int attempt = 0; ; attempt++)
                {
                    try
                    {
                        if (File.Exists(destination)) File.Replace(source, destination, backup);
                        else File.Move(source, destination);
                        break;
                    }
                    catch (IOException error)
                    {
                        if (attempt >= 7)
                            throw new IOException("Güncellenemeyen dosya: " + relative + "\n" + error.Message, error);
                        Thread.Sleep(250);
                    }
                }
                changed.Add(relative);
            }
            WriteShortcut(shortcut, target);
        }
        catch
        {
            try
            {
                for (int index = changed.Count - 1; index >= 0; index--)
                {
                    string destination = Path.Combine(target, changed[index]);
                    string backup = Path.Combine(rollback, index.ToString());
                    if (File.Exists(backup)) File.Replace(backup, destination, null);
                    else File.Delete(destination);
                }
                for (int index = createdDirectories.Count - 1; index >= 0; index--)
                    Directory.Delete(createdDirectories[index]);
            }
            catch (Exception restoreError)
            {
                preserveBackup = true;
                throw new IOException("Önceki dosyaların yedeği şu klasörde saklandı: " + rollback + "\n" + restoreError.Message, restoreError);
            }
            throw;
        }
        finally
        {
            if (!preserveBackup)
            {
                for (int index = 0; index < changed.Count; index++)
                    File.Delete(Path.Combine(rollback, index.ToString()));
                Directory.Delete(rollback);
            }
        }
    }

    private static DirectorySecurity ProtectedDirectorySecurity()
    {
        var security = new DirectorySecurity();
        var inheritance = InheritanceFlags.ContainerInherit | InheritanceFlags.ObjectInherit;
        security.SetAccessRuleProtection(true, false);
        foreach (WellKnownSidType identity in new[] { WellKnownSidType.BuiltinAdministratorsSid, WellKnownSidType.LocalSystemSid, WellKnownSidType.BuiltinUsersSid })
        {
            var sid = new SecurityIdentifier(identity, null);
            var rights = identity == WellKnownSidType.BuiltinUsersSid ? FileSystemRights.ReadAndExecute : FileSystemRights.FullControl;
            security.AddAccessRule(new FileSystemAccessRule(sid, rights, inheritance, PropagationFlags.None, AccessControlType.Allow));
        }
        security.SetOwner(new SecurityIdentifier(WellKnownSidType.BuiltinAdministratorsSid, null));
        return security;
    }

    private static HashSet<string> ValidateArchive(ZipArchive archive)
    {
        var paths = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        int algorithms = 0, diagrams = 0;
        foreach (ZipArchiveEntry entry in archive.Entries)
        {
            string[] parts = entry.FullName.Split('/');
            foreach (string part in parts)
                if (String.IsNullOrWhiteSpace(part) || part == "." || part == ".." ||
                    part.EndsWith(".", StringComparison.Ordinal) || part.EndsWith(" ", StringComparison.Ordinal) ||
                    part.IndexOfAny(Path.GetInvalidFileNameChars()) >= 0)
                    throw new IOException("Örnek paketinde geçersiz bir dosya adı var.");
            if (parts.Length == 2 && parts[0] == ExampleGroups[0] && parts[1].EndsWith(".alg", StringComparison.Ordinal))
                algorithms++;
            else if (parts.Length == 2 && parts[0] == ExampleGroups[1] && parts[1].EndsWith(".json", StringComparison.Ordinal))
                diagrams++;
            else if (entry.FullName != ExampleGuide)
                throw new IOException("Örnek paketinde beklenmeyen bir dosya var.");
            if (!paths.Add(entry.FullName)) throw new IOException("Örnek paketinde yinelenen dosya adı var.");
        }
        if (algorithms != 50 || diagrams != 50 || !paths.Contains(ExampleGuide))
            throw new IOException("Örnek paketi eksik.");
        return paths;
    }

    private static void VerifyInstallation(string directory, HashSet<string> examplePaths)
    {
        var info = new DirectoryInfo(directory);
        if ((info.Attributes & FileAttributes.ReparsePoint) != 0)
            throw new IOException("Kurulum klasörü bir yönlendirme içeriyor: " + directory);
#if !TEST
        var owner = (SecurityIdentifier)Directory.GetAccessControl(directory).GetOwner(typeof(SecurityIdentifier));
        var admins = new SecurityIdentifier(WellKnownSidType.BuiltinAdministratorsSid, null);
        var system = new SecurityIdentifier(WellKnownSidType.LocalSystemSid, null);
        if (!owner.Equals(admins) && !owner.Equals(system))
            throw new IOException("Mevcut klasör bu yükleyici tarafından yönetilmiyor: " + directory);
#endif
        if (!File.Exists(Path.Combine(directory, Marker)))
            throw new IOException("Mevcut klasör bu yükleyici tarafından yönetilmiyor: " + directory);
        foreach (FileSystemInfo entry in info.EnumerateFileSystemInfos())
        {
            if ((entry.Attributes & FileAttributes.ReparsePoint) != 0)
                throw new IOException("Kurulum klasörü bir yönlendirme içeriyor: " + entry.Name);
            if (entry.Name == ExamplesFolder && entry is DirectoryInfo)
            {
                VerifyExamples((DirectoryInfo)entry, examplePaths);
                continue;
            }
            if (entry is DirectoryInfo || (entry.Name != Marker && Array.IndexOf(Payload, entry.Name) < 0))
                throw new IOException("Kurulum klasörü beklenmeyen bir öğe içeriyor: " + entry.Name);
        }
    }

    private static void VerifyExamples(DirectoryInfo folder, HashSet<string> paths)
    {
        foreach (FileSystemInfo entry in folder.EnumerateFileSystemInfos())
        {
            if ((entry.Attributes & FileAttributes.ReparsePoint) != 0)
                throw new IOException("Örnekler klasörü bir yönlendirme içeriyor: " + entry.Name);
            var group = entry as DirectoryInfo;
            if (group != null && Array.IndexOf(ExampleGroups, group.Name) >= 0)
            {
                foreach (FileSystemInfo sample in group.EnumerateFileSystemInfos())
                    if (!(sample is FileInfo) || (sample.Attributes & FileAttributes.ReparsePoint) != 0 ||
                        !paths.Contains(group.Name + "/" + sample.Name))
                        throw new IOException("Örnekler klasöründe size ait bir öğe bulundu: " + sample.Name);
            }
            else if (!(entry is FileInfo) || !paths.Contains(entry.Name))
                throw new IOException("Örnekler klasöründe size ait bir öğe bulundu: " + entry.Name);
        }
    }

    private static void WriteShortcut(string path, string directory)
    {
        Type shellType = Type.GetTypeFromProgID("WScript.Shell", true);
        dynamic shell = Activator.CreateInstance(shellType);
        dynamic link = shell.CreateShortcut(path);
        link.TargetPath = Path.Combine(directory, "Algoritma-ve-Akis.exe");
        link.WorkingDirectory = directory;
        link.IconLocation = link.TargetPath + ",0";
        link.Description = "Algoritma ve Akış ders uygulamasını aç";
        link.Save();
    }

    private static void RemovePayload(string directory, HashSet<string> paths)
    {
        string examples = Path.Combine(directory, ExamplesFolder);
        if (Directory.Exists(examples))
        {
            foreach (string path in paths)
            {
                string fullPath = Path.Combine(examples, path.Replace('/', Path.DirectorySeparatorChar));
                if (File.Exists(fullPath)) File.Delete(fullPath);
            }
            foreach (string group in ExampleGroups)
            {
                string subfolder = Path.Combine(examples, group);
                if (Directory.Exists(subfolder)) Directory.Delete(subfolder);
            }
            Directory.Delete(examples);
        }
        foreach (string file in Payload) File.Delete(Path.Combine(directory, file));
        File.Delete(Path.Combine(directory, Marker));
        Directory.Delete(directory);
    }
}
