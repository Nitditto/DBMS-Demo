const { execSync } = require("child_process");
const fs = require("fs");

try {
  const out = execSync("node db_setup.js", { cwd: "d:/Demo/map-backend" });
  fs.writeFileSync("setup_out.txt", out.toString());
} catch (e) {
  fs.writeFileSync(
    "setup_out.txt",
    e.stdout.toString() + "\\nERROR:\\n" + e.stderr.toString(),
  );
}
