const express = require("express");
const Store = require("../models/Store");

const router = express.Router();

router.get("/", async (_req, res) => {
  const stores = await Store.find().sort({ brand: 1 });
  res.json({
    stores: stores.map((store) => ({
      id: store.slug,
      name: store.name,
      brand: store.brand,
      address: store.address,
      area: store.area,
      lat: store.lat,
      lng: store.lng,
      verified: store.verified,
    })),
  });
});

module.exports = router;
