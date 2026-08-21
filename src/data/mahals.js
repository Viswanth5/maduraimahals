export const ALL_MAHALS = [
  {
    id: 'meenakshi-grand',
    name: 'Meenakshi Grand Palace',
    area: 'Anna Nagar, Madurai',
    areaSlug: 'anna-nagar',
    rating: 4.9,
    reviewCount: 126,
    capacityNum: 1200,
    capacity: '1,200 Guests',
    priceNum: 150000,
    price: '₹1,50,000',
    priceUnit: 'Hall Rental / Day',
    category: 'LUXURY MANDAPAM',
    slug: 'meenakshi-grand',
    image: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=1200&q=85',
    gallery: [
      { url: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=1200&q=85', title: 'Grand Exterior View', category: 'Exterior' },
      { url: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=1200&q=85', title: 'Main Marriage Mandapam', category: 'Main Hall' },
      { url: 'https://images.unsplash.com/photo-1545232979-fbfd42e000b9?w=1200&q=85', title: 'Traditional Floral Stage Decor', category: 'Wedding Stage' },
      { url: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=1200&q=85', title: 'Spacious AC Dining Hall', category: 'Dining Area' },
      { url: 'https://images.unsplash.com/photo-1478146059778-26028b07395a?w=1200&q=85', title: 'Grand Royal Foyer & Entrance', category: 'Reception' },
      { url: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=1200&q=85', title: 'Deluxe Bridal Suite', category: 'Rooms' },
      { url: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&q=85', title: 'Covered Car Parking Facility', category: 'Parking' },
      { url: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=1200&q=85', title: 'Night Illumination & Lawn', category: 'Exterior' }
    ],
    amenities: ['ac', 'catering', 'decor', 'parking', 'dining', 'rooms', 'stage', 'generator', 'veg_food', 'power_backup', 'washrooms', 'changing_room', 'wheelchair'],
    featured: true,
    isVerified: true,
    highlights: [
      'Up to 1,200 Guests',
      'Central AC Hall',
      '150+ Car Parking',
      'Traditional Dining (600 Seats)',
      '12 AC Deluxe Rooms',
      'Pure Veg & Non-Veg'
    ],
    about: {
      en: 'Meenakshi Grand Palace stands as one of Madurai’s premier luxury wedding venues, located in the prestigious Anna Nagar neighborhood. Crafted with architectural splendor that honours South Indian temple heritage while offering contemporary comforts, this venue provides a majestic setting for weddings, receptions, and major family milestones.',
      ta: 'மதுரையின் மதிப்புமிக்க அண்ணா நகர் பகுதியில் அமைந்துள்ள மீனாட்சி கிராண்ட் பேலஸ், ஆடம்பர திருமண மண்டபங்களில் முதன்மையானதாகத் திகழ்கிறது. தென்னிந்திய கோவில் கட்டிடக்கலை பிரம்மாண்டத்தையும் நவீன வசதிகளையும் இணைத்து வடிவமைக்கப்பட்ட இந்த மண்டபம், திருமணங்கள் மற்றும் அனைத்து சுப நிகழ்ச்சிகளுக்கும் கம்பீரமான சூழலை வழங்குகிறது.'
    },
    capacityBreakdown: [
      { label: 'Main Wedding Hall', capacity: '1,200 Guests (Seated)', desc: 'High-ceiling air-conditioned main mandapam with raised wooden stage.' },
      { label: 'Dining Hall', capacity: '600 Guests (Per Batch)', desc: 'Traditional stainless-steel dining setup with automated handwash units.' },
      { label: 'Reception Foyer', capacity: '300 Guests (Floating)', desc: 'Elegant welcoming lounge with marble flooring and chandelier lighting.' }
    ],
    eventTypes: ['Wedding', 'Reception', 'Engagement', 'Birthday Party', 'Family Function', 'Conference', 'Corporate Event', 'Seminar / Workshop', 'Cultural Event', 'Baby Shower'],
    config: {
      hallRentalPerDay: 150000,
      includedRoomsCount: 4,
      extraRoomPricePerNight: 2500,
      roomCategories: [
        { id: 'std_ac', name: 'Standard AC Guest Room', pricePerNight: 2500, availableCount: 10, isAvailable: true },
        { id: 'deluxe_suite', name: 'Royal Bridal Suite', pricePerNight: 4000, availableCount: 2, isAvailable: true }
      ],
      catering: {
        inHouseAvailable: true,
        outsideAllowed: true,
        outsideFee: 10000,
        vegOnly: false,
        kitchenAccessAvailable: true,
        kitchenUsageCharge: 5000,
        packages: [
          { id: 'std_veg', name: 'Traditional South Indian Veg Feast', pricePerPerson: 450, desc: 'Full banana leaf traditional service (18 items + dessert)' },
          { id: 'royal_veg', name: 'Royal Chettinad Veg Buffet & Leaf', pricePerPerson: 650, desc: 'Grand traditional feast with live appam & vada stalls' },
          { id: 'non_veg_deluxe', name: 'Grand Madurai Non-Veg Banquet', pricePerPerson: 850, desc: 'Mutton biryani, chicken varuval, fish fry & dessert spread' }
        ]
      },
      decoration: {
        inHouseAvailable: true,
        outsideAllowed: true,
        outsideFee: 5000,
        packages: [
          { id: 'decor_basic', name: 'Basic Stage Mandapam & Entrance', price: 18000, desc: 'Stage backdrop, traditional entrance arch & minimal lighting' },
          { id: 'decor_traditional', name: 'Traditional Fresh Jasmine Canopy', price: 32000, desc: 'Natural Madurai jasmine mandapam, banana trees & thoranam' },
          { id: 'decor_royal', name: 'Royal Grand Floral & Illumination', price: 55000, desc: 'Bespoke floral wall, chandelier lights, carpet & entrance tunnel' }
        ]
      },
      music: {
        inHouseAvailable: true,
        outsideAllowed: true,
        outsideFee: 0,
        inHousePrice: 15000,
        inHousePackageName: 'Traditional Nadaswaram & Classical Orchestra'
      },
      advanceDepositPercent: 25,
      taxPercent: 18
    },
    cateringDetails: {
      available: true,
      outsideAllowed: true,
      vegAvailable: true,
      nonVegAllowed: true,
      pricePerPlate: '₹450 – ₹850',
      note: 'In-house traditional South Indian banana leaf catering available. Outside caterers permitted with approval.'
    },
    decorDetails: {
      available: true,
      outsideAllowed: true,
      stageDecor: true,
      flowerDecor: true,
      traditionalDecor: true,
      receptionDecor: true,
      note: 'Empaneled floral designers specialized in natural jasmine mandapams, royal welcome arches, and stage illumination.'
    },
    roomsDetails: {
      hasRooms: true,
      count: 14,
      roomType: '12 AC Deluxe Rooms + 2 Royal Bridal Suites',
      totalCapacity: '50 Guests Accommodation',
      checkIn: '05:00 AM',
      checkOut: '03:00 PM / 11:00 PM',
      note: 'All rooms feature attached bath, 24/7 hot water, vanity mirrors, and biometric lock access.'
    },
    policies: {
      depositPercent: '25% Advance Booking Deposit',
      cancellationPolicy: 'Full refund if cancelled 45 days prior. 50% refund if cancelled 20 days prior.',
      eventTimings: 'Morning Slot: 05:00 AM – 03:00 PM | Evening Slot: 04:00 PM – 11:00 PM',
      musicPolicy: 'Classical music & loudspeakers permitted until 10:00 PM as per city guidelines.',
      parkingRules: 'Dedicated covered parking for 150 cars + 300 two-wheelers with valet attendants.',
      outsideVendors: 'Outside caterers & decorators allowed with prior venue registration.'
    },
    locationDetails: {
      address: '42, 80 Feet Road, Near Apollo Hospital, Anna Nagar',
      area: 'Anna Nagar',
      city: 'Madurai',
      pin: '625020',
      landmark: 'Opposite Vikasa School',
      distances: [
        { label: 'Madurai Junction Railway Station', dist: '6.2 km' },
        { label: 'Madurai International Airport', dist: '14.5 km' },
        { label: 'Meenakshi Amman Temple', dist: '5.8 km' },
        { label: 'Mattuthavani Bus Stand', dist: '3.1 km' }
      ]
    },
    reviewsList: [
      {
        id: 'r1',
        name: 'Sundararam & Family',
        date: 'January 2026',
        rating: 5,
        eventType: 'Daughter’s Wedding',
        comment: 'Extremely well-maintained mahal in Anna Nagar. The dining hall capacity accommodated 600 people per batch comfortably.'
      },
      {
        id: 'r2',
        name: 'Karthik Subramanian',
        date: 'December 2025',
        rating: 5,
        eventType: 'Grand Reception',
        comment: 'The stage size is huge and perfect for heavy floral decoration. Parking was seamless for all our 200+ guest cars.'
      }
    ]
  },
  {
    id: 'nayak-palace',
    name: 'Nayak Heritage Palace',
    area: 'Tallakulam, Madurai',
    areaSlug: 'tallakulam',
    rating: 5.0,
    reviewCount: 84,
    capacityNum: 1500,
    capacity: '1,500 Guests',
    priceNum: 200000,
    price: '₹2,00,000',
    priceUnit: 'Hall Rental / Day',
    category: 'ROYAL HERITAGE',
    slug: 'nayak-palace',
    image: 'https://images.unsplash.com/photo-1478146059778-26028b07395a?w=1200&q=85',
    gallery: [
      { url: 'https://images.unsplash.com/photo-1478146059778-26028b07395a?w=1200&q=85', title: 'Royal Heritage Facade', category: 'Exterior' },
      { url: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=1200&q=85', title: 'Pillared Main Mandapam', category: 'Main Hall' },
      { url: 'https://images.unsplash.com/photo-1520854221256-17451cc331bf?w=1200&q=85', title: 'Carved Stage Setup', category: 'Wedding Stage' }
    ],
    amenities: ['ac', 'catering', 'outside_catering', 'decor', 'parking', 'dining', 'outdoor', 'rooms', 'stage', 'generator', 'power_backup', 'washrooms', 'changing_room', 'wheelchair'],
    featured: true,
    isVerified: true,
    highlights: [
      'Up to 1,500 Guests',
      'Heritage Architecture',
      '200+ Car Parking',
      'Courtyard Lawn Area',
      '16 AC Deluxe Suites',
      'Outside Catering Allowed'
    ],
    about: {
      en: 'Nayak Heritage Palace brings royal grandeur to modern weddings. Inspired by Madurai’s historic Nayak dynasty architecture, it features hand-carved stone pillars, teak wood doors, and high vaulted ceilings.',
      ta: 'நாயக் ஹெரிடேஜ் பேலஸ் அரச குடும்பத்து பிரம்மாண்டத்தை நவீன திருமணங்களுக்கு கொண்டு வருகிறது. மதுரையின் வரலாற்று நாயக்கர் மன்னர்களின் கட்டிடக்கலையால் ஈர்க்கப்பட்டு அமைக்கப்பட்டுள்ளது.'
    },
    capacityBreakdown: [
      { label: 'Heritage Mandapam', capacity: '1,500 Guests (Seated)', desc: 'Air-conditioned main hall with high ceilings and royal pillar architecture.' }
    ],
    eventTypes: ['Wedding', 'Reception', 'Engagement', 'Family Function', 'Corporate Event', 'Cultural Event', 'Conference'],
    config: {
      hallRentalPerDay: 200000,
      includedRoomsCount: 6,
      extraRoomPricePerNight: 3000,
      roomCategories: [
        { id: 'heritage_deluxe', name: 'Heritage AC Suite', pricePerNight: 3000, availableCount: 10, isAvailable: true }
      ],
      catering: {
        inHouseAvailable: true,
        outsideAllowed: true,
        outsideFee: 15000,
        vegOnly: false,
        kitchenAccessAvailable: true,
        kitchenUsageCharge: 8000,
        packages: [
          { id: 'heritage_veg', name: 'Royal Heritage Veg Feast', pricePerPerson: 550, desc: 'Premium South Indian feast on traditional banana leaf' },
          { id: 'royal_nonveg', name: 'King Nayak Non-Veg Spread', pricePerPerson: 900, desc: 'Mutton chukka, biryani, chicken 65 & desserts' }
        ]
      },
      decoration: {
        inHouseAvailable: true,
        outsideAllowed: true,
        outsideFee: 10000,
        packages: [
          { id: 'heritage_decor_1', name: 'Palace Pillars & Brass Decor', price: 25000, desc: 'Carved pillar floral arrangement & brass vilakku' },
          { id: 'heritage_decor_2', name: 'Royal Court Floral Mandapam', price: 60000, desc: 'Full courtyard floral canopy and stage arch' }
        ]
      },
      music: {
        inHouseAvailable: true,
        outsideAllowed: true,
        outsideFee: 0,
        inHousePrice: 20000,
        inHousePackageName: 'Royal Palace Orchestra & Fusion Band'
      },
      advanceDepositPercent: 30,
      taxPercent: 18
    },
    cateringDetails: { available: true, outsideAllowed: true, vegAvailable: true, nonVegAllowed: true, pricePerPlate: '₹550 – ₹900', note: 'In-house speciality chefs & outside caterers permitted.' },
    decorDetails: { available: true, outsideAllowed: true, stageDecor: true, flowerDecor: true, traditionalDecor: true, receptionDecor: true, note: 'Heritage floral design.' },
    roomsDetails: { hasRooms: true, count: 16, roomType: '16 AC Deluxe Heritage Suites', totalCapacity: '65 Guests', checkIn: '05:00 AM', checkOut: '03:00 PM', note: 'Teak furniture & modern amenities.' },
    policies: { depositPercent: '30% Advance', cancellationPolicy: 'Refundable up to 60 days before event date.', eventTimings: '12-hour slot options.', musicPolicy: 'Music allowed till 10:00 PM.', parkingRules: '200 cars.', outsideVendors: 'Allowed.' },
    locationDetails: { address: '15, Alagar Kovil Main Road, Tallakulam', area: 'Tallakulam', city: 'Madurai', pin: '625002', landmark: 'Near Tamukkam Ground', distances: [{ label: 'Madurai Junction', dist: '4.5 km' }] },
    reviewsList: [{ id: 'r10', name: 'Dr. Anand & Family', date: 'January 2026', rating: 5, eventType: 'Son’s Wedding', comment: 'Absolute majesty!' }]
  },
  {
    id: 'vaigai-garden',
    name: 'Vaigai Garden Lawn',
    area: 'Bypass Road, Madurai',
    areaSlug: 'bypass-road',
    rating: 4.8,
    reviewCount: 42,
    capacityNum: 800,
    capacity: '800 Guests',
    priceNum: 85000,
    price: '₹85,000',
    priceUnit: 'Lawn & Hall Rental / Day',
    category: 'OPEN AIR LAWN',
    slug: 'vaigai-garden',
    image: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=1200&q=85',
    gallery: [
      { url: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=1200&q=85', title: 'Open Air Event Lawn', category: 'Outdoor' },
      { url: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=1200&q=85', title: 'Covered Pavilion Stage', category: 'Wedding Stage' }
    ],
    amenities: ['non_ac', 'outside_catering', 'outside_decor', 'parking', 'dining', 'outdoor', 'stage', 'generator', 'power_backup', 'washrooms'],
    featured: true,
    isVerified: true,
    highlights: [
      'Up to 800 Guests',
      'Lush Green Lawn',
      'Outdoor Fairy Lighting',
      'Outside Catering Allowed',
      '100+ Car Parking'
    ],
    about: {
      en: 'Vaigai Garden Lawn offers a refreshing open-air venue right along the Madurai Bypass Road. Designed for couples seeking a natural, garden-themed wedding or evening reception under the stars.',
      ta: 'வைகை கார்டன் லாண் மதுரை பைபாஸ் சாலையில் அமைந்த அழகான திறந்தவெளி தோட்ட மண்டபமாகும்.'
    },
    capacityBreakdown: [{ label: 'Main Lawn', capacity: '800 Guests', desc: 'Manicured green lawn with tree lighting.' }],
    eventTypes: ['Wedding', 'Reception', 'Engagement', 'Birthday Party', 'Family Function', 'Cultural Event', 'Other Event'],
    config: {
      hallRentalPerDay: 85000,
      includedRoomsCount: 2,
      extraRoomPricePerNight: 2000,
      roomCategories: [
        { id: 'garden_room', name: 'Green Changing Room', pricePerNight: 2000, availableCount: 2, isAvailable: true }
      ],
      catering: {
        inHouseAvailable: false,
        outsideAllowed: true,
        outsideFee: 0,
        vegOnly: false,
        kitchenAccessAvailable: true,
        kitchenUsageCharge: 3000,
        packages: []
      },
      decoration: {
        inHouseAvailable: false,
        outsideAllowed: true,
        outsideFee: 0,
        packages: []
      },
      music: {
        inHouseAvailable: false,
        outsideAllowed: true,
        outsideFee: 0,
        inHousePrice: 0,
        inHousePackageName: ''
      },
      advanceDepositPercent: 20,
      taxPercent: 18
    },
    cateringDetails: { available: false, outsideAllowed: true, vegAvailable: true, nonVegAllowed: true, pricePerPlate: 'Outside caterer of choice', note: 'Outside catering allowed without royalty fees.' },
    decorDetails: { available: false, outsideAllowed: true, stageDecor: true, flowerDecor: true, traditionalDecor: true, receptionDecor: true, note: 'Third-party decorators allowed.' },
    roomsDetails: { hasRooms: true, count: 4, roomType: '4 AC Changing Rooms', totalCapacity: '15 Guests', checkIn: '06:00 AM', checkOut: '11:00 PM', note: 'Dressing rooms for bride & groom.' },
    policies: { depositPercent: '20% Advance', cancellationPolicy: 'Refundable up to 30 days prior.', eventTimings: '06:00 AM - 11:00 PM', musicPolicy: 'Outdoor music till 10 PM.', parkingRules: '100 cars.', outsideVendors: 'Fully permitted.' },
    locationDetails: { address: 'Bypass Road, Samayanallur', area: 'Bypass Road', city: 'Madurai', pin: '625016', landmark: 'Near BPCL Bunk', distances: [{ label: 'Madurai Junction', dist: '8.0 km' }] },
    reviewsList: [{ id: 'r20', name: 'Priya & Ramesh', date: 'December 2025', rating: 4.8, eventType: 'Outdoor Reception', comment: 'Great night atmosphere!' }]
  },
  {
    id: 'thirumalai-terrace',
    name: 'Thirumalai Terrace Mandapam',
    area: 'KK Nagar, Madurai',
    areaSlug: 'kk-nagar',
    rating: 4.7,
    reviewCount: 31,
    capacityNum: 500,
    capacity: '500 Guests',
    priceNum: 60000,
    price: '₹60,000',
    priceUnit: 'Hall Rental / Day',
    category: 'ROOFTOP MANDAPAM',
    slug: 'thirumalai-terrace',
    image: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=1200&q=85',
    gallery: [
      { url: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=1200&q=85', title: 'Rooftop Mandapam View', category: 'Main Hall' }
    ],
    amenities: ['ac', 'catering', 'decor', 'dining', 'stage', 'generator', 'power_backup', 'washrooms'],
    featured: true,
    isVerified: true,
    highlights: ['Up to 500 Guests', 'AC Banquet Hall', 'Rooftop View', 'Elevator Access'],
    about: { en: 'Thirumalai Terrace Mandapam in KK Nagar provides an intimate, upscale venue for compact weddings and engagements.', ta: 'கே.கே. நகரில் உள்ள திருமலை டெரஸ் மண்டபம் சிறிய அளவிலான குடும்ப விழாக்களுக்கு ஏற்றது.' },
    capacityBreakdown: [{ label: 'Rooftop Hall', capacity: '500 Guests', desc: 'Fully air-conditioned hall.' }],
    eventTypes: ['Engagement', 'Birthday Party', 'Family Function', 'Baby Shower', 'Seminar / Workshop', 'Business Meeting', 'Other Event'],
    config: {
      hallRentalPerDay: 60000,
      includedRoomsCount: 2,
      extraRoomPricePerNight: 2000,
      roomCategories: [{ id: 'terrace_room', name: 'AC Dressing Room', pricePerNight: 2000, availableCount: 2, isAvailable: true }],
      catering: {
        inHouseAvailable: true,
        outsideAllowed: true,
        outsideFee: 3000,
        vegOnly: true,
        kitchenAccessAvailable: false,
        kitchenUsageCharge: 0,
        packages: [{ id: 'terrace_veg', name: 'Pure Veg Traditional Meal', pricePerPerson: 400, desc: '16 items veg meal' }]
      },
      decoration: {
        inHouseAvailable: true,
        outsideAllowed: true,
        outsideFee: 2000,
        packages: [{ id: 'terrace_decor', name: 'Compact Backdrop & Stage', price: 12000, desc: 'Floral backdrop and entrance arch' }]
      },
      music: {
        inHouseAvailable: true,
        outsideAllowed: true,
        outsideFee: 0,
        inHousePrice: 10000,
        inHousePackageName: 'Light Music & Nadaswaram Duo'
      },
      advanceDepositPercent: 25,
      taxPercent: 18
    },
    cateringDetails: { available: true, outsideAllowed: true, vegAvailable: true, nonVegAllowed: false, pricePerPlate: '₹350 – ₹600', note: 'Pure Veg venue.' },
    decorDetails: { available: true, outsideAllowed: true, stageDecor: true, flowerDecor: true, traditionalDecor: true, receptionDecor: true, note: 'Modern backdrop options.' },
    roomsDetails: { hasRooms: true, count: 2, roomType: '2 AC Bridal Dressing Rooms', totalCapacity: '8 Guests', checkIn: '06:00 AM', checkOut: '11:00 PM', note: 'Mirror lighting.' },
    policies: { depositPercent: '25% Advance', cancellationPolicy: 'Refundable up to 20 days prior.', eventTimings: 'Morning & Evening slots.', musicPolicy: 'Allowed inside hall.', parkingRules: '30 cars.', outsideVendors: 'Allowed.' },
    locationDetails: { address: 'KK Nagar 5th Street', area: 'KK Nagar', city: 'Madurai', pin: '625020', landmark: 'Near Walkers Club', distances: [{ label: 'Madurai Junction', dist: '5.5 km' }] },
    reviewsList: [{ id: 'r30', name: 'Venkatesh & Sangeetha', date: 'January 2026', rating: 4.7, eventType: 'Engagement', comment: 'Perfect size for 300 guests function.' }]
  },
  {
    id: 'koodal-banquet',
    name: 'Koodal Banquet Hall',
    area: 'Goripalayam, Madurai',
    areaSlug: 'goripalayam',
    rating: 4.8,
    reviewCount: 56,
    capacityNum: 600,
    capacity: '600 Guests',
    priceNum: 75000,
    price: '₹75,000',
    priceUnit: 'Hall Rental / Day',
    category: 'MODERN BANQUET',
    slug: 'koodal-banquet',
    image: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=1200&q=85',
    gallery: [{ url: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=1200&q=85', title: 'Modern Banquet Interior', category: 'Main Hall' }],
    amenities: ['ac', 'catering', 'decor', 'parking', 'dining', 'rooms', 'stage', 'generator', 'power_backup', 'washrooms'],
    featured: true,
    isVerified: true,
    highlights: ['Up to 600 Guests', 'Central Location', 'AC Banquet Hall', '6 Guest Rooms'],
    about: { en: 'Koodal Banquet Hall is located in central Goripalayam, providing easy connectivity across Madurai.', ta: 'கூடல் பாங்க்வெட் ஹால் கோரிப்பாளையத்தில் மையப்பகுதியில் அமைந்துள்ளது.' },
    capacityBreakdown: [{ label: 'Main Hall', capacity: '600 Guests', desc: 'Air-conditioned banquet hall.' }],
    eventTypes: ['Wedding', 'Reception', 'Engagement', 'Birthday Party', 'Conference', 'Business Meeting', 'Corporate Event', 'Seminar / Workshop', 'Family Function'],
    config: {
      hallRentalPerDay: 75000,
      includedRoomsCount: 3,
      extraRoomPricePerNight: 2200,
      roomCategories: [{ id: 'banquet_room', name: 'AC Guest Room', pricePerNight: 2200, availableCount: 3, isAvailable: true }],
      catering: {
        inHouseAvailable: true,
        outsideAllowed: true,
        outsideFee: 4000,
        vegOnly: false,
        kitchenAccessAvailable: true,
        kitchenUsageCharge: 4000,
        packages: [{ id: 'koodal_buffet', name: 'Grand City Buffet (Veg/Non-Veg)', pricePerPerson: 500, desc: 'Buffet spread with 20 items' }]
      },
      decoration: {
        inHouseAvailable: true,
        outsideAllowed: true,
        outsideFee: 3000,
        packages: [{ id: 'koodal_decor', name: 'LED Backlit Stage Decor', price: 15000, desc: 'LED screen wall & flower arch' }]
      },
      music: {
        inHouseAvailable: true,
        outsideAllowed: true,
        outsideFee: 0,
        inHousePrice: 12000,
        inHousePackageName: 'DJ & Sound System Setup'
      },
      advanceDepositPercent: 25,
      taxPercent: 18
    },
    cateringDetails: { available: true, outsideAllowed: true, vegAvailable: true, nonVegAllowed: true, pricePerPlate: '₹400 – ₹700', note: 'In-house & external catering supported.' },
    decorDetails: { available: true, outsideAllowed: true, stageDecor: true, flowerDecor: true, traditionalDecor: true, receptionDecor: true, note: 'Customizable backdrops.' },
    roomsDetails: { hasRooms: true, count: 6, roomType: '6 AC Rooms', totalCapacity: '20 Guests', checkIn: '05:00 AM', checkOut: '11:00 PM', note: 'Attached washroom.' },
    policies: { depositPercent: '25% Advance', cancellationPolicy: 'Refundable up to 30 days prior.', eventTimings: 'Morning & Evening slots.', musicPolicy: 'Indoor music permitted.', parkingRules: '40 cars.', outsideVendors: 'Allowed.' },
    locationDetails: { address: '12, Bridge Road, Goripalayam', area: 'Goripalayam', city: 'Madurai', pin: '625002', landmark: 'Near AV Bridge', distances: [{ label: 'Madurai Junction', dist: '3.2 km' }] },
    reviewsList: [{ id: 'r40', name: 'Rajesh & Malathi', date: 'December 2025', rating: 4.8, eventType: 'Reception', comment: 'Very convenient location.' }]
  },
  {
    id: 'pandya-convention',
    name: 'Pandya Convention Centre',
    area: 'Villapuram, Madurai',
    areaSlug: 'villapuram',
    rating: 4.6,
    reviewCount: 39,
    capacityNum: 900,
    capacity: '900 Guests',
    priceNum: 120000,
    price: '₹1,20,000',
    priceUnit: 'Hall Rental / Day',
    category: 'CONVENTION HALL',
    slug: 'pandya-convention',
    image: 'https://images.unsplash.com/photo-1505236858219-8359eb29e329?w=1200&q=85',
    gallery: [{ url: 'https://images.unsplash.com/photo-1505236858219-8359eb29e329?w=1200&q=85', title: 'Convention Hall Facade', category: 'Exterior' }],
    amenities: ['ac', 'catering', 'parking', 'dining', 'stage', 'generator', 'power_backup', 'washrooms'],
    featured: true,
    isVerified: true,
    highlights: ['Up to 900 Guests', 'Large AC Convention Hall', 'Wide Stage Area', 'Ample Parking'],
    about: { en: 'Pandya Convention Centre offers spacious convention facilities in Villapuram for grand celebrations.', ta: 'பாண்டியா கன்வென்ஷன் சென்டர் வில்லாபுரத்தில் அமைந்துள்ள விசாலமான ஹால் ஆகும்.' },
    capacityBreakdown: [{ label: 'Main Hall', capacity: '900 Guests', desc: 'Air-conditioned convention hall.' }],
    eventTypes: ['Wedding', 'Reception', 'Conference', 'Corporate Event', 'Seminar / Workshop', 'Cultural Event', 'Family Function'],
    config: {
      hallRentalPerDay: 120000,
      includedRoomsCount: 4,
      extraRoomPricePerNight: 2400,
      roomCategories: [{ id: 'pandya_room', name: 'AC Deluxe Room', pricePerNight: 2400, availableCount: 4, isAvailable: true }],
      catering: {
        inHouseAvailable: true,
        outsideAllowed: true,
        outsideFee: 5000,
        vegOnly: false,
        kitchenAccessAvailable: true,
        kitchenUsageCharge: 5000,
        packages: [{ id: 'pandya_veg', name: 'Convention Veg Feast', pricePerPerson: 420, desc: 'Banana leaf traditional meal' }]
      },
      decoration: {
        inHouseAvailable: true,
        outsideAllowed: true,
        outsideFee: 4000,
        packages: [{ id: 'pandya_decor', name: 'Grand Stage Flower Frame', price: 20000, desc: 'Wide stage floral framing' }]
      },
      music: {
        inHouseAvailable: true,
        outsideAllowed: true,
        outsideFee: 0,
        inHousePrice: 14000,
        inHousePackageName: 'Live Orchestra Band'
      },
      advanceDepositPercent: 25,
      taxPercent: 18
    },
    cateringDetails: { available: true, outsideAllowed: true, vegAvailable: true, nonVegAllowed: true, pricePerPlate: '₹400 – ₹750', note: 'Catering available.' },
    decorDetails: { available: true, outsideAllowed: true, stageDecor: true, flowerDecor: true, traditionalDecor: true, receptionDecor: true, note: 'Wide stage area.' },
    roomsDetails: { hasRooms: true, count: 8, roomType: '8 AC Deluxe Rooms', totalCapacity: '30 Guests', checkIn: '05:00 AM', checkOut: '11:00 PM', note: 'Air-conditioned rooms.' },
    policies: { depositPercent: '25% Advance', cancellationPolicy: 'Refundable up to 30 days prior.', eventTimings: 'Morning & Evening slots.', musicPolicy: 'Permitted per city rules.', parkingRules: '80 cars.', outsideVendors: 'Allowed.' },
    locationDetails: { address: 'Aruppukottai Main Road, Villapuram', area: 'Villapuram', city: 'Madurai', pin: '625012', landmark: 'Near Ring Road', distances: [{ label: 'Madurai Junction', dist: '7.0 km' }] },
    reviewsList: [{ id: 'r50', name: 'M. Selvam', date: 'November 2025', rating: 4.6, eventType: 'Family Function', comment: 'Spacious hall with good acoustics.' }]
  }
];

// Helper function to get mahal by slug or fallback, with localStorage overrides
export function getMahalBySlug(slug) {
  const base = ALL_MAHALS.find(m => m.slug === slug || m.id === slug) || ALL_MAHALS[0];
  
  try {
    const saved = localStorage.getItem('madurai_mahals_override_' + base.id);
    if (saved) {
      const override = JSON.parse(saved);
      return {
        ...base,
        ...override,
        config: { ...(base.config || {}), ...(override.config || {}) },
        policies: { ...(base.policies || {}), ...(override.policies || {}) },
        cateringDetails: { ...(base.cateringDetails || {}), ...(override.cateringDetails || {}) },
        decorDetails: { ...(base.decorDetails || {}), ...(override.decorDetails || {}) },
        roomsDetails: { ...(base.roomsDetails || {}), ...(override.roomsDetails || {}) },
      };
    }
  } catch (e) {
    // Ignore localStorage parse error fallback
  }

  return base;
}

export const POPULAR_LOCATIONS = [
  { label: 'All Areas', slug: 'all' },
  { label: 'Anna Nagar', slug: 'anna-nagar' },
  { label: 'KK Nagar', slug: 'kk-nagar' },
  { label: 'Thirunagar', slug: 'thirunagar' },
  { label: 'Tallakulam', slug: 'tallakulam' },
  { label: 'Mattuthavani', slug: 'mattuthavani' },
  { label: 'Bypass Road', slug: 'bypass-road' },
];
