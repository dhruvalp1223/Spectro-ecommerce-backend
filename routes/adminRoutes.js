const authRoutes = require("./admin/authRoutes");
const languageRoutes = require("./admin/languageRoutes");
const resourceRoutes = require("./admin/resourceRoutes");
const roleMasterRoutes = require("./admin/roleMasterRoutes");
const userroleRoutes = require("./admin/userroleRoutes");
const menuMasterRoutes = require("./admin/menuMasterRoutes");
const rolePermissionRoutes = require("./admin/rolePermissionRoutes");
const userrolePermissionRoutes = require("./admin/userrolePermissionRoutes");
const emailAccountRoutes = require("./admin/emailAccountRoutes");
const currencyRoutes = require("./admin/currencyRoutes");
const generalSettingRoutes = require("./admin/generalSettingRoutes");
const countryRoutes = require("./admin/countryRoutes");
const stateRoutes = require("./admin/stateRoutes");
const manufacturerRoutes = require("./admin/manufacturerRoutes");
const categoryRoutes = require("./admin/categoryRoutes");
const productAttributeRoutes = require("./admin/productAttributeRoutes");
const ProductAttributeValueRoutes = require("./admin/ProductAttributeValueRoutes");
const specificationAttributeRoutes = require("./admin/specificationAttributeRoutes");
const productRoutes = require("./admin/productRoutes");
const multiMediaRoutes = require("./admin/multiMediaRoutes");
const customerRoleRoutes = require("./admin/customerRoleRoutes");
const customerRoutes = require("./admin/customerRoutes");
const contentManagementRoutes = require("./admin/contentManagementRoutes");
const warehouseRoutes = require("./admin/warehouseRoutes");
const productTagRoutes = require("./admin/productTagRoutes");
const sliderRoutes = require("./admin/sliderRoutes");
const categoryProductsRoutes = require("./admin/categoryProductsRoutes");
const manufactuerProductsRoutes = require("./admin/manufactuerProductsRoutes");
const orderRoutes = require("./admin/orderRoutes");
const orderNoteRoutes = require("./admin/orderNoteRoutes");
const shipmentRoutes = require("./admin/shipmentRoutes");






module.exports = [
  { path: "/", handler: authRoutes },
  { path: "/language", handler: languageRoutes },
  { path: "/resource", handler: resourceRoutes },
  { path: "/rolemaster", handler: roleMasterRoutes },
  { path: "/adminusers", handler: userroleRoutes },
  { path: "/menu", handler: menuMasterRoutes },
  { path: "/rolewisePermission", handler: rolePermissionRoutes },
  { path: "/userrolewisePermission", handler: userrolePermissionRoutes },
  { path: "/emailaccount", handler: emailAccountRoutes },
  { path: "/currency", handler: currencyRoutes },
  { path: "/generalsetting", handler: generalSettingRoutes },
  { path: "/country", handler: countryRoutes },
  { path: "/state", handler: stateRoutes },
  { path: "/manufacturer", handler: manufacturerRoutes },
  { path: "/category", handler: categoryRoutes },
  { path: "/productAttribute", handler: productAttributeRoutes },
  { path: "/predefinedProductAttribute", handler: ProductAttributeValueRoutes },
  { path: "/", handler: specificationAttributeRoutes },
  { path: "/product", handler: productRoutes },
  { path: "/slider", handler: sliderRoutes },
  { path: "/producttag", handler: productTagRoutes },
  { path: "/multimedia", handler: multiMediaRoutes },
  { path: "/customerrole", handler: customerRoleRoutes },
  { path: "/customer", handler: customerRoutes },
  { path: "/contentmanagement", handler: contentManagementRoutes },
  { path: "/settings", handler: warehouseRoutes },
  { path: "/categoryProducts", handler: categoryProductsRoutes },
  { path: "/manufacturerProducts", handler: manufactuerProductsRoutes },
  { path: "/order", handler: orderRoutes },
  { path: "/orderNote", handler: orderNoteRoutes },
  { path: "/shipment", handler: shipmentRoutes },





];
