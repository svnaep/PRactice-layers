using System;
using System.IO;
using System.IO.Compression;
using System.Reflection;
using System.Windows.Forms;
using Microsoft.Win32;

namespace PRacticeLayersSetup
{
    static class Program
    {
        [STAThread]
        static void Main(string[] args)
        {
            Application.EnableVisualStyles();

            string appData = Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData);
            string destDir = Path.Combine(appData, "Adobe", "CEP", "extensions", "PRactice-layers");

            if (args.Length > 0 && args[0].Equals("/uninstall", StringComparison.OrdinalIgnoreCase))
            {
                if (Directory.Exists(destDir))
                {
                    Directory.Delete(destDir, true);
                    MessageBox.Show("PRactice Layers has been uninstalled.", "PRactice Layers Setup", MessageBoxButtons.OK, MessageBoxIcon.Information);
                }
                else
                {
                    MessageBox.Show("PRactice Layers is not currently installed.", "PRactice Layers Setup", MessageBoxButtons.OK, MessageBoxIcon.Information);
                }
                return;
            }

            DialogResult confirm = MessageBox.Show(
                "Install PRactice Layers for Adobe After Effects?\n\nThis will enable Adobe CEP PlayerDebugMode and install the extension to:\n" + destDir,
                "PRactice Layers Setup (v1.4.1)",
                MessageBoxButtons.YesNo,
                MessageBoxIcon.Question
            );

            if (confirm != DialogResult.Yes) return;

            try
            {
                string[] csxsVersions = { "9", "10", "11", "12" };
                foreach (string ver in csxsVersions)
                {
                    using (RegistryKey key = Registry.CurrentUser.CreateSubKey(@"Software\Adobe\CSXS." + ver))
                    {
                        if (key != null) key.SetValue("PlayerDebugMode", "1", RegistryValueKind.String);
                    }
                }

                if (Directory.Exists(destDir))
                {
                    Directory.Delete(destDir, true);
                }
                Directory.CreateDirectory(destDir);

                Assembly asm = Assembly.GetExecutingAssembly();
                using (Stream resStream = asm.GetManifestResourceStream("PRacticeLayers.extension.zip"))
                {
                    if (resStream == null)
                    {
                        throw new Exception("Embedded extension package not found.");
                    }
                    using (ZipArchive archive = new ZipArchive(resStream, ZipArchiveMode.Read))
                    {
                        foreach (ZipArchiveEntry entry in archive.Entries)
                        {
                            string fullPath = Path.GetFullPath(Path.Combine(destDir, entry.FullName));
                            if (!fullPath.StartsWith(destDir, StringComparison.OrdinalIgnoreCase)) continue;

                            if (string.IsNullOrEmpty(entry.Name))
                            {
                                Directory.CreateDirectory(fullPath);
                            }
                            else
                            {
                                Directory.CreateDirectory(Path.GetDirectoryName(fullPath));
                                entry.ExtractToFile(fullPath, true);
                            }
                        }
                    }
                }

                MessageBox.Show(
                    "PRactice Layers was installed successfully!\n\nRestart After Effects and open:\nWindow > Extensions > PRactice Layers",
                    "PRactice Layers Setup",
                    MessageBoxButtons.OK,
                    MessageBoxIcon.Information
                );
            }
            catch (Exception ex)
            {
                MessageBox.Show("Installation failed:\n" + ex.Message, "PRactice Layers Setup", MessageBoxButtons.OK, MessageBoxIcon.Error);
            }
        }
    }
}
