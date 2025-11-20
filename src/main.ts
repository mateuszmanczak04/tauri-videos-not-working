import { convertFileSrc } from "@tauri-apps/api/core"
import { appDataDir, BaseDirectory, join } from "@tauri-apps/api/path"
import { exists, readTextFile, writeFile, writeTextFile } from "@tauri-apps/plugin-fs"
import { mkdir } from "@tauri-apps/plugin-fs"
import { platform } from "@tauri-apps/plugin-os"

const button = document.querySelector('button') as HTMLButtonElement

const fixHtmlBasePath = async () =>  {
	const indexExists = await exists('index.html', { baseDir: BaseDirectory.AppData });
	if (!indexExists) {
		return;
	}

	let htmlContent = await readTextFile('index.html', { baseDir: BaseDirectory.AppData });
	const baseAssetUrl = convertFileSrc(await appDataDir());
	const baseTag = `<base href="${baseAssetUrl}/">`;

	if (!htmlContent.includes('<base')) {
		htmlContent = htmlContent.replace(/<head[^>]*>/i, `$&\n${baseTag}`);
	}

	// Save the modified HTML
	await writeTextFile('index.html', htmlContent, { baseDir: BaseDirectory.AppData });
}

const fetchFiles = async () => {
 const filePaths = ['index.html', 'example-short.mp4', 'example-long.mp4', 'example.jpg']
  for await (const path of filePaths) {
    try {
      const baseUrl = platform() === 'android' ? 'http://10.0.2.2:3000' : 'http://localhost:3000'
      const res = await fetch(`${baseUrl}/${path}`)
      const buffer = await res.arrayBuffer()
      await writeFile(path, new Uint8Array(buffer), {baseDir: BaseDirectory.AppData})
      console.log(`Successfully wrote ${path}`)
    } catch (error) {
      console.error(`Failed to fetch or write ${path}:`, error)
    }
  }
}

const redirect = async () => {
  const absPath = await join(await appDataDir(), 'index.html');
	const assetUrl = convertFileSrc(absPath);
  setTimeout(() => {
    window.location.replace(assetUrl);
  }, 100)
}

button.addEventListener('click', async () => {
  await fetchFiles();
  await fixHtmlBasePath();
  await redirect() ;
})

const ensureAppDataDir = async () => {
  try {
    await mkdir(await appDataDir(), { recursive: true })
  } catch (error) {
    console.error("Failed to create app data directory:", error)
  }
}

await ensureAppDataDir()
