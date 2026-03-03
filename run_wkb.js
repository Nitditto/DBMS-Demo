const { execSync } = require("child_process");
const fs = require("fs");

try {
  const out = execSync("node test_wkb.js", { cwd: "d:/Demo/map-backend" });
  fs.writeFileSync("wkb_out.txt", out.toString());
} catch (e) {
  fs.writeFileSync(
    "wkb_out.txt",
    e.stdout.toString() + "\\nERROR:\\n" + e.stderr.toString(),
  );
}
