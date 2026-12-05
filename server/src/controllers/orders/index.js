// src/controllers/orders/index.js
// One place that gathers every order handler, so routes keep using
// require("../controllers/orderController").
module.exports = {
  ...require("./createOrder"),
  ...require("./listOrders"),
  ...require("./updateOrder"),
  ...require("./courier"),
  ...require("./risk"),
};