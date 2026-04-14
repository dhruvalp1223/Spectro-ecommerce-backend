const express = require('express');
const router = express.Router();
const Product = require('../../models/Product')
const productController = require('../../controllers/admin/productController');
const verifyToken = require('../../middleware/authMiddleware');
const validate = require('../../middleware/validationMiddleware')
const RelatedProduct = require('../../models/RelatedProduct')
const ProductSpecificationAttribute = require('../../models/SpecificationAttributeMapping')
const ProductAttributeMapping = require('../../models/ProductAttributeMapping')
const ProductAttributePredefinedValueMapping = require('../../models/ProductAttributeValueMapping')

const relatedProductController = require('../../controllers/admin/relatedProductController');
const productSpecificationAttrController = require('../../controllers/admin/SpecificationAttributeMappingController');
const productAttributeMappingController = require('../../controllers/admin/productAttributeMappingController');
const productAttributePredefinedValueMappingController = require('../../controllers/admin/productAttributePredefinedValueMappingController');

//Product
router.post('/addProduct', verifyToken, validate(Product), productController.addProduct);
router.post('/updateProduct', verifyToken, validate(Product), productController.updateProduct);
router.get('/getAllProduct', verifyToken, productController.getAllProduct);
router.get('/getProductById/:id', verifyToken, productController.getProductById);
router.post('/ProductMultiActiveDeactive', verifyToken, productController.ProductMultiActiveDeActive);


//Relatedproduct
router.post('/relatedproduct/addRelatedProduct', verifyToken, validate(RelatedProduct), relatedProductController.addRelatedProduct);
router.post('/relatedproduct/updateRelatedProduct', verifyToken, validate(RelatedProduct), relatedProductController.updateRelatedProduct);
router.get('/relatedproduct/getAllRelatedProducts', verifyToken, relatedProductController.getAllRelatedProducts);
router.post('/relatedproduct/RelatedProductActiveDeActive', verifyToken, relatedProductController.RelatedProductActiveDeActive);


//productSpecificationAttribute
router.post('/productSpecificationAttribute/addProductSpecificationAttribute', verifyToken, validate(ProductSpecificationAttribute), productSpecificationAttrController.addProductSpecificationAttribute);
router.post('/productSpecificationAttribute/updateProductSpecificationAttribute', verifyToken, validate(ProductSpecificationAttribute), productSpecificationAttrController.updateProductSpecificationAttribute);
router.get('/productSpecificationAttribute/getAllProductSpecificationAttribute', verifyToken, productSpecificationAttrController.getAllProductSpecificationAttribute);
router.get('/productSpecificationAttribute/getProductSpecificationAttributeById/:id', verifyToken, productSpecificationAttrController.getProductSpecificationAttributeById);
router.post('/productSpecificationAttribute/ProductSpecificationAttributeActiveDeActive', verifyToken, productSpecificationAttrController.ProductSpecificationAttributeActiveDeActive);

//ProductAttributeMapping
router.post('/productAttributeMapping/addProductAttributeMapping', verifyToken, validate(ProductAttributeMapping), productAttributeMappingController.addProductAttributeMapping);
router.post('/productAttributeMapping/updateProductAttributeMapping', verifyToken, validate(ProductAttributeMapping), productAttributeMappingController.updateProductAttributeMapping);
router.get('/productAttributeMapping/getAllProductAttributeMapping', verifyToken, productAttributeMappingController.getAllProductAttributeMapping);
router.get('/productAttributeMapping/getActiveProductAttributeMapping', verifyToken, productAttributeMappingController.getActiveProductAttributeMapping);
router.get('/productAttributeMapping/getProductAttributeMappingById/:id', verifyToken, productAttributeMappingController.getProductAttributeMappingById);
router.post('/productAttributeMapping/ProductAttributeMappingActiveDeActive', verifyToken, productAttributeMappingController.ProductAttributeMappingActiveDeActive);


//ProductAttributePredefinedValueMapping
router.post('/productAttributePredefinedValueMapping/addProductAttributePredefinedValueMapping', verifyToken, validate(ProductAttributePredefinedValueMapping), productAttributePredefinedValueMappingController.addProductAttributePredefinedValueMapping);
router.post('/productAttributePredefinedValueMapping/updateProductAttributePredefinedValueMapping', verifyToken, validate(ProductAttributePredefinedValueMapping), productAttributePredefinedValueMappingController.updateProductAttributePredefinedValueMapping);
router.get('/productAttributePredefinedValueMapping/getAllProductAttributePredefinedValueMapping', verifyToken, productAttributePredefinedValueMappingController.getAllProductAttributePredefinedValueMapping);
router.get('/productAttributePredefinedValueMapping/getActiveProductAttributePredefinedValueMapping', verifyToken, productAttributePredefinedValueMappingController.getActiveProductAttributePredefinedValueMapping);
router.get('/productAttributePredefinedValueMapping/getProductAttributePredefinedValueMappingById/:id', verifyToken, productAttributePredefinedValueMappingController.getProductAttributePredefinedValueMappingById);
router.post('/productAttributePredefinedValueMapping/ProductAttributePredefinedValueMappingActiveDeActive', verifyToken, productAttributePredefinedValueMappingController.ProductAttributePredefinedValueMappingActiveDeActive);
module.exports = router;