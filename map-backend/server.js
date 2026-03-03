const express = require("express");
const { Pool } = require("pg");
const cors = require("cors");

const app = express();
app.use(cors()); // Cho phép Frontend gọi API mà không bị lỗi CORS

// Cấu hình kết nối DB đúng theo thông tin của nhóm
const pool = new Pool({
  user: "postgres",
  password: "123456",
  host: "localhost", // Hoặc IP máy chủ DB
  port: 5432,
  database: "postgres",
});

// Hàm hỗ trợ query biến toàn bộ bảng thành một GeoJSON (FeatureCollection)
// Lưu ý: Dữ liệu mẫu thuộc hệ toạ độ phẳng VN-2000 (EPSG: 3405).
// Theo yêu cầu, chúng ta dùng ST_Translate để dời toàn bộ toạ độ này về đất liền
// Khu công nghiệp Trần Cao - Quang Hưng, huyện Phù Cừ, tỉnh Hưng Yên (~20.730, 106.120).
// Đã vi chỉnh (fine-tune) lại offset để khớp với các tuyến đường trên OpenStreetMap.
const getGeoJSONQuery = (tableName) => `
  SELECT jsonb_build_object(
    'type',     'FeatureCollection',
    'features', COALESCE(jsonb_agg(features.feature), '[]'::jsonb)
  ) AS geojson
  FROM (
    SELECT jsonb_build_object(
      'type',       'Feature',
      'geometry',   ST_AsGeoJSON(ST_Translate(ST_Transform(ST_SetSRID(geom, 3405), 4326), -2.6074, 2.5273))::jsonb,
      'properties', to_jsonb(inputs) - 'geom' -- Lấy tất cả cột làm properties, trừ cột geom
    ) AS feature
    FROM (SELECT * FROM "${tableName}") inputs
  ) features;
`;

// API lấy dữ liệu nhà (buildings)
app.get("/api/buildings", async (req, res) => {
  try {
    const result = await pool.query(getGeoJSONQuery("building"));
    res.json(result.rows[0].geojson);
  } catch (err) {
    console.error("Lỗi lấy dữ liệu buildings:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// API lấy dữ liệu đường (roads)
app.get("/api/roads", async (req, res) => {
  try {
    const result = await pool.query(getGeoJSONQuery("road"));
    res.json(result.rows[0].geojson);
  } catch (err) {
    console.error("Lỗi lấy dữ liệu roads:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// Các API mới theo yêu cầu: bounds, garbadge, instruction-generated
app.get("/api/bounds", async (req, res) => {
  try {
    const result = await pool.query(getGeoJSONQuery("bounds"));
    res.json(result.rows[0].geojson);
  } catch (err) {
    console.error("Lỗi lấy dữ liệu bounds:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

app.get("/api/garbadge", async (req, res) => {
  try {
    const result = await pool.query(getGeoJSONQuery("garbadge"));
    res.json(result.rows[0].geojson);
  } catch (err) {
    console.error("Lỗi lấy dữ liệu garbadge:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

app.get("/api/instruction", async (req, res) => {
  try {
    const result = await pool.query(getGeoJSONQuery("instruction-generated"));
    res.json(result.rows[0].geojson);
  } catch (err) {
    console.error("Lỗi lấy dữ liệu instruction-generated:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// Chạy server
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`🚀 Backend đang chạy tại http://localhost:${PORT}`);
});
