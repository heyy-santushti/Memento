/* Image upload: local disk by default, Cloudinary when configured. */
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { bad } = require("./pricing");

/* Trust the file bytes, not the name or MIME type the browser sends. */
function imageExt(buf) {
  if (buf.length > 12 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "jpg";
  if (buf.length > 12 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (buf.length > 12 && buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP") return "webp";
  return null;
}

async function saveImage(file, config) {
  if (!file) throw bad("Choose an image");
  const ext = imageExt(file.buffer);
  if (!ext) throw bad("Only JPG, PNG or WEBP images are allowed");

  const { cloud, preset } = config.cloudinary;
  if (cloud && preset) {
    const form = new FormData();
    form.append("file", new Blob([file.buffer]), "upload." + ext);
    form.append("upload_preset", preset);
    const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/upload`, { method: "POST", body: form });
    if (!res.ok) throw bad("Cloud upload failed", 502);
    return (await res.json()).secure_url;
  }

  const name = crypto.randomUUID() + "." + ext;
  fs.mkdirSync(config.uploadDir, { recursive: true });
  fs.writeFileSync(path.join(config.uploadDir, name), file.buffer);
  return "/uploads/" + name;
}

module.exports = { saveImage, imageExt };
