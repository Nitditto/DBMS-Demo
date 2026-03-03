const { Pool } = require("pg");

const pool = new Pool({
  user: "postgres",
  password: "123456",
  host: "localhost",
  port: 5432,
  database: "postgres",
});

async function setup() {
  try {
    await pool.query("CREATE EXTENSION IF NOT EXISTS postgis;");
    console.log("PostGIS extension enabled.");

    await pool.query(`
      CREATE TABLE IF NOT EXISTS buildings (
          id SERIAL PRIMARY KEY,
          name VARCHAR(255),
          geom GEOMETRY(Polygon, 4326)
      );
    `);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS roads (
          id SERIAL PRIMARY KEY,
          name VARCHAR(255),
          geom GEOMETRY(LineString, 4326)
      );
    `);

    // Insert some mock data if empty
    const bCount = await pool.query("SELECT COUNT(*) FROM buildings;");
    if (bCount.rows[0].count === "0") {
      await pool.query(
        `INSERT INTO buildings (name, geom) VALUES ('Tòa nhà A', ST_GeomFromText('POLYGON((105.804 21.028, 105.805 21.028, 105.805 21.029, 105.804 21.029, 105.804 21.028))', 4326));`,
      );
    }

    const rCount = await pool.query("SELECT COUNT(*) FROM roads;");
    if (rCount.rows[0].count === "0") {
      await pool.query(
        `INSERT INTO roads (name, geom) VALUES ('Đường B', ST_GeomFromText('LINESTRING(105.800 21.025, 105.810 21.030)', 4326));`,
      );
    }

    console.log("Database setup complete.");
    process.exit(0);
  } catch (e) {
    console.error(e);
    process.exit(1);
  }
}

setup();
