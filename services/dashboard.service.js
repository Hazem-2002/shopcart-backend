const OrderModel = require("../models/order.model");
const UserModel = require("../models/users.model");
const ProductModel = require("../models/product.model");
const CategoryModel = require("../models/category.model");

const getRevenueStatisticsService = async (startDate, endDate) => {
  const duration = endDate.getTime() - startDate.getTime();

  const previousStartDate = new Date(startDate.getTime() - duration);
  const previousEndDate = new Date(startDate);

  // Today's date range
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const tomorrowStart = new Date(todayStart);
  tomorrowStart.setDate(tomorrowStart.getDate() + 1);

  const revenueMatch = {
    paymentStatus: "paid",
    orderStatus: { $ne: "cancelled" },
  };

  const [currentRevenue, previousRevenue, todayRevenue] = await Promise.all([
    OrderModel.aggregate([
      {
        $match: {
          ...revenueMatch,
          paidAt: { $gte: startDate, $lt: endDate },
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: "$finalPrice" },
        },
      },
    ]),

    OrderModel.aggregate([
      {
        $match: {
          ...revenueMatch,
          paidAt: {
            $gte: previousStartDate,
            $lt: previousEndDate,
          },
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: "$finalPrice" },
        },
      },
    ]),

    OrderModel.aggregate([
      {
        $match: {
          ...revenueMatch,
          paidAt: {
            $gte: todayStart,
            $lt: tomorrowStart,
          },
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: "$finalPrice" },
        },
      },
    ]),
  ]);

  const currentPeriod = currentRevenue[0]?.total || 0;
  const previousPeriod = previousRevenue[0]?.total || 0;
  const today = todayRevenue[0]?.total || 0;

  const change =
    previousPeriod === 0
      ? 0
      : Number(
          (((currentPeriod - previousPeriod) / previousPeriod) * 100).toFixed(
            2,
          ),
        );

  return {
    currentPeriod: currentPeriod.toFixed(2),
    previousPeriod: previousPeriod.toFixed(2),
    today: today.toFixed(2),
    change,
    trend:
      currentPeriod > previousPeriod
        ? "up"
        : currentPeriod < previousPeriod
          ? "down"
          : "neutral",
  };
};

const getOrderStatisticsService = async (startDate, endDate) => {
  const duration = endDate.getTime() - startDate.getTime();

  const previousStartDate = new Date(startDate.getTime() - duration);
  const previousEndDate = new Date(startDate);

  // Today's date range
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const tomorrowStart = new Date(todayStart);
  tomorrowStart.setDate(tomorrowStart.getDate() + 1);

  const [currentOrders, previousOrders, todayOrders, ordersStatistics] =
    await Promise.all([
      OrderModel.countDocuments({
        createdAt: {
          $gte: startDate,
          $lt: endDate,
        },
      }),

      OrderModel.countDocuments({
        createdAt: {
          $gte: previousStartDate,
          $lt: previousEndDate,
        },
      }),

      OrderModel.countDocuments({
        createdAt: {
          $gte: todayStart,
          $lt: tomorrowStart,
        },
      }),

      OrderModel.aggregate([
        {
          $group: {
            _id: null,

            pending: {
              $sum: {
                $cond: [{ $eq: ["$orderStatus", "pending"] }, 1, 0],
              },
            },

            processing: {
              $sum: {
                $cond: [{ $eq: ["$orderStatus", "processing"] }, 1, 0],
              },
            },

            shipped: {
              $sum: {
                $cond: [{ $eq: ["$orderStatus", "shipped"] }, 1, 0],
              },
            },

            delivered: {
              $sum: {
                $cond: [{ $eq: ["$orderStatus", "delivered"] }, 1, 0],
              },
            },

            cancelled: {
              $sum: {
                $cond: [{ $eq: ["$orderStatus", "cancelled"] }, 1, 0],
              },
            },
          },
        },
        {
          $project: {
            _id: 0,
            pending: 1,
            processing: 1,
            shipped: 1,
            delivered: 1,
            cancelled: 1,
          },
        },
      ]),
    ]);

  const currentPeriod = currentOrders;
  const previousPeriod = previousOrders;

  const change =
    previousPeriod === 0
      ? 0
      : Number(
          (((currentPeriod - previousPeriod) / previousPeriod) * 100).toFixed(
            2,
          ),
        );

  return {
    total: {
      currentPeriod,
      previousPeriod,
      today: todayOrders,
      change,
      trend:
        currentPeriod > previousPeriod
          ? "up"
          : currentPeriod < previousPeriod
            ? "down"
            : "neutral",
    },

    status: ordersStatistics[0] || {
      pending: 0,
      processing: 0,
      shipped: 0,
      delivered: 0,
      cancelled: 0,
    },
  };
};

const getUserStatisticsService = async () => {
  const [usersStatistics] = await UserModel.aggregate([
    {
      $group: {
        _id: null,

        total: {
          $sum: 1,
        },

        customers: {
          $sum: {
            $cond: [{ $eq: ["$role", "user"] }, 1, 0],
          },
        },

        admins: {
          $sum: {
            $cond: [{ $eq: ["$role", "admin"] }, 1, 0],
          },
        },

        superAdmins: {
          $sum: {
            $cond: [{ $eq: ["$role", "super-admin"] }, 1, 0],
          },
        },
      },
    },
    {
      $project: {
        _id: 0,
        total: 1,
        customers: 1,
        admins: 1,
        superAdmins: 1,
      },
    },
  ]);

  return (
    usersStatistics || {
      total: 0,
      customers: 0,
      admins: 0,
      superAdmins: 0,
    }
  );
};

const getProductInventoryStatisticsService = async () => {
  const [productsStatistics] = await ProductModel.aggregate([
    {
      $group: {
        _id: null,

        total: {
          $sum: 1,
        },

        inStock: {
          $sum: {
            $cond: [{ $gt: ["$quantity", 0] }, 1, 0],
          },
        },

        outOfStock: {
          $sum: {
            $cond: [{ $eq: ["$quantity", 0] }, 1, 0],
          },
        },
      },
    },
    {
      $project: {
        _id: 0,
        total: 1,
        inStock: 1,
        outOfStock: 1,
      },
    },
  ]);

  return (
    productsStatistics || {
      total: 0,
      inStock: 0,
      outOfStock: 0,
    }
  );
};

const getRevenueOverTimeService = async (startDate, endDate, period) => {
  // Determine chart granularity
  const unit = period.slice(-1);
  const format = unit === "d" ? "%Y-%m-%d" : "%Y-%m";

  const revenue = await OrderModel.aggregate([
    {
      $match: {
        paymentStatus: "paid",
        orderStatus: { $ne: "cancelled" },
        paidAt: {
          $gte: startDate,
          $lt: endDate,
        },
      },
    },

    {
      $group: {
        _id: {
          $dateToString: {
            format,
            date: "$paidAt",
            timezone: "Africa/Cairo",
          },
        },

        revenue: {
          $sum: "$finalPrice",
        },

        orders: {
          $sum: 1,
        },
      },
    },

    {
      $sort: {
        _id: 1,
      },
    },

    {
      $project: {
        _id: 0,
        date: "$_id",
        revenue: { $round: ["$revenue", 2] },
        orders: 1,
      },
    },
  ]);

  // Map existing revenue data
  const revenueMap = new Map(revenue.map((item) => [item.date, item]));

  // Fill missing dates using UTC
  const result = [];
  const currentDate = new Date(startDate);

  while (currentDate < endDate) {
    const date =
      unit === "d"
        ? currentDate.toISOString().slice(0, 10)
        : currentDate.toISOString().slice(0, 7);

    result.push(
      revenueMap.get(date) || {
        date,
        revenue: 0,
        orders: 0,
      },
    );

    if (unit === "d") {
      currentDate.setUTCDate(currentDate.getUTCDate() + 1);
    } else {
      currentDate.setUTCMonth(currentDate.getUTCMonth() + 1);
    }
  }

  return result;
};

const getSalesPerformanceService = async (startDate, endDate) => {
  const salesPerformance = await OrderModel.aggregate([
    {
      $match: {
        paymentStatus: "paid",
        orderStatus: { $ne: "cancelled" },
        paidAt: {
          $gte: startDate,
          $lt: endDate,
        },
      },
    },

    {
      $group: {
        _id: null,

        totalRevenue: {
          $sum: "$finalPrice",
        },

        totalOrders: {
          $sum: 1,
        },
      },
    },

    {
      $project: {
        _id: 0,

        totalRevenue: {
          $round: ["$totalRevenue", 2],
        },

        totalOrders: 1,

        averageOrderValue: {
          $round: [
            {
              $cond: [
                { $gt: ["$totalOrders", 0] },
                { $divide: ["$totalRevenue", "$totalOrders"] },
                0,
              ],
            },
            2,
          ],
        },
      },
    },
  ]);

  return (
    salesPerformance[0] || {
      totalRevenue: 0,
      totalOrders: 0,
      averageOrderValue: 0,
    }
  );
};

const getTopSellingProductsService = async (startDate, endDate) => {
  const topSellingProducts = await OrderModel.aggregate([
    // Get paid and non-cancelled orders within the selected period
    {
      $match: {
        paymentStatus: "paid",
        orderStatus: { $ne: "cancelled" },
        paidAt: {
          $gte: startDate,
          $lt: endDate,
        },
      },
    },

    // Split cart items into separate documents
    {
      $unwind: "$cartItems",
    },

    // Group sales by product
    {
      $group: {
        _id: "$cartItems.product._id",

        name: {
          $first: "$cartItems.product.name",
        },

        sku: {
          $first: "$cartItems.product.sku",
        },

        productCover: {
          $first: "$cartItems.product.productCover.image_url",
        },

        totalSold: {
          $sum: "$cartItems.quantity",
        },

        totalRevenue: {
          $sum: "$cartItems.totalItemPriceAfterDiscount",
        },
      },
    },

    // Sort by quantity sold
    {
      $sort: {
        totalSold: -1,
      },
    },

    // Get top 10 products
    {
      $limit: 10,
    },

    // Format response
    {
      $project: {
        _id: 0,
        productId: "$_id",
        name: 1,
        sku: 1,
        productCover: 1,
        totalSold: 1,
        totalRevenue: {
          $round: ["$totalRevenue", 2],
        },
      },
    },
  ]);

  return topSellingProducts;
};

const getCategorySalesStatisticsService = async (startDate, endDate) => {
  const salesByCategory = await OrderModel.aggregate([
    {
      $match: {
        paymentStatus: "paid",
        orderStatus: { $ne: "cancelled" },
        paidAt: {
          $gte: startDate,
          $lt: endDate,
        },
      },
    },

    {
      $unwind: "$cartItems",
    },

    {
      $group: {
        _id: "$cartItems.product.category",

        totalSold: {
          $sum: "$cartItems.quantity",
        },

        totalRevenue: {
          $sum: "$cartItems.totalItemPriceAfterDiscount",
        },
      },
    },

    {
      $lookup: {
        from: CategoryModel.collection.name,
        localField: "_id",
        foreignField: "_id",
        as: "category",
      },
    },

    {
      $unwind: "$category",
    },

    {
      $project: {
        _id: 0,

        categoryId: "$_id",
        categoryName: "$category.name",
        categorySlug: "$category.slug",
        categoryImage: "$category.image.image_url",

        totalSold: 1,

        totalRevenue: {
          $round: ["$totalRevenue", 2],
        },
      },
    },

    {
      $sort: {
        totalRevenue: -1,
      },
    },
  ]);

  return salesByCategory;
};

const getPaymentMethodStatisticsService = async (startDate, endDate) => {
  const paymentMethods = await OrderModel.aggregate([
    {
      $match: {
        paymentStatus: "paid",
        orderStatus: { $ne: "cancelled" },
        paymentMethod: { $ne: "online_payment" },
        paidAt: {
          $gte: startDate,
          $lt: endDate,
        },
      },
    },

    {
      $group: {
        _id: "$paymentMethod",

        totalOrders: {
          $sum: 1,
        },

        totalRevenue: {
          $sum: "$finalPrice",
        },
      },
    },

    {
      $group: {
        _id: null,

        totalRevenue: {
          $sum: "$totalRevenue",
        },

        methods: {
          $push: {
            paymentMethod: "$_id",
            totalOrders: "$totalOrders",
            totalRevenue: "$totalRevenue",
          },
        },
      },
    },

    {
      $unwind: "$methods",
    },

    {
      $project: {
        _id: 0,

        paymentMethod: "$methods.paymentMethod",
        totalOrders: "$methods.totalOrders",

        totalRevenue: {
          $round: ["$methods.totalRevenue", 2],
        },

        percentage: {
          $round: [
            {
              $multiply: [
                {
                  $divide: ["$methods.totalRevenue", "$totalRevenue"],
                },
                100,
              ],
            },
            2,
          ],
        },
      },
    },

    {
      $sort: {
        totalRevenue: -1,
      },
    },
  ]);

  return paymentMethods;
};

const getRecentOrdersService = async (limit = 5) => {
  const recentOrders = await OrderModel.find({
    paymentMethod: { $ne: "online_payment" },
  })
    .sort({ createdAt: -1 })
    .limit(limit)
    .select(
      "_id user.name user.email quantity finalPrice paymentMethod paymentStatus orderStatus createdAt",
    )
    .lean();

  return recentOrders.map((order) => ({
    orderId: order._id,
    orderNumber: order._id.toString().slice(-8).toUpperCase(),
    customer: {
      name: order.user.name,
      email: order.user.email,
    },
    totalItems: order.quantity,
    finalPrice: order.finalPrice,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    orderStatus: order.orderStatus,
    createdAt: order.createdAt,
  }));
};

const getLowStockAlertsService = async (threshold = 5, limit = 10) => {
  const lowStockAlerts = await ProductModel.find({
    quantity: { $lte: threshold },
  })
    .sort({ quantity: 1 })
    .limit(limit)
    .select("_id name sku productCover.image_url quantity")
    .lean();

  return lowStockAlerts.map((product) => ({
    productId: product._id,
    name: product.name,
    sku: product.sku,
    productCover: product.productCover?.image_url,
    quantity: product.quantity,
    stockStatus: product.quantity === 0 ? "out-of-stock" : "low-stock",
  }));
};

module.exports = {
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
};
