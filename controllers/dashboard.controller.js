const asyncWrapper = require("../utils/asyncWrapper");
const httpStatusText = require("../utils/httpStatusText");
const ApiError = require("../utils/apiError");

// Services
const {
  getRevenueStatisticsService,
  getOrderStatisticsService,
  getUserStatisticsService,
  getProductInventoryStatisticsService,
  getRevenueOverTimeService,
  getSalesPerformanceService,
  getTopSellingProductsService,
  getCategorySalesStatisticsService,
  getPaymentMethodStatisticsService,
  getRecentOrdersService,
  getLowStockAlertsService,
} = require("../services/dashboard.service");

const getDashboardStatistics = asyncWrapper(async (req, res) => {
  const { period = "7d" } = req.query;

  const match = period.match(/^(\d+)([dmy])$/);

  if (!match) {
    throw new ApiError(400, "Invalid period format. Use 7d, 30d or 12m.");
  }

  const [, amount, unit] = match;

  const endDate = new Date();
  const startDate = new Date(endDate);

  switch (unit) {
    case "d":
      startDate.setDate(startDate.getDate() - Number(amount));
      break;

    case "m":
      startDate.setMonth(startDate.getMonth() - Number(amount));
      break;

    case "y":
      startDate.setFullYear(startDate.getFullYear() - Number(amount));
      break;
  }

  const [revenue, orders, customers, products] = await Promise.all([
    getRevenueStatisticsService(startDate, endDate),
    getOrderStatisticsService(startDate, endDate),
    getUserStatisticsService(),
    getProductInventoryStatisticsService(),
  ]);

  res.status(200).json({
    status: httpStatusText.SUCCESS,
    data: {
      period,
      statistics: {
        revenue,
        orders,
        customers,
        products,
      },
    },
  });
});

const getRevenueOverTime = asyncWrapper(async (req, res) => {
  const { period = "7d" } = req.query;

  // Validate period format
  const match = period.match(/^(\d+)([dmy])$/);

  if (!match) {
    throw new ApiError(
      400,
      "Invalid period format. Use formats like 7d, 30d, 3m or 12m.",
    );
  }

  const [, amount, unit] = match;
  const value = Number(amount);

  if (value <= 0) {
    throw new ApiError(400, "Period must be greater than zero.");
  }

  const endDate = new Date();
  const startDate = new Date(endDate);

  switch (unit) {
    case "d":
      startDate.setDate(startDate.getDate() - value);
      break;

    case "m":
      startDate.setMonth(startDate.getMonth() - value);
      break;

    case "y":
      startDate.setFullYear(startDate.getFullYear() - value);
      break;
  }

  const revenueOverTime = await getRevenueOverTimeService(
    startDate,
    endDate,
    period,
  );

  res.status(200).json({
    status: httpStatusText.SUCCESS,
    data: {
      period,
      revenueOverTime,
    },
  });
});

const getSalesPerformance = asyncWrapper(async (req, res) => {
  const { period = "7d" } = req.query;

  // Validate period format
  const match = period.match(/^(\d+)([dmy])$/);

  if (!match) {
    throw new ApiError(
      400,
      "Invalid period format. Use formats like 7d, 30d, 3m or 12m.",
    );
  }

  const [, amount, unit] = match;
  const value = Number(amount);

  if (value <= 0) {
    throw new ApiError(400, "Period must be greater than zero.");
  }

  const endDate = new Date();
  const startDate = new Date(endDate);

  switch (unit) {
    case "d":
      startDate.setDate(startDate.getDate() - value);
      break;

    case "m":
      startDate.setMonth(startDate.getMonth() - value);
      break;

    case "y":
      startDate.setFullYear(startDate.getFullYear() - value);
      break;
  }

  const salesPerformance = await getSalesPerformanceService(startDate, endDate);

  res.status(200).json({
    status: httpStatusText.SUCCESS,
    data: {
      period,
      salesPerformance,
    },
  });
});

const getTopSellingProducts = asyncWrapper(async (req, res) => {
  const { period = "7d" } = req.query;

  // Validate period format
  const match = period.match(/^(\d+)([dmy])$/);

  if (!match) {
    throw new ApiError(
      400,
      "Invalid period format. Use formats like 7d, 30d, 3m or 12m.",
    );
  }

  const [, amount, unit] = match;
  const value = Number(amount);

  if (value <= 0) {
    throw new ApiError(400, "Period must be greater than zero.");
  }

  const endDate = new Date();
  const startDate = new Date(endDate);

  switch (unit) {
    case "d":
      startDate.setDate(startDate.getDate() - value);
      break;

    case "m":
      startDate.setMonth(startDate.getMonth() - value);
      break;

    case "y":
      startDate.setFullYear(startDate.getFullYear() - value);
      break;
  }

  const topSellingProducts = await getTopSellingProductsService(
    startDate,
    endDate,
  );

  res.status(200).json({
    status: httpStatusText.SUCCESS,
    data: {
      period,
      topSellingProducts,
    },
  });
});

const getSalesByCategory = asyncWrapper(async (req, res) => {
  const { period = "7d" } = req.query;

  // Validate period format
  const match = period.match(/^(\d+)([dmy])$/);

  if (!match) {
    throw new ApiError(
      400,
      "Invalid period format. Use formats like 7d, 30d, 3m or 12m.",
    );
  }

  const [, amount, unit] = match;
  const value = Number(amount);

  if (value <= 0) {
    throw new ApiError(400, "Period must be greater than zero.");
  }

  const endDate = new Date();
  const startDate = new Date(endDate);

  switch (unit) {
    case "d":
      startDate.setDate(startDate.getDate() - value);
      break;

    case "m":
      startDate.setMonth(startDate.getMonth() - value);
      break;

    case "y":
      startDate.setFullYear(startDate.getFullYear() - value);
      break;
  }

  const salesByCategory = await getCategorySalesStatisticsService(
    startDate,
    endDate,
  );

  res.status(200).json({
    status: httpStatusText.SUCCESS,
    data: {
      period,
      salesByCategory,
    },
  });
});

const getPaymentMethods = asyncWrapper(async (req, res) => {
  const { period = "7d" } = req.query;

  const match = period.match(/^(\d+)([dmy])$/);

  if (!match) {
    throw new ApiError(
      400,
      "Invalid period format. Use formats like 7d, 30d, 3m or 12m.",
    );
  }

  const [, amount, unit] = match;
  const value = Number(amount);

  if (value <= 0) {
    throw new ApiError(400, "Period must be greater than zero.");
  }

  const endDate = new Date();
  const startDate = new Date(endDate);

  switch (unit) {
    case "d":
      startDate.setDate(startDate.getDate() - value);
      break;

    case "m":
      startDate.setMonth(startDate.getMonth() - value);
      break;

    case "y":
      startDate.setFullYear(startDate.getFullYear() - value);
      break;
  }

  const paymentMethods = await getPaymentMethodStatisticsService(
    startDate,
    endDate,
  );

  res.status(200).json({
    status: "success",
    data: {
      period,
      paymentMethods,
    },
  });
});

const getRecentOrders = asyncWrapper(async (req, res) => {
  const { limit = 5 } = req.query;

  const parsedLimit = Number(limit);

  if (!Number.isInteger(parsedLimit) || parsedLimit <= 0 || parsedLimit > 20) {
    throw new ApiError(400, "Limit must be an integer between 1 and 20.");
  }

  const recentOrders = await getRecentOrdersService(parsedLimit);

  res.status(200).json({
    status: httpStatusText.SUCCESS,
    data: {
      recentOrders,
    },
  });
});

const getLowStockAlerts = asyncWrapper(async (req, res) => {
  const { threshold = 5, limit = 10 } = req.query;

  const parsedThreshold = Number(threshold);
  const parsedLimit = Number(limit);

  if (!Number.isInteger(parsedThreshold) || parsedThreshold < 0) {
    throw new ApiError(400, "Threshold must be a non-negative integer.");
  }

  if (!Number.isInteger(parsedLimit) || parsedLimit <= 0 || parsedLimit > 20) {
    throw new ApiError(400, "Limit must be an integer between 1 and 20.");
  }

  const lowStockAlerts = await getLowStockAlertsService(
    parsedThreshold,
    parsedLimit,
  );

  res.status(200).json({
    status: httpStatusText.SUCCESS,
    results: lowStockAlerts.length,
    data: {
      lowStockAlerts,
    },
  });
});

module.exports = {
  getDashboardStatistics,
  getRevenueOverTime,
  getSalesPerformance,
  getTopSellingProducts,
  getSalesByCategory,
  getPaymentMethods,
  getRecentOrders,
  getLowStockAlerts,
};
