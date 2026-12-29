(() => {
  // Capture the empty book before the page-turn library creates temporary pages.
  const shell = document.documentElement.cloneNode(true);
  const button = document.querySelector("#download");
  const status = document.querySelector("#download-status");

  async function readFile(path) {
    const response = await fetch(path);
    if (!response.ok) throw new Error(path);
    const blob = await response.blob();
    if (!blob.size) throw new Error(path);
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });
  }

  async function exportAlbum() {
    const copy = shell.cloneNode(true);
    copy.querySelectorAll("script, link, #download, #download-status").forEach(node => node.remove());
    copy.querySelector(".wordmark").href = "#book";
    const content = structuredClone(window.albumContent);
    const files = new Map();
    async function embed(item) {
      for (const [key, value] of Object.entries(item)) {
        if (value && typeof value === "object") {
          await embed(value);
        } else if ((key === "src" || key === "audio") && value && !value.startsWith("data:")) {
          const url = new URL(value, document.baseURI).href;
          if (!files.has(url)) files.set(url, await readFile(url));
          item[key] = files.get(url);
        }
      }
    }
    await embed(content);
    const style = document.createElement("style");
    style.textContent = Array.from(document.querySelector('link[rel="stylesheet"]').sheet.cssRules,
      rule => rule.cssText).join("\n");
    copy.querySelector("head").append(style);
    const chapters = document.createElement("script");
    chapters.textContent = "window.albumContent = " + JSON.stringify(content).replaceAll("<", "\\u003c") + ";";
    const player = document.createElement("script");
    player.src = await readFile("./album.js");
    copy.querySelector("body").append(chapters, player);
    return new Blob(["<!doctype html>\n", copy.outerHTML], { type: "text/html;charset=utf-8" });
  }

  button.addEventListener("click", async () => {
    button.disabled = true;
    status.textContent = "Packing the album and recordings…";
    try {
      const file = await exportAlbum();
      const link = document.createElement("a");
      link.download = "Parisa-album.html";
      link.href = URL.createObjectURL(file);
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(link.href), 60000);
      status.textContent = "Open Parisa-album.html in a browser to read and listen offline.";
    } catch (error) {
      console.error(error);
      status.textContent = location.protocol === "file:"
        ? "Download the offline copy from the hosted album in your browser."
        : "Couldn’t package the album. Check your connection and the photo and recording files, then try again.";
    } finally {
      button.disabled = false;
    }
  });
})();
