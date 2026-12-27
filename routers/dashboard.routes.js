const express = require("express");

const authenticate = require("../middlewares/authenticate");
const authorize = require("../middlewares/authorize");

// Controllers
const {
  getDashboardStatistics,
  getRevenueOverTime,
  getSalesPerformance,
  getTopSellingProducts,
  getSalesByCategory,
  getPaymentMethods,
  getRecentOrders,
  getLowStockAlerts,
} = require("../controllers/dashboard.controller");

const router = express.Router();

router
  .route("/statistics")
  .get(authenticate, authorize("super-admin", "admin"), getDashboardStatistics);

router
  .route("/revenue-over-time")
  .get(authenticate, authorize("super-admin", "admin"), getRevenueOverTime);

router
  .route("/sales-performance")
  .get(authenticate, authorize("super-admin", "admin"), getSalesPerformance);

router
  .route("/top-selling-products")
  .get(authenticate, authorize("super-admin", "admin"), getTopSellingProducts);

router
  .route("/sales-by-category")
  .get(authenticate, authorize("super-admin", "admin"), getSalesByCategory);

router
  .route("/payment-methods")
  .get(authenticate, authorize("super-admin", "admin"), getPaymentMethods);

router
  .route("/recent-orders")
  .get(authenticate, authorize("super-admin", "admin"), getRecentOrders);

router
  .route("/low-stock-alerts")
  .get(authenticate, authorize("super-admin", "admin"), getLowStockAlerts);

module.exports = router;
