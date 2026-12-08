// Master Seed Data for Firebase Cloud Firestore & Authentication

const products33 = [
  { id: 1, product_code: 'TONCP02', name_gu: 'TAAZA 500X24 ML', name_en: 'Taaza 500ml x 24', rate: 29.00, mrp: 29.00, ada: 663.48, retailer: 29.00, pack_type: '500 ml', base_quantity: 24, default_fat: 4.0, default_snf: 8.5, is_active: true, is_favorite: true, image_url: 'images/pro1.jpeg' },
  { id: 2, product_code: 'TONCP35', name_gu: 'CHAI 500X24 ML', name_en: 'Chai 500ml x 24', rate: 29.00, mrp: 29.00, ada: 662.48, retailer: 29.00, pack_type: '500 ml', base_quantity: 24, default_fat: 4.0, default_snf: 8.5, is_active: true, is_favorite: true, image_url: 'images/pro1.jpeg' },
  { id: 3, product_code: 'TONCP28', name_gu: 'CHAI 1X12 LTR', name_en: 'Chai 1x12 Ltr', rate: 57.00, mrp: 57.00, ada: 650.40, retailer: 57.00, pack_type: '1 Ltr', base_quantity: 12, default_fat: 4.0, default_snf: 8.5, is_active: true, is_favorite: true, image_url: 'images/pro2.png' },
  { id: 4, product_code: 'TONIP14', name_gu: 'TAAZA 6 LTR', name_en: 'Taaza 6 Ltr', rate: 315.00, mrp: 315.00, ada: 619.20, retailer: 315.00, pack_type: '6 Ltr', base_quantity: 2, default_fat: 4.0, default_snf: 8.5, is_active: true, is_favorite: false, image_url: 'images/pro2.png' },
  { id: 5, product_code: 'FCLCP01', name_gu: 'GOLD 500 X24 ML', name_en: 'Gold 500ml x 24', rate: 35.00, mrp: 35.00, ada: 806.88, retailer: 35.00, pack_type: '500 ml', base_quantity: 24, default_fat: 6.5, default_snf: 9.0, is_active: true, is_favorite: true, image_url: 'images/pro1.jpeg' },
  { id: 6, product_code: 'FCLIP09', name_gu: 'GOLD 6 LTR', name_en: 'Gold 6 Ltr', rate: 396.00, mrp: 395.00, ada: 774.00, retailer: 396.00, pack_type: '6 Ltr', base_quantity: 2, default_fat: 6.5, default_snf: 9.0, is_active: true, is_favorite: false, image_url: 'images/pro2.png' },
  { id: 7, product_code: 'BFMCP09', name_gu: 'Amul Buffalo Milk 24x500 ml (6%)', name_en: 'Amul Buffalo Milk 24x500 ml (6%)', rate: 36.00, mrp: 36.00, ada: 824.28, retailer: 36.00, pack_type: '500 ml', base_quantity: 24, default_fat: 6.0, default_snf: 9.0, is_active: true, is_favorite: false, image_url: 'images/pro1.jpeg' },
  { id: 8, product_code: 'BFMCP11', name_gu: 'Amul Buffalo Milk 2x6 L (6%)', name_en: 'Amul Buffalo Milk 2x6 L (6%)', rate: 402.00, mrp: 402.00, ada: 786.00, retailer: 402.00, pack_type: '6 Ltr', base_quantity: 2, default_fat: 6.0, default_snf: 9.0, is_active: true, is_favorite: false, image_url: 'images/pro2.png' },
  { id: 9, product_code: 'TSPCP02', name_gu: 'T.SP 12X1 LTR', name_en: 'T.SP 12x1 Ltr', rate: 66.00, mrp: 66.00, ada: 758.88, retailer: 66.00, pack_type: '1 Ltr', base_quantity: 12, default_fat: 4.5, default_snf: 8.8, is_active: true, is_favorite: true, image_url: 'images/pro2.png' },
  { id: 10, product_code: 'TONCP64', name_gu: 'AMUL TAAZA 60X150 ML POUCH', name_en: 'Amul Taaza 60x150 ml Pouch', rate: 10.00, mrp: 10.00, ada: 516.03, retailer: 10.00, pack_type: '150 ml', base_quantity: 60, default_fat: 3.5, default_snf: 8.5, is_active: true, is_favorite: true, image_url: 'images/pro1.jpeg' },
  { id: 11, product_code: 'CWMCP01', name_gu: 'AMUL COW MILK 24X500', name_en: 'Amul Cow Milk 24x500 ml', rate: 30.00, mrp: 30.00, ada: 684.72, retailer: 30.00, pack_type: '500 ml', base_quantity: 24, default_fat: 3.8, default_snf: 8.5, is_active: true, is_favorite: false, image_url: 'images/pro1.jpeg' },
  { id: 12, product_code: 'BMKGP10', name_gu: 'GOPAL B.M 24X300', name_en: 'Gopal B.M 24x300 ml', rate: 10.00, mrp: 9.00, ada: 207.77, retailer: 10.00, pack_type: '300 ml', base_quantity: 24, default_fat: 1.5, default_snf: 8.0, is_active: true, is_favorite: true, image_url: 'images/pro6.jpeg' },
  { id: 13, product_code: 'BMKGP12', name_gu: 'GOPAL BUTTER MILK 16X650 ML', name_en: 'Gopal Butter Milk 16x650 ml', rate: 20.00, mrp: 20.00, ada: 276.32, retailer: 20.00, pack_type: '650 ml', base_quantity: 14, default_fat: 1.5, default_snf: 8.0, is_active: true, is_favorite: false, image_url: 'images/pro6.jpeg' },
  { id: 14, product_code: 'BMKKT05', name_gu: 'GOPAL SOUR B.M 18X530', name_en: 'Gopal Sour B.M 18x530 ml', rate: 10.00, mrp: 10.00, ada: 142.20, retailer: 10.00, pack_type: '530 ml', base_quantity: 18, default_fat: 1.5, default_snf: 8.0, is_active: true, is_favorite: true, image_url: 'images/pro6.jpeg' },
  { id: 15, product_code: 'GOPDP05', name_gu: 'Gopal Dahi Pouch 30X400', name_en: 'Gopal Dahi Pouch 30x400 gm', rate: 35.00, mrp: 35.00, ada: 890.14, retailer: 35.00, pack_type: '400 gm', base_quantity: 30, default_fat: 3.5, default_snf: 8.5, is_active: true, is_favorite: false, image_url: 'images/pro7.jpg' },
  { id: 16, product_code: 'GOPDP06', name_gu: 'Gopal Dahi Pouch 12X1 KG', name_en: 'Gopal Dahi Pouch 12x1 Kg', rate: 78.00, mrp: 78.00, ada: 832.81, retailer: 78.00, pack_type: '1 Kg', base_quantity: 12, default_fat: 3.5, default_snf: 8.5, is_active: true, is_favorite: false, image_url: 'images/pro7.jpg' },
  { id: 17, product_code: 'GOPDP04', name_gu: 'Gopal Dahi Pouch 2X5 Kg', name_en: 'Gopal Dahi Pouch 2x5 Kg', rate: 360.00, mrp: 360.00, ada: 680.59, retailer: 360.00, pack_type: '5 Kg', base_quantity: 2, default_fat: 3.5, default_snf: 8.5, is_active: true, is_favorite: true, image_url: 'images/pro7.jpg' },
  { id: 18, product_code: 'GOPDC06', name_gu: 'GOPAL DAHI CUP 66X90 GM CRATE', name_en: 'Gopal Dahi Cup 66x90 gm Crate', rate: 11.00, mrp: 11.00, ada: 559.58, retailer: 11.00, pack_type: '90 gm', base_quantity: 48, default_fat: 3.5, default_snf: 8.5, is_active: true, is_favorite: true, image_url: 'images/pro7.webp' },
  { id: 19, product_code: 'GOPDC05', name_gu: 'Gopal Dahi cup 28X200', name_en: 'Gopal Dahi Cup 28x200 gm', rate: 25.00, mrp: 25.00, ada: 571.38, retailer: 25.00, pack_type: '200 gm', base_quantity: 22, default_fat: 3.5, default_snf: 8.5, is_active: true, is_favorite: false, image_url: 'images/pro7.webp' },
  { id: 20, product_code: 'BMKCP84', name_gu: 'Amul Pro. Buttermilk 30x400 mL Pouch', name_en: 'Amul Pro. Buttermilk 30x400 ml Pouch', rate: 15.00, mrp: 15.00, ada: 379.13, retailer: 15.00, pack_type: '400 ml', base_quantity: 30, default_fat: 1.5, default_snf: 8.0, is_active: true, is_favorite: false, image_url: 'images/pro6.jpeg' },
  { id: 21, product_code: 'BMKCP86', name_gu: 'Amul Pro. Buttermilk 16x650 mL Pouch', name_en: 'Amul Pro. Buttermilk 16x650 ml Pouch', rate: 20.00, mrp: 20.00, ada: 284.72, retailer: 20.00, pack_type: '650 ml', base_quantity: 16, default_fat: 1.5, default_snf: 8.0, is_active: true, is_favorite: true, image_url: 'images/pro6.jpeg' },
  { id: 22, product_code: 'BMKIP03', name_gu: 'Amul Buttermilk 6X2', name_en: 'Amul Buttermilk 6x2 Ltr', rate: 174.00, mrp: 174.00, ada: 322.42, retailer: 174.00, pack_type: '2 Ltr', base_quantity: 2, default_fat: 1.5, default_snf: 8.0, is_active: true, is_favorite: false, image_url: 'images/pro6.jpeg' },
  { id: 23, product_code: 'CUDCP168', name_gu: 'Amul Masti Dahi Pouch 30x380 gm Crate', name_en: 'Amul Masti Dahi Pouch 30x380 gm Crate', rate: 35.00, mrp: 35.00, ada: 890.14, retailer: 35.00, pack_type: '380 gm', base_quantity: 30, default_fat: 3.5, default_snf: 8.5, is_active: true, is_favorite: true, image_url: 'images/pro7.jpg' },
  { id: 24, product_code: 'CUDCP96', name_gu: 'AMUL MASTI DAHI 12x1 KG', name_en: 'Amul Masti Dahi 12x1 Kg', rate: 80.00, mrp: 80.00, ada: 854.10, retailer: 80.00, pack_type: '1 Kg', base_quantity: 12, default_fat: 3.5, default_snf: 8.5, is_active: true, is_favorite: true, image_url: 'images/pro7.jpg' },
  { id: 25, product_code: 'CUDBP01', name_gu: 'AMUL MASTI DAHI 5 KG', name_en: 'Amul Masti Dahi 5 Kg', rate: 365.00, mrp: 365.00, ada: 690.14, retailer: 365.00, pack_type: '5 Kg', base_quantity: 2, default_fat: 3.5, default_snf: 8.5, is_active: true, is_favorite: true, image_url: 'images/pro7.jpg' },
  { id: 26, product_code: 'CUDCP175', name_gu: 'Amul Masti Dahi Cup 48x80 gm Crate', name_en: 'Amul Masti Dahi Cup 48x80 gm Crate', rate: 10.00, mrp: 10.00, ada: 404.40, retailer: 10.00, pack_type: '80 gm', base_quantity: 48, default_fat: 3.5, default_snf: 8.5, is_active: true, is_favorite: true, image_url: 'images/pro7.webp' },
  { id: 27, product_code: 'CUDCP92', name_gu: 'Amul Masti Dahi Cup 28x200 Gm Crate', name_en: 'Amul Masti Dahi Cup 28x200 gm Crate', rate: 25.00, mrp: 25.00, ada: 571.38, retailer: 25.00, pack_type: '200 gm', base_quantity: 28, default_fat: 3.5, default_snf: 8.5, is_active: true, is_favorite: false, image_url: 'images/pro7.webp' },
  { id: 28, product_code: 'CUDCP170', name_gu: 'AMUL CREAMY DAHI 16x700 GM', name_en: 'Amul Creamy Dahi 16x700 gm', rate: 50.00, mrp: 50.00, ada: 682.40, retailer: 50.00, pack_type: '700 gm', base_quantity: 16, default_fat: 4.5, default_snf: 8.5, is_active: true, is_favorite: true, image_url: 'images/pro7.jpg' },
  { id: 29, product_code: 'CUDBP49', name_gu: 'AMUL CREAMY DAHI 2X5 KG', name_en: 'Amul Creamy Dahi 2x5 Kg', rate: 300.00, mrp: 300.00, ada: 7576.69, retailer: 300.00, pack_type: '5 Kg', base_quantity: 2, default_fat: 4.5, default_snf: 8.5, is_active: true, is_favorite: false, image_url: 'images/pro7.jpg' },
  { id: 30, product_code: 'CUDCP127', name_gu: 'AMUL BUCKET 6X1 KG', name_en: 'Amul Bucket 6x1 Kg', rate: 115.00, mrp: 115.00, ada: 2581.13, retailer: 115.00, pack_type: '1 Kg', base_quantity: 6, default_fat: 4.5, default_snf: 8.5, is_active: true, is_favorite: false, image_url: 'images/pro7.jpg' },
  { id: 31, product_code: 'FPRCP06', name_gu: 'Amul Fresh Paneer 60X100 gm', name_en: 'Amul Fresh Paneer 60x100 gm', rate: 47.00, mrp: 47.00, ada: 2408.28, retailer: 47.00, pack_type: '100 gm', base_quantity: 60, default_fat: 50.0, default_snf: 12.0, is_active: true, is_favorite: false, image_url: 'images/pro4.jpeg' },
  { id: 32, product_code: 'FPRCP04', name_gu: 'Amul Fresh Paneer Block 45x200 Gm Carton', name_en: 'Amul Fresh Paneer Block 45x200 gm Carton', rate: 92.00, mrp: 92.00, ada: 3995.56, retailer: 92.00, pack_type: '200 gm', base_quantity: 45, default_fat: 50.0, default_snf: 12.0, is_active: true, is_favorite: false, image_url: 'images/pro4.jpeg' },
  { id: 33, product_code: 'FPRCP03', name_gu: 'Amul Fresh Paneer Block 14x1 Kg', name_en: 'Amul Fresh Paneer Block 14x1 Kg', rate: 430.00, mrp: 430.00, ada: 5141.08, retailer: 430.00, pack_type: '1 Kg', base_quantity: 14, default_fat: 50.0, default_snf: 12.0, is_active: true, is_favorite: false, image_url: 'images/pro4.jpeg' }
];

const defaultShops33 = [
  { id: 1, shop_code: 'CUST-0001', name: 'ચામુંડા', mobile: '9825100001', village: 'Navagam', bank_name: 'State Bank of India', default_milk_type: 'cow', default_shift: 'both', selected_products: [1, 2, 3, 5, 12] },
  { id: 2, shop_code: 'CUST-0002', name: 'One stop mart', mobile: '9825100002', village: 'Gadhada', bank_name: 'Bank of Baroda', default_milk_type: 'cow', default_shift: 'બ', selected_products: [1, 2, 3] },
  { id: 3, shop_code: 'CUST-0003', name: 'અક્ષર', mobile: '9825100003', village: 'Pipardi', bank_name: 'State Bank of India', default_milk_type: 'cow', default_shift: 'સ', selected_products: [1, 3, 5] },
  { id: 4, shop_code: 'CUST-0004', name: 'દ્વારકાધીશ', mobile: '9825100004', village: 'Navagam', bank_name: 'HDFC Bank', default_milk_type: 'cow', default_shift: 'સ', selected_products: [1, 2, 4] },
  { id: 5, shop_code: 'CUST-0005', name: 'હરસિદ્ધિ', mobile: '9825100005', village: 'Mota Vadala', bank_name: 'Axis Bank', default_milk_type: 'cow', default_shift: 'બ', selected_products: [1, 2] },
  { id: 6, shop_code: 'CUST-0006', name: 'પટેલ પાન', mobile: '9825100006', village: 'Navagam', bank_name: 'State Bank of India', default_milk_type: 'cow', default_shift: 'સ', selected_products: [1, 2, 5] },
  { id: 7, shop_code: 'CUST-0007', name: 'તુલસી', mobile: '9825100007', village: 'Samana', bank_name: 'Saurashtra Gramin Bank', default_milk_type: 'cow', default_shift: 'બ', selected_products: [1, 2] },
  { id: 8, shop_code: 'CUST-0008', name: 'મોમાઈ', mobile: '9825100008', village: 'Pipardi', bank_name: 'Bank of Baroda', default_milk_type: 'cow', default_shift: 'બ', selected_products: [1, 3] },
  { id: 9, shop_code: 'CUST-0009', name: 'મારુતિ', mobile: '9825100009', village: 'Gadhada', bank_name: 'ICICI Bank', default_milk_type: 'cow', default_shift: 'સ', selected_products: [1, 2] },
  { id: 10, shop_code: 'CUST-0010', name: 'ખોડિયાર પાન', mobile: '9825100010', village: 'Navagam', bank_name: 'State Bank of India', default_milk_type: 'cow', default_shift: 'સ', selected_products: [1, 2, 3] },
  { id: 11, shop_code: 'CUST-0011', name: 'આશાપુરા', mobile: '9825100011', village: 'Samana', bank_name: 'HDFC Bank', default_milk_type: 'cow', default_shift: 'બ', selected_products: [1, 2] },
  { id: 12, shop_code: 'CUST-0012', name: 'રાજન મિલ્ક', mobile: '9825100012', village: 'Navagam', bank_name: 'State Bank of India', default_milk_type: 'cow', default_shift: 'સ', selected_products: [1, 2, 4] },
  { id: 13, shop_code: 'CUST-0013', name: 'જયદીપ', mobile: '9825100013', village: 'Mota Vadala', bank_name: 'Canara Bank', default_milk_type: 'cow', default_shift: 'બ', selected_products: [1, 2] },
  { id: 14, shop_code: 'CUST-0014', name: 'માધવ', mobile: '9825100014', village: 'Pipardi', bank_name: 'Union Bank of India', default_milk_type: 'cow', default_shift: 'સ', selected_products: [1, 3] },
  { id: 15, shop_code: 'CUST-0015', name: 'આલ્ફા માર્ટ', mobile: '9825100015', village: 'Gadhada', bank_name: 'Bank of Baroda', default_milk_type: 'cow', default_shift: 'બ', selected_products: [1, 2] },
  { id: 16, shop_code: 'CUST-0016', name: 'શ્રી રામ શ્રીખંડ', mobile: '9825100016', village: 'Navagam', bank_name: 'State Bank of India', default_milk_type: 'cow', default_shift: 'સ', selected_products: [1, 2, 5] },
  { id: 17, shop_code: 'CUST-0017', name: 'ઉદય', mobile: '9825100017', village: 'Samana', bank_name: 'Saurashtra Gramin Bank', default_milk_type: 'cow', default_shift: 'સ', selected_products: [1, 2] },
  { id: 18, shop_code: 'CUST-0018', name: 'દીપક', mobile: '9825100018', village: 'Pipardi', bank_name: 'State Bank of India', default_milk_type: 'cow', default_shift: 'બ', selected_products: [1, 3] },
  { id: 19, shop_code: 'CUST-0019', name: 'અમૂલ', mobile: '9825100019', village: 'Navagam', bank_name: 'HDFC Bank', default_milk_type: 'cow', default_shift: 'સ', selected_products: [1, 2, 4] },
  { id: 20, shop_code: 'CUST-0020', name: 'કનૈયા પાન વાજડી', mobile: '9825100020', village: 'Gadhada', bank_name: 'Bank of Baroda', default_milk_type: 'cow', default_shift: 'સ', selected_products: [1, 2] },
  { id: 21, shop_code: 'CUST-0021', name: 'શક્તિ કૃપા', mobile: '9825100021', village: 'Mota Vadala', bank_name: 'State Bank of India', default_milk_type: 'cow', default_shift: 'બ', selected_products: [1, 2] },
  { id: 22, shop_code: 'CUST-0022', name: 'ખોડિયાર ધાબા', mobile: '9825100022', village: 'Navagam', bank_name: 'Axis Bank', default_milk_type: 'cow', default_shift: 'સ', selected_products: [1, 2, 3] },
  { id: 23, shop_code: 'CUST-0023', name: 'જય એન્ટરનેશનલ', mobile: '9825100023', village: 'Samana', bank_name: 'State Bank of India', default_milk_type: 'cow', default_shift: 'સ', selected_products: [1, 2] },
  { id: 24, shop_code: 'CUST-0024', name: 'ઠાકરધણી', mobile: '9825100024', village: 'Pipardi', bank_name: 'Bank of Baroda', default_milk_type: 'cow', default_shift: 'બ', selected_products: [1, 3] },
  { id: 25, shop_code: 'CUST-0025', name: 'વરૂડી', mobile: '9825100025', village: 'Gadhada', bank_name: 'ICICI Bank', default_milk_type: 'cow', default_shift: 'સ', selected_products: [1, 2] },
  { id: 26, shop_code: 'CUST-0026', name: 'બંસી', mobile: '9825100026', village: 'Navagam', bank_name: 'State Bank of India', default_milk_type: 'cow', default_shift: 'સ', selected_products: [1, 2] },
  { id: 27, shop_code: 'CUST-0027', name: 'કનૈયા હોટલ', mobile: '9825100027', village: 'Mota Vadala', bank_name: 'HDFC Bank', default_milk_type: 'cow', default_shift: 'બ', selected_products: [1, 2] },
  { id: 28, shop_code: 'CUST-0028', name: 'દર્શન', mobile: '9825100028', village: 'Samana', bank_name: 'Union Bank of India', default_milk_type: 'cow', default_shift: 'સ', selected_products: [1, 2] },
  { id: 29, shop_code: 'CUST-0029', name: 'જેકે મોલ', mobile: '9825100029', village: 'Pipardi', bank_name: 'State Bank of India', default_milk_type: 'cow', default_shift: 'બ', selected_products: [1, 2, 3] },
  { id: 30, shop_code: 'CUST-0030', name: 'શ્રીજી ડેરી ફાર્મ', mobile: '9825100030', village: 'Navagam', bank_name: 'State Bank of India', default_milk_type: 'cow', default_shift: 'both', selected_products: [1, 2, 5] },
  { id: 31, shop_code: 'CUST-0031', name: 'શિવ શક્તિ પ્રોવિઝન', mobile: '9825100031', village: 'Gadhada', bank_name: 'Bank of Baroda', default_milk_type: 'cow', default_shift: 'સ', selected_products: [1, 3] },
  { id: 32, shop_code: 'CUST-0032', name: 'રાધે ડેરી & બેકરી', mobile: '9825100032', village: 'Samana', bank_name: 'HDFC Bank', default_milk_type: 'cow', default_shift: 'બ', selected_products: [1, 2, 12] },
  { id: 33, shop_code: 'CUST-0033', name: 'ગોકુલ સ્વીટ & મિલ્ક', mobile: '9825100033', village: 'Mota Vadala', bank_name: 'State Bank of India', default_milk_type: 'cow', default_shift: 'both', selected_products: [1, 5, 23] }
];

const distributors12 = [
  { id: 'DIST-01', code: 'DIST-01', name: 'ડિસ્ટ્રિબ્યુટર ૧ (Navagam Route)', email: 'distributor01@amritmilk.com', mobile: '9825110001', route: 'Navagam City' },
  { id: 'DIST-02', code: 'DIST-02', name: 'ડિસ્ટ્રિબ્યુટર ૨ (Gadhada Route)', email: 'distributor02@amritmilk.com', mobile: '9825110002', route: 'Gadhada North' },
  { id: 'DIST-03', code: 'DIST-03', name: 'ડિસ્ટ્રિબ્યુટર ૩ (Pipardi Route)', email: 'distributor03@amritmilk.com', mobile: '9825110003', route: 'Pipardi Circle' },
  { id: 'DIST-04', code: 'DIST-04', name: 'ડિસ્ટ્રિબ્યુટર ૪ (Mota Vadala Route)', email: 'distributor04@amritmilk.com', mobile: '9825110004', route: 'Mota Vadala Highway' },
  { id: 'DIST-05', code: 'DIST-05', name: 'ડિસ્ટ્રિબ્યુટર ૫ (Samana Route)', email: 'distributor05@amritmilk.com', mobile: '9825110005', route: 'Samana Market' },
  { id: 'DIST-06', code: 'DIST-06', name: 'ડિસ્ટ્રિબ્યુટર ૬ (Station Road Route)', email: 'distributor06@amritmilk.com', mobile: '9825110006', route: 'Station Road' },
  { id: 'DIST-07', code: 'DIST-07', name: 'ડિસ્ટ્રિબ્યુટર ૭ (APMC Market Route)', email: 'distributor07@amritmilk.com', mobile: '9825110007', route: 'APMC Market' },
  { id: 'DIST-08', code: 'DIST-08', name: 'ડિસ્ટ્રિબ્યુટર ૮ (Ring Road Route)', email: 'distributor08@amritmilk.com', mobile: '9825110008', route: 'Ring Road' },
  { id: 'DIST-09', code: 'DIST-09', name: 'ડિસ્ટ્રિબ્યુટર ૯ (Kalawad Road Route)', email: 'distributor09@amritmilk.com', mobile: '9825110009', route: 'Kalawad Road' },
  { id: 'DIST-10', code: 'DIST-10', name: 'ડિસ્ટ્રિબ્યુટર ૧૦ (150ft Ring Road Route)', email: 'distributor10@amritmilk.com', mobile: '9825110010', route: '150ft Ring Road' },
  { id: 'DIST-11', code: 'DIST-11', name: 'ડિસ્ટ્રિબ્યુટર ૧૧ (University Road Route)', email: 'distributor11@amritmilk.com', mobile: '9825110011', route: 'University Road' },
  { id: 'DIST-12', code: 'DIST-12', name: 'ડિસ્ટ્રિબ્યુટર ૧૨ (Kuvadva Road Route)', email: 'distributor12@amritmilk.com', mobile: '9825110012', route: 'Kuvadva Road' }
];

const adminUser = {
  uid: 'admin_amrit_master',
  username: 'admin',
  email: 'admin@amritmilk.com',
  full_name: 'Swat Milk Admin (મુખ્ય એડમિન)',
  role: 'admin',
  mobile: '9876543210',
  distributor_id: null
};

module.exports = {
  products33,
  defaultShops33,
  distributors12,
  adminUser
};

