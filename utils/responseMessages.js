
module.exports = {
  ActiveDeactiveSuccess: { code: 200, message: "ActiveDeactive Successfully" },
  ValidationError: { code: 410, message: "ValidationError" },
  InvalidMenu: { code: 405, message: "InvalidMenu" },
  InvalidRole: { code: 405, message: "InvalidRole" },
  NotValid: { code: 410, message: "NotValid Request" },
  BadRequest: { code: 405, message: "BadRequest" },
  ValidationRequired: { code: 405, message: "ValidationRequired" },
  InvalidPassword: { code: 405, message: "InvalidPassword" },
  PasswordMismatch: { code: 400, message: "PasswordMismatch" },
  InvalidRequest: { code: 410, message: "InvalidRequest" },
  RequiredField: { code: 410, message: "Field is required" },
  AlreadyExist: { code: 405, message: 'already exists' },
  InternalServerError: { code: 500, message: "Something went wrong!" },
  UserRegistrationSuccess: { code: 200, message: "Register Successfully." },
  ForgotPassword: {
    code: 200,
    message: "OTP Send to your registered email Id.",
  },
  OtpExpired: {
    code: 450,
    message: "OTP Expired.",
  },
  InvalidOtp: {
    code: 500,
    message: "InvalidOtp.",
  },
  EmailVerified: {
    code: 200,
    message: "Your email is not verified, please verify your email",
  },
  EmailAlreadyExist: { code: 11000, message: 'Email already exists' },
  NoBannerFound: { code: 1006, message: "No BannerData found." },
  UserUpdateFail: {
    code: 1010,
    message: "Failed to update user details. Please try again later.",
  },
  PasswordChangeSuccess: { code: 200, message: "Password has been updated" },
  BannerDataSuccess: { code: 200, message: "Banner Data Save Successfully" },
  RoleTypeInsertFail: {
    code: 1005,
    message: "Failed to insert role details. Please try again later.",
  },
  BannerDataAlreadyExist: { code: 1010, message: "Banner Data already exists" },
  AllReadyExist: { code: 1005, message: "Already exists." },
  NoSeshTypeFound: { code: 1006, message: "No seshType found" },
  NoSparesFound: { code: 1010, message: "No spares data found" },
  NoSpareModelFound: { code: 1010, message: "No spare model data found" },
  NoServiceFound: { code: 1010, message: "No service data found" },
  NotFound: { code: 404, message: "Not found" },
  NoBlogDataFound: { code: 1010, message: "No blog data found" },
  NoUserFound: { code: 1006, message: "No user found." },
  InvalidCredential: { code: 1007, message: "Invalid username or password." },
  InvalidEmail: { code: 550, message: "Invalid email address." },
  InvalidOldPassword: { code: 1007, message: "Invalid old password." },
  LoginSuccess: { code: 200, message: "Login successfully." },
  LoginAgain: { code: 200, message: "Please login." },
  PleaseLoginAgain: { code: 1014, message: "Please login." },
  Success: { code: 200, message: "Success." },
  Fail: { code: 1010, message: "Fail....." },
  ExistUser: { code: 1011, message: "Mobile number already exists." },
  YourPaymentAlreadyDone: {
    code: 1011,
    message: "Your paid amount is more than remaining amount",
  },
  ExistBookNowId: { code: 1011, message: "Your Order already exists." },
  ExistUserName: { code: 1011, message: "User Name not available." },
  ExistSlugName: { code: 1011, message: "Slug Name not available." },
  ExistEmail: { code: 1011, message: "Email already exists." },
  ExistMobile: { code: 1011, message: "Mobile already exists." },
  UserNotActivated: { code: 1012, message: "User is not activated yet." },
  SomethingWrong: {
    code: 1013,
    message: "Oops! something went wrong, please try again later.",
  },
  MissingDeviceTokenParameter: {
    code: 1015,
    message: "Missing device token parameters.",
  },
  SubscriptionPlanExist: {
    code: 1011,
    message: "Subscription Plan exists, deactivate previous plan",
  },
  PortfolioSaveSuccess: { code: 200, message: "Portfolio saved successfully" },
  PortfolioUpdateSuccess: {
    code: 200,
    message: "Portfolio updated successfully",
  },
  Unauthorized: { code: 401, message: "Unauthorized access." },


  //language resource Messages  
  languageAddSuccess: { code: 200, message: "language Added Successfully." },
  languageUpdateSuccess: { code: 200, message: "language Updated Successfully." },
  languageDeleteSuccess: { code: 200, message: "language Deleted Successfully." },
  languageGetAllDataSuccess: { code: 200, message: "language Get All Data Successfully." },
  languageGetDataByIdSuccess: { code: 200, message: "language Data Get Successfully." },
  languageNotFound: { code: 404, message: " Language Not found" },

  //resources resource Messages  
  resourceAddSuccess: { code: 200, message: "resource Added Successfully." },
  resourceUpdateSuccess: { code: 200, message: "resource Updated Successfully." },
  resourceDeleteSuccess: { code: 200, message: "resource Deleted Successfully." },
  resourceGetAllDataSuccess: { code: 200, message: "resource Get All Data Successfully." },
  resourceGetDataByIdSuccess: { code: 200, message: "resource Data Get Successfully." },
  resourceNotFound: { code: 404, message: " resource Not found" },


  //Role
  RoleAddSuccess: { code: 200, message: "Role Added Successfully." },
  RoleUpdateSuccess: { code: 200, message: "Role Updated Successfully." },
  RoleDeleteSuccess: { code: 200, message: "Role Deleted Successfully." },
  RoleGetAllDataSuccess: { code: 200, message: "Role Get All Data Successfully." },
  RoleGetDataByIdSuccess: { code: 200, message: "Role Data Get Successfully." },
  RoleNotFound: { code: 404, message: "Role Not found" },

  //General Setting
  GeneralSettingAddandUpdateSuccess: { code: 200, message: "GeneralSetting Add and Update Successfully." },
  GeneralSettingGetSuccess: { code: 200, message: "GeneralSetting get Successfully." },
  GeneralSettingNotFound: { code: 404, message: "GeneralSetting Not found" },

  //Currency
  CurrencyAddSuccess: { code: 200, message: "Currency Added Successfully." },
  CurrencyUpdateSuccess: { code: 200, message: "Currency Updated Successfully." },
  CurrencyDeleteSuccess: { code: 200, message: "Currency Deleted Successfully." },
  CurrencyGetAllDataSuccess: { code: 200, message: "Currency Get All Data Successfully." },
  CurrencyGetDataByIdSuccess: { code: 200, message: "Currency Data Get Successfully." },
  CurrencyNotFound: { code: 404, message: "Currency Not found" },

  //Menu
  MenuAddSuccess: { code: 200, message: "Menu Added Successfully." },
  MenuUpdateSuccess: { code: 200, message: "Menu Updated Successfully." },
  MenuDeleteSuccess: { code: 200, message: "Menu Deleted Successfully." },
  MenuGetAllDataSuccess: { code: 200, message: "Menu Get All Data Successfully." },
  MenuGetDataByIdSuccess: { code: 200, message: "Menu Data Get Successfully." },
  MenuNotFound: { code: 404, message: "Menu Not found" },

  //Country
  CountryAddSuccess: { code: 200, message: "Country Added Successfully." },
  CountryUpdateSuccess: { code: 200, message: "Country Updated Successfully." },
  CountryDeleteSuccess: { code: 200, message: "Country Deleted Successfully." },
  CountryGetAllDataSuccess: { code: 200, message: "Country Get All Data Successfully." },
  CountryGetDataByIdSuccess: { code: 200, message: "Country Data Get Successfully." },
  CountryNotFound: { code: 404, message: "Country Not found" },

  //State
  StateAddSuccess: { code: 200, message: "State Added Successfully." },
  StateUpdateSuccess: { code: 200, message: "State Updated Successfully." },
  StateDeleteSuccess: { code: 200, message: "State Deleted Successfully." },
  StateGetAllDataSuccess: { code: 200, message: "State Get All Data Successfully." },
  StateGetDataByIdSuccess: { code: 200, message: "State Data Get Successfully." },
  StateNotFound: { code: 404, message: "State Not found" },


  //EmailAccount
  EmailAccountAddSuccess: { code: 200, message: "EmailAccount Added Successfully." },
  EmailAccountUpdateSuccess: { code: 200, message: "EmailAccount Updated Successfully." },
  EmailAccountDeleteSuccess: { code: 200, message: "EmailAccount Deleted Successfully." },
  EmailAccountGetAllDataSuccess: { code: 200, message: "EmailAccount Get All Data Successfully." },
  EmailAccountGetDataByIdSuccess: { code: 200, message: "EmailAccount Data Get Successfully." },
  EmailAccountNotFound: { code: 404, message: "EmailAccount Not found" },

  //User
  UserAddSuccess: { code: 200, message: "User Added Successfully." },
  UserUpdateSuccess: { code: 200, message: "User Updated Successfully." },
  UserDeleteSuccess: { code: 200, message: "User Deleted Successfully." },
  UserGetAllDataSuccess: { code: 200, message: "User Get All Data Successfully." },
  UserGetDataByIdSuccess: { code: 200, message: "User Data Get Successfully." },
  UserNotFound: { code: 404, message: "User Not found" },

  //Manufacturer
  ManufacturerAddSuccess: { code: 200, message: "Manufacturer Added Successfully." },
  ManufacturerUpdateSuccess: { code: 200, message: "Manufacturer Updated Successfully." },
  ManufacturerDeleteSuccess: { code: 200, message: "Manufacturer Deleted Successfully." },
  ManufacturerGetAllDataSuccess: { code: 200, message: "Manufacturer Get All Data Successfully." },
  ManufacturerGetDataByIdSuccess: { code: 200, message: "Manufacturer Data Get Successfully." },
  ManufacturerNotFound: { code: 404, message: "Manufacturer Not found" },

  //Category
  CategoryAddSuccess: { code: 200, message: "Category Added Successfully." },
  CategoryUpdateSuccess: { code: 200, message: "Category Updated Successfully." },
  CategoryDeleteSuccess: { code: 200, message: "Category Deleted Successfully." },
  CategoryGetAllDataSuccess: { code: 200, message: "Category Get All Data Successfully." },
  CategoryGetDataByIdSuccess: { code: 200, message: "Category Data Get Successfully." },
  CategoryNotFound: { code: 404, message: "Category Not found" },
  ParentCategoryNotFound: { code: 404, message: "Parent Category Not found" },
  CategoryCannotBeItsOwnParent: { code: 410, message: "Category cannot be its own parent" },
  CircularDependencyDetected: { code: 410, message: "parent category can not be own child parent" },

  //ProductAttribute
  ProductAttributeAddSuccess: { code: 200, message: "ProductAttribute Added Successfully." },
  ProductAttributeUpdateSuccess: { code: 200, message: "ProductAttribute Updated Successfully." },
  ProductAttributeActiveDeactiveSuccess: { code: 200, message: "ProductAttribute Avtive DeActive Successfully." },
  ProductAttributeGetAllDataSuccess: { code: 200, message: "ProductAttribute Get All Data Successfully." },
  ProductAttributeGetDataByIdSuccess: { code: 200, message: "ProductAttribute Data Get Successfully." },
  ProductAttributeNotFound: { code: 404, message: "ProductAttribute Not found" },

  //PredefinedProductAttribute
  PredefinedProductAttributeAddSuccess: { code: 200, message: "PredefinedProductAttribute Added Successfully." },
  PredefinedProductAttributeUpdateSuccess: { code: 200, message: "PredefinedProductAttribute Updated Successfully." },
  PredefinedProductAttributeActiveDeactiveSuccess: { code: 200, message: "PredefinedProductAttribute Avtive DeActive Successfully." },
  PredefinedProductAttributeGetAllDataSuccess: { code: 200, message: "PredefinedProductAttribute Get All Data Successfully." },
  PredefinedProductAttributeGetDataByIdSuccess: { code: 200, message: "PredefinedProductAttribute Data By Id Get Successfully." },
  PredefinedProductAttributeNotFound: { code: 404, message: "PredefinedProductAttribute Not found" },

  //PredefinedProductAttribute
  SpecificationAttributeGroupAddSuccess: { code: 200, message: "SpecificationAttributeGroup Added Successfully." },
  SpecificationAttributeGroupUpdateSuccess: { code: 200, message: "SpecificationAttributeGroup Updated Successfully." },
  SpecificationAttributeGroupActiveDeactiveSuccess: { code: 200, message: "SpecificationAttributeGroup Avtive DeActive Successfully." },
  SpecificationAttributeGroupGetAllDataSuccess: { code: 200, message: "SpecificationAttributeGroup Get All Data Successfully." },
  SpecificationAttributeGroupGetDataByIdSuccess: { code: 200, message: "SpecificationAttributeGroup Data By Id Get Successfully." },
  SpecificationAttributeGroupNotFound: { code: 404, message: "SpecificationAttributeGroup Not found" },

  //All Model
  AddSuccess: { code: 200, message: "Added Successfully." },
  UpdateSuccess: { code: 200, message: "Updated Successfully." },
  ActiveDeactiveSuccess: { code: 200, message: "Active DeActive Successfully." },
  MultiActiveDeactiveSuccess: { code: 200, message: "Multi Active DeActive Successfully." },
  GetAllDataSuccess: { code: 200, message: "Get All Data Successfully." },
  GetDataByIdSuccess: { code: 200, message: "Get Data By Id Successfully." },
}; 