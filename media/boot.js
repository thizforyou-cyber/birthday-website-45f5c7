/* Loads the photo archive already stored in the repository, then starts the original site. */
(async () => {
  try {
    if (!window.JSZip) throw new Error("The ZIP library did not load.");
    const response = await fetch("charan.zip");
    if (!response.ok) throw new Error("Could not load the birthday photo archive.");
    const archive = await JSZip.loadAsync(await response.arrayBuffer());
    const entries = Object.values(archive.files)
      .filter((file) => !file.dir && /\.(jpe?g|png|webp)$/i.test(file.name))
      .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));

    const photos = await Promise.all(entries.map(async (file, index) => {
      const ext = file.name.split(".").pop().toLowerCase();
      const mime = ext === "jpg" || ext === "jpeg" ? "image/jpeg" : ext === "png" ? "image/png" : "image/webp";
      const bytes = await file.async("uint8array");
      const src = URL.createObjectURL(new Blob([bytes], { type: mime }));
      return { src, caption: `Memory ${String(index + 1).padStart(2, "0")}` };
    }));

    window.BIRTHDAY.photos = photos;
    console.info(`Loaded ${photos.length} birthday photos.`);
  } catch (error) {
    console.error("Birthday photos could not be loaded; the gallery will use its built-in placeholders.", error);
  }

  const app = document.createElement("script");
  app.src = "app.js";
  document.body.appendChild(app);
})();
