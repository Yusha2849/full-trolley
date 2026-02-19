
import { Product, Driver, Shift, Promotion, Campaign, PromoCode } from './types';

export const CATEGORIES = ['Fruit & Veg', 'Dairy & Eggs', 'Bakery', 'Meat', 'Beverages', 'Pantry', 'Frozen', 'Household', 'Personal Care'];

export const MOCK_PRODUCTS: Product[] = [
  // Fruit & Veg
  { id: '1', name: 'Gala Apples', category: 'Fruit & Veg', price: 45.00, unit: '1.5kg', image: 'https://media.istockphoto.com/id/1061732642/photo/bunch-of-royal-gala-apples.jpg?s=1024x1024&w=is&k=20&c=b3btfAjYL7SynmlEWdtvt2dcmEi_F8aF9KIrqRbTZKo=', stock: 120, popularity: 95, rating: 4.8, sku: 'FV-APL-01' },
  { id: '6', name: 'Organic Spinach', category: 'Fruit & Veg', price: 28.00, unit: '200g', image: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400', stock: 45, popularity: 85, rating: 4.6, sku: 'FV-SPN-06' },
  { id: '8', name: 'Ripe Bananas', category: 'Fruit & Veg', price: 22.00, unit: '750g', image: 'https://pixabay.com/images/download/alexas_fotos-bananas-1642706_1920.jpg', stock: 200, popularity: 99, rating: 4.9, sku: 'FV-BAN-08' },
  { id: '9', name: 'Avocados', category: 'Fruit & Veg', price: 55.00, unit: '4 Pack', image: 'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?w=400', stock: 40, promo: true, promoPrice: 39.00, popularity: 92, rating: 4.7, sku: 'FV-AVO-09' },
  { id: '10', name: 'English Cucumber', category: 'Fruit & Veg', price: 15.00, unit: 'Each', image: 'https://media.istockphoto.com/id/618629954/photo/raw-green-organic-european-cucumbers.jpg?s=1024x1024&w=is&k=20&c=HS03oI7PxoEKL2SegJufJEguL1VQyxOaNZkbX3Ps814=', stock: 100, popularity: 75, rating: 4.3, sku: 'FV-CUC-10' },
  { id: '24', name: 'Red Bell Peppers', category: 'Fruit & Veg', price: 35.00, unit: '2 Pack', image: 'https://media.istockphoto.com/id/525736528/photo/red-peppers-full-frame-background.jpg?s=1024x1024&w=is&k=20&c=zTwspJAP-YKIkDEFWK4gyK4_cDov1SJKisTbslyF6zg=', stock: 60, promo: true, promoPrice: 28.00, popularity: 80, rating: 4.5, sku: 'FV-BPP-24' },
  { id: '33', name: 'Baby Carrots', category: 'Fruit & Veg', price: 19.50, unit: '300g', image: 'https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?w=400', stock: 80, popularity: 88, rating: 4.7, sku: 'FV-CAR-33' },
  
  // Dairy & Eggs
  { id: '2', name: 'Whole Milk', category: 'Dairy & Eggs', price: 32.50, unit: '2L', image: 'https://media.istockphoto.com/id/1206913154/photo/milk-carton-box-on-white-background.jpg?s=1024x1024&w=is&k=20&c=XWN5POr6QMFzSoC6ystUQ1NvirjQ-Zfk7VZqbsQk_N8=', stock: 85, popularity: 98, rating: 4.9, sku: 'DE-MLK-02' },
  { id: '7', name: 'Cheddar Cheese', category: 'Dairy & Eggs', price: 65.00, unit: '400g', image: 'https://images.unsplash.com/photo-1589927986089-35812388d1f4?w=400', stock: 60, promo: true, promoPrice: 49.00, popularity: 88, rating: 4.4, sku: 'DE-CHD-07' },
  { id: '11', name: 'Free Range Eggs', category: 'Dairy & Eggs', price: 52.00, unit: '18 Pack', image: 'https://images.unsplash.com/photo-1518562180175-34a163b1a9a6?w=400', stock: 150, popularity: 96, rating: 4.8, sku: 'DE-EGG-11' },
  { id: '12', name: 'Greek Yogurt', category: 'Dairy & Eggs', price: 78.00, unit: '1kg', image: 'https://images.unsplash.com/photo-1584270354949-c26b0d5b4a0c?w=400', stock: 30, popularity: 82, rating: 4.6, sku: 'DE-YOG-12' },
  { id: '25', name: 'Salted Butter', category: 'Dairy & Eggs', price: 85.00, unit: '500g', image: 'https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=400', stock: 40, popularity: 90, rating: 4.7, sku: 'DE-BTR-25' },
  
  // Bakery
  { id: '3', name: 'Fresh Baguette', category: 'Bakery', price: 18.00, unit: 'Each', image: 'https://images.unsplash.com/photo-1597079910443-60c43fc4f729?w=400', stock: 15, promo: true, promoPrice: 12.00, popularity: 80, rating: 4.5, sku: 'BK-BGT-03' },
  { id: '13', name: 'Ciabatta Rolls', category: 'Bakery', price: 25.00, unit: '4 Pack', image: 'https://images.unsplash.com/photo-1533782654613-826a072dd6f3?w=400', stock: 40, popularity: 85, rating: 4.7, sku: 'BK-CIA-13' },
  { id: '14', name: 'Blueberry Muffins', category: 'Bakery', price: 45.00, unit: '4 Pack', image: 'https://images.unsplash.com/photo-1607958996333-41aef7caefaa?w=400', stock: 20, promo: true, promoPrice: 35.00, popularity: 90, rating: 4.8, sku: 'BK-MUF-14' },
  { id: '26', name: 'Sourdough Loaf', category: 'Bakery', price: 42.00, unit: 'Each', image: 'https://media.istockphoto.com/id/1542962325/photo/sourdough-loaf-of-bread-with-pumpkin-seeds-and-slices-close-up-on-white-background.jpg?s=1024x1024&w=is&k=20&c=ZTJFh3kiICtFO7wMdMFVzAGj-aFwT5CaCLTuHaA3xHA=', stock: 12, popularity: 88, rating: 4.9, sku: 'BK-SOU-26' },
  
  // Meat
  { id: '4', name: 'Ribeye Steak', category: 'Meat', price: 185.00, unit: '500g', image: 'https://media.istockphoto.com/id/1518724859/photo/grilled-delicious-ribeye-steak-slices-and-rosemary-twig-on-black-slate-serving-plate-flat-lay.jpg?s=1024x1024&w=is&k=20&c=NZMIlTAlixPPEQe2-jIuWk2dnAKOfCee1RSNv1G9pFs=', stock: 22, popularity: 70, rating: 4.7, sku: 'MT-RBE-04' },
  { id: '15', name: 'Chicken Breast', category: 'Meat', price: 95.00, unit: '1kg', image: 'https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=400', stock: 100, popularity: 94, rating: 4.6, sku: 'MT-CHK-15' },
  { id: '16', name: 'Lean Beef Mince', category: 'Meat', price: 88.00, unit: '500g', image: 'https://images.unsplash.com/photo-1588168333986-5078d3ae3976?w=400', stock: 50, promo: true, promoPrice: 75.00, popularity: 89, rating: 4.5, sku: 'MT-MNC-16' },
  
  // Beverages
  { id: '5', name: 'Spring Water', category: 'Beverages', price: 12.00, unit: '500ml', image: 'https://media.istockphoto.com/id/1647675793/photo/bottled-water-on-blue-background.jpg?s=1024x1024&w=is&k=20&c=pLRpDkzUefg1gQSELBu9x22u5Y5z62dN1sjk-Nxblr8=', stock: 500, popularity: 90, rating: 4.2, sku: 'BV-WTR-05' },
  { id: '17', name: 'Pure Orange Juice', category: 'Beverages', price: 38.00, unit: '1.5L', image: 'https://media.istockphoto.com/id/185246767/photo/cold-juice.jpg?s=1024x1024&w=is&k=20&c=EGkewy5hpxwML4DFv7I6NS_nKaOTIneuNOreVAKGzgk=', stock: 70, popularity: 85, rating: 4.4, sku: 'BV-OJ-17' },
  { id: '18', name: 'Instant Coffee', category: 'Beverages', price: 115.00, unit: '200g', image: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=400', stock: 200, promo: true, promoPrice: 95.00, popularity: 93, rating: 4.7, sku: 'BV-COF-18' },
  { id: '28', name: 'Rooibos Tea', category: 'Beverages', price: 48.00, unit: '80 Bags', image: 'https://media.istockphoto.com/id/140138571/photo/photo-of-a-transparent-tea-cup-featuring-tea-extracts-around.jpg?s=1024x1024&w=is&k=20&c=VxuiB42hdjjJR0PTyN42OKu9OSDTkkIm30qhWmSYQ9Y=', stock: 150, popularity: 96, rating: 4.9, sku: 'BV-TEA-28' },
  
  // Pantry
  { id: '19', name: 'Pasta Fusilli', category: 'Pantry', price: 22.00, unit: '500g', image: 'https://media.istockphoto.com/id/1355971881/photo/stack-of-uncooked-fusilli-pasta.jpg?s=1024x1024&w=is&k=20&c=FeVvTndtE7cKvxbv_MPpuMorRoygRjncsGJDbYF86tA=', stock: 300, popularity: 88, rating: 4.5, sku: 'PN-PST-19' },
  { id: '20', name: 'Peanut Butter', category: 'Pantry', price: 58.00, unit: '400g', image: 'https://images.unsplash.com/photo-1590301157890-4810ed352733?w=400', stock: 120, promo: true, promoPrice: 48.00, popularity: 91, rating: 4.9, sku: 'PN-PBT-20' },
  { id: '21', name: 'Long Grain Rice', category: 'Pantry', price: 42.00, unit: '2kg', image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400', stock: 180, popularity: 84, rating: 4.3, sku: 'PN-RCE-21' },
  { id: '29', name: 'Olive Oil', category: 'Pantry', price: 165.00, unit: '1L', image: 'https://media.istockphoto.com/id/464433694/photo/olive-oil.jpg?s=1024x1024&w=is&k=20&c=DH3fFWJUejHifoIvVNG9tV9bZ2p9a8EKDy7gnDdCouc=', stock: 45, promo: true, promoPrice: 135.00, popularity: 92, rating: 4.8, sku: 'PN-OIL-29' },
  { id: '34', name: 'Canned Tomatoes', category: 'Pantry', price: 14.00, unit: '410g', image: 'https://images.unsplash.com/photo-1550989460-0adf9ea622e2?w=400', stock: 120, popularity: 82, rating: 4.5, sku: 'PN-TOM-34' },

  // Frozen
  { id: '22', name: 'Frozen Peas', category: 'Frozen', price: 32.00, unit: '1kg', image: 'https://media.istockphoto.com/id/823628488/photo/fresh-frozen-peas.jpg?s=1024x1024&w=is&k=20&c=PZ_lLmowNGNJ3_2H9LNJh5BnORTZemKnP0cUSqXUtSI=', stock: 90, popularity: 78, rating: 4.4, sku: 'FR-PEA-22' },
  { id: '23', name: 'Vanilla Ice Cream', category: 'Frozen', price: 85.00, unit: '2L', image: 'https://images.unsplash.com/photo-1501443762994-82bd5dace89a?w=400', stock: 50, promo: true, promoPrice: 65.00, popularity: 97, rating: 4.9, sku: 'FR-ICM-23' },
  { id: '30', name: 'Mixed Berries', category: 'Frozen', price: 92.00, unit: '500g', image: 'https://images.unsplash.com/photo-1592394533824-9440e5d68530?w=400', stock: 40, popularity: 86, rating: 4.7, sku: 'FR-BER-30' },
  
  // Household
  { id: '31', name: 'Paper Towels', category: 'Household', price: 55.00, unit: '2 Pack', image: 'https://media.istockphoto.com/id/167771183/photo/kitchen-towel.jpg?s=1024x1024&w=is&k=20&c=DyZNsEDTof94sH84r3jnDekmbJsPL7af4yphchzPhvs=', stock: 100, popularity: 90, rating: 4.5, sku: 'HH-PT-31' },
  { id: '32', name: 'Dish Soap', category: 'Household', price: 34.00, unit: '750ml', image: 'https://media.istockphoto.com/id/493649756/photo/dishwashing-tools.jpg?s=1024x1024&w=is&k=20&c=B0gSm0NAS3jU2V2QvoRVJUhzeFz5wSbSfEGnqMfAMTU=', stock: 120, promo: true, promoPrice: 28.00, popularity: 88, rating: 4.6, sku: 'HH-DSH-32' },
  { id: '35', name: 'Laundry Liquid', category: 'Household', price: 145.00, unit: '2L', image: 'https://media.istockphoto.com/id/1239908707/photo/laundry-detergent-washing-powder-laundry-gel-concept-of-general-cleaning-laundry-household.jpg?s=1024x1024&w=is&k=20&c=Kzwt5SUk8w_OAG8sy2mux58T0fZfl1EVh2JqX127dkY=', stock: 40, popularity: 94, rating: 4.8, sku: 'HH-LND-35' },
  
  // Personal Care
  { id: '36', name: 'Hand Wash', category: 'Personal Care', price: 42.00, unit: '500ml', image: 'https://media.istockphoto.com/id/1458050576/photo/bottle-labeled-soaps-stands-on-a-glass-shelf-against-modern-tiles-in-a-guesthouse-bathroom.jpg?s=1024x1024&w=is&k=20&c=qmOISknkNcIQUdiJhwBemPC0Cfn2Y9Z9rJRa2knCk4g=', stock: 60, promo: true, promoPrice: 32.00, popularity: 89, rating: 4.7, sku: 'PC-HND-36' },
  { id: '37', name: 'Toothpaste', category: 'Personal Care', price: 29.00, unit: '100ml', image: 'https://media.istockphoto.com/id/638349734/photo/ttoothpaste-containers-on-white-isolated-background.jpg?s=1024x1024&w=is&k=20&c=tqia6bAuozsPoGrM3__wHpVRNeFVwv7KYwYEqS0h1Hc=', stock: 200, popularity: 95, rating: 4.6, sku: 'PC-TTH-37' },
];

export const MOCK_DRIVERS: Driver[] = [
  { 
    id: 'd1', 
    name: 'Themba Mdluli', 
    email: 'themba@ftdelivery.co.za',
    phone: '082 123 4567',
    vehicle: 'White Nissan NP200', 
    status: 'AVAILABLE',
    rating: 4.8, 
    location: { lat: -26.1076, lng: 28.0567 },
    totalDeliveries: 1240,
    onboardedDate: '2023-01-15',
    performanceScore: 94
  },
  { 
    id: 'd2', 
    name: 'Sarah Jacobs', 
    email: 'sarah@ftdelivery.co.za',
    phone: '071 987 6543',
    vehicle: 'Silver VW Caddy', 
    status: 'ON_SHIFT',
    rating: 4.9, 
    location: { lat: -26.1100, lng: 28.0600 },
    totalDeliveries: 850,
    onboardedDate: '2023-05-20',
    performanceScore: 97
  },
  { 
    id: 'd3', 
    name: 'Lindiwe Zulu', 
    email: 'lindiwe@ftdelivery.co.za',
    phone: '060 445 2211',
    vehicle: 'Electric Tuk-Tuk', 
    status: 'OFFLINE',
    rating: 4.7, 
    location: { lat: -26.1150, lng: 28.0500 },
    totalDeliveries: 320,
    onboardedDate: '2024-02-10',
    performanceScore: 89
  },
];

export const MOCK_SHIFTS: Shift[] = [
  { id: 's1', driverId: 'd1', driverName: 'Themba Mdluli', date: '2024-05-20', startTime: '08:00', endTime: '16:00', status: 'ACTIVE' },
  { id: 's2', driverId: 'd2', driverName: 'Sarah Jacobs', date: '2024-05-20', startTime: '10:00', endTime: '18:00', status: 'ACTIVE' },
  { id: 's3', driverId: 'd3', driverName: 'Lindiwe Zulu', date: '2024-05-21', startTime: '09:00', endTime: '17:00', status: 'SCHEDULED' },
];

export const MOCK_PROMOTIONS: Promotion[] = [
  { id: 'p1', title: 'Winter Warmer Specials', description: 'Up to 20% off all Pantry items', discountType: 'PERCENT', value: 20, startDate: '2024-06-01', endDate: '2024-08-31', active: true, targetCategory: 'Pantry' },
  { id: 'p2', title: 'Fresh Friday BOGO', description: 'Buy 1 Get 1 Free on selected Fruit', discountType: 'BOGO', value: 1, startDate: '2024-05-24', endDate: '2024-05-24', active: true, targetCategory: 'Fruit & Veg' },
];

export const MOCK_CAMPAIGNS: Campaign[] = [
  { id: 'c1', name: 'Re-engagement May', channel: 'PUSH', segment: 'INACTIVE', message: 'We miss you! Get R50 off your next order with code COMEBACK50', scheduledDate: '2024-05-25', status: 'SCHEDULED' },
  { id: 'c2', name: 'New Arrivals Blast', channel: 'EMAIL', segment: 'ALL', message: 'Our organic meat selection just got bigger. Shop now!', scheduledDate: '2024-05-18', status: 'SENT' },
];

export const MOCK_PROMO_CODES: PromoCode[] = [
  { id: 'pc1', code: 'FRESH20', discount: 20, minSpend: 500, maxUses: 1000, usedCount: 450, expiryDate: '2024-12-31' },
  { id: 'pc2', code: 'TROLLEYPRO', discount: 100, minSpend: 1000, maxUses: 50, usedCount: 12, expiryDate: '2024-06-30' },
];

export const MIN_ORDER_VALUE = 300;
export const DELIVERY_FEE = 20;
export const UNLIMITED_SUB_PRICE = 100;
