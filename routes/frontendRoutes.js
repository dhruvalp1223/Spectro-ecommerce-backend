const customerAuthRoutes = require("./frontend/customerAuthRoutes");
const customerInfoRoutes = require("./frontend/customerInfoRoutes");
const homePageRoutes = require("./frontend/homePageRoutes");
const manufacturerRoutes = require("./frontend/manufacturerRoutes");
const productTagInfoRoutes = require("./frontend/productTagInfoRoutes");
const productDetailsRoutes = require("./frontend/productDetailsRoutes");
const categoryRoutes = require("./frontend/categoryDetailsRoutes");
const contactusRoutes = require("./frontend/contactusRoutes");
const orderRoutes = require("./frontend/orderRoutes");









module.exports = [
  { path: "/", handler: customerAuthRoutes },
  { path: "/customer", handler: customerInfoRoutes },
  { path: "/home", handler: homePageRoutes },
  { path: "/manufacturer", handler: manufacturerRoutes },
  { path: "/producttag", handler: productTagInfoRoutes },
  { path: "/product", handler: productDetailsRoutes },
  { path: "/category", handler: categoryRoutes },
  { path: "/contactus", handler: contactusRoutes },
  { path: "/order", handler: orderRoutes },







];
