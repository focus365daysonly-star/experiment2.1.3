export default function handler(req, res) {
  res.status(200).json({
    message: "E-commerce Catalog API running",
    experiment: "Nested schema + aggregation"
  });
}