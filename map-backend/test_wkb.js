const { Pool } = require("pg");

const pool = new Pool({
  user: "postgres",
  password: "123456",
  host: "localhost",
  port: 5432,
  database: "postgres",
});

async function testWKB() {
  const wkbHex =
    "01060000000100000001030000000100000005000000333333339A482B4100000000E3C63E4100000000BC482B41CDCCCCCCE5C63E4100000000C0482B41666666E6DBC63E41CDCCCCCC9E482B4100000000D9C63E41333333339A482B4100000000E3C63E41";
  try {
    // 3405: VN-2000, 32648: WGS 84 / UTM zone 48N
    const res = await pool.query(`
      SELECT 
        ST_AsText(ST_Transform(ST_SetSRID('${wkbHex}'::geometry, 3405), 4326)) as geom_from_3405,
        ST_AsText(ST_Transform(ST_SetSRID('${wkbHex}'::geometry, 32648), 4326)) as geom_from_32648
    `);
    console.log("From 3405 (VN2000):", res.rows[0].geom_from_3405);
    console.log("From 32648 (UTM48N):", res.rows[0].geom_from_32648);
  } catch (e) {
    console.error(e);
  } finally {
    pool.end();
  }
}

testWKB();
