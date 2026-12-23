// src/routes/trackSearchRoutes.js
const router = require("express").Router();
const { list, update, remove } = require("../controllers/trackSearchController");
const { requireAdmin } = require("../middleware/adminAuth");

router.get("/", requireAdmin, list);
router.patch("/:id", requireAdmin, update);
router.delete("/:id", requireAdmin, remove);

module.exports = router;