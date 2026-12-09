const User = require('../models/User');
const Destination = require('../models/Destination');
const Booking = require('../models/Booking');
const Review = require('../models/Review');
const TourismRecord = require('../models/TourismRecord');

const DESTINATIONS_SEED = [
  {
    name: 'Kyoto Cultural Sanctuary',
    slug: 'kyoto-japan',
    country: 'Japan',
    region: 'Asia',
    category: 'Cultural',
    tagline: 'Ancient wooden temples, serene bamboo groves, and timeless tea-house alleys.',
    description:
      'Kyoto blends over a millennium of imperial heritage with refined culinary artistry. From Fushimi Inari’s mountain trails and Arashiyama’s towering bamboo forest to lantern-lit Gion lanes, travelers experience Japan’s living cultural heart.',
    highlights: [
      'Fushimi Inari Taisha Dawn Hike',
      'Arashiyama Bamboo Grove & Tenryu-ji',
      'Gion Geisha District Evening Walk',
      'Kinkaku-ji Golden Pavilion & Zen Gardens',
    ],
    bestTimeToVisit: 'March – May & October – November',
    averageCostPerDay: 165,
    currency: 'USD',
    rating: 4.9,
    reviewCount: 2,
    visitorCountMonthly: 74500,
    popularityScore: 98,
    featured: true,
    coordinates: { lat: 35.0116, lng: 135.7681 },
    images: ['/images/kyoto.jpg'],
    travelGuide: {
      overview:
        'Start major temple visits before 8:00 AM to enjoy peaceful courtyards. Use an ICOCA transit card for effortless bus and subway connections across Higashiyama and Arashiyama.',
      tips: [
        'Reserve Nishiki Market food tours and tea ceremonies at least 2 weeks ahead.',
        'Carry small yen coins for shrine offerings and traditional sweet stalls.',
        'Walk the Philosopher’s Path early morning during spring blossom season.',
      ],
      localCuisine: ['Kaiseki Multi-Course Dining', 'Uji Matcha Parfaits', 'Yudofu Simmered Tofu', 'Nishiki Skewers'],
      packingList: ['Slip-on walking shoes for temple interiors', 'Light rain shell', 'Portable Wi-Fi / eSIM', 'Reusable water bottle'],
      safetyNotes: 'Kyoto is exceptionally safe; observe photography bans on private Gion side streets.',
    },
    accommodations: [
      {
        name: 'Higashiyama Heritage Ryokan',
        type: 'Boutique Stay',
        pricePerNight: 240,
        rating: 4.9,
        amenities: ['Tatami Suites', 'Private Onsen Bath', 'Kaiseki Breakfast', 'Garden View'],
        distanceFromCenter: '0.9 km from Gion',
      },
      {
        name: 'Kamo River Urban Hotel',
        type: 'Hotel',
        pricePerNight: 145,
        rating: 4.7,
        amenities: ['High-Speed Wi-Fi', 'Bike Rental', 'Express Check-in', 'Rooftop Lounge'],
        distanceFromCenter: '0.4 km from Kawaramachi',
      },
      {
        name: 'Arashiyama Cedar Eco Stay',
        type: 'Eco Lodge',
        pricePerNight: 110,
        rating: 4.6,
        amenities: ['Organic Tea Bar', 'Riverfront Deck', 'Laundry Access'],
        distanceFromCenter: '6.5 km from Kyoto Station',
      },
    ],
    transportOptions: [
      {
        mode: 'High-Speed Rail',
        provider: 'JR Tokaido Shinkansen',
        estimatedCost: 95,
        duration: '2h 15m from Tokyo',
        notes: 'Frequent departures every 15 minutes; reserve Mount Fuji side seats.',
      },
      {
        mode: 'Private Transfer',
        provider: 'Kansai Airport MK Limo',
        estimatedCost: 48,
        duration: '1h 20m from KIX Airport',
        notes: 'Door-to-door luggage assistance directly to Kyoto hotels.',
      },
      {
        mode: 'Shuttle Bus',
        provider: 'Kyoto City Loop & Subway Pass',
        estimatedCost: 9,
        duration: 'Unlimited 24h local transit',
        notes: 'Covers all major shrine corridors and downtown stations.',
      },
    ],
    monthlyTrends: [48, 52, 86, 98, 84, 68, 74, 79, 76, 92, 99, 64],
  },
  {
    name: 'Santorini Caldera Horizon',
    slug: 'santorini-greece',
    country: 'Greece',
    region: 'Europe',
    category: 'Beach',
    tagline: 'Volcanic cliffs, blue-domed Cycladic villages, and Aegean sunset sailing.',
    description:
      'Perched atop an ancient volcanic crater, Santorini captivates visitors with gleaming whitewashed architecture in Oia and Fira, black-sand beaches in Perissa, and cliffside vineyards producing crisp Assyrtiko wines.',
    highlights: [
      'Oia Castle Golden Hour Panorama',
      'Caldera Catamaran & Hot Springs Cruise',
      'Fira to Oia Scenic Rim Trail',
      'Akrotiri Bronze Age Excavations',
    ],
    bestTimeToVisit: 'May – June & September – October',
    averageCostPerDay: 230,
    currency: 'USD',
    rating: 4.8,
    reviewCount: 2,
    visitorCountMonthly: 68200,
    popularityScore: 95,
    featured: true,
    coordinates: { lat: 36.3932, lng: 25.4615 },
    images: ['/images/santorini.jpg'],
    travelGuide: {
      overview:
        'Shoulder months (May, June, September) deliver warm sea temperatures without peak mid-summer cruise crowds. Base in Imerovigli for tranquil caldera views within walking distance of Fira.',
      tips: [
        'Hike the 10 km Fira–Oia rim path at sunrise with 2 liters of water.',
        'Book sunset caldera dining terraces 3 weeks in advance.',
        'Try local cherry tomatoes and fava puree at seaside tavernas in Ammoudi Bay.',
      ],
      localCuisine: ['Grilled Octopus', 'Santorini Fava', 'Tomato Keftedes', 'Assyrtiko Wine'],
      packingList: ['UV sunglasses & reef-safe sunscreen', 'Grip sandals for cobblestones', 'Light linen layers', 'Windbreaker for ferry decks'],
      safetyNotes: 'Cliff pathways have uneven volcanic stone steps; use sturdy footwear after dusk.',
    },
    accommodations: [
      {
        name: 'Imerovigli Azure Cliff Suites',
        type: 'Boutique Stay',
        pricePerNight: 340,
        rating: 4.9,
        amenities: ['Infinity Plunge Pool', 'Caldera Terrace', 'Breakfast Included', 'Concierge'],
        distanceFromCenter: '2.1 km from Fira',
      },
      {
        name: 'Perissa Black Sand Resort',
        type: 'Resort',
        pricePerNight: 175,
        rating: 4.6,
        amenities: ['Beachfront Cabanas', 'Poolside Bar', 'Airport Shuttle'],
        distanceFromCenter: '11 km from Fira',
      },
    ],
    transportOptions: [
      {
        mode: 'Flight',
        provider: 'Aegean Airlines (ATH -> JTR)',
        estimatedCost: 110,
        duration: '45m from Athens',
        notes: 'Fastest link to Santorini Thira Airport with frequent daily flights.',
      },
      {
        mode: 'Ferry',
        provider: 'SeaJets High-Speed Catamaran',
        estimatedCost: 85,
        duration: '4h 50m from Piraeus Port',
        notes: 'Scenic Cyclades island-hopping option via Paros and Naxos.',
      },
      {
        mode: 'Car Rental',
        provider: 'Cyclades Mobility',
        estimatedCost: 52,
        duration: 'Per day flexible',
        notes: 'Ideal for exploring Akrotiri, Red Beach, and Megalochori.',
      },
    ],
    monthlyTrends: [22, 26, 38, 62, 85, 96, 100, 99, 89, 68, 34, 25],
  },
  {
    name: 'Zermatt & Matterhorn Peaks',
    slug: 'zermatt-switzerland',
    country: 'Switzerland',
    region: 'Europe',
    category: 'Mountain',
    tagline: 'Car-free alpine charm beneath Switzerland’s iconic pyramid peak.',
    description:
      'Set in the Valais Alps at 1,620 meters, Zermatt offers year-round glacier skiing, cogwheel mountain railways up to Gornergrat, crystal-clear alpine lakes, and sustainable electric village transit.',
    highlights: [
      'Gornergrat Railway Sunrise Panorama',
      'Matterhorn Glacier Paradise Cable Car',
      'Five Lakes Trail (Stellisee Reflection)',
      'Glacier Express Scenic Rail Journey',
    ],
    bestTimeToVisit: 'June – September (Hiking) & December – March (Skiing)',
    averageCostPerDay: 275,
    currency: 'USD',
    rating: 4.9,
    reviewCount: 1,
    visitorCountMonthly: 51800,
    popularityScore: 93,
    featured: true,
    coordinates: { lat: 46.0207, lng: 7.7491 },
    images: ['/images/zermatt.jpg'],
    travelGuide: {
      overview:
        'Zermatt is completely car-free—leave vehicles in Tasch and take the 12-minute shuttle train. Purchase a Swiss Half Fare Card if riding multiple mountain gondolas.',
      tips: [
        'Check live mountain webcams at 7:00 AM before purchasing high-altitude gondola tickets.',
        'Start the Five Lakes Walk from Sunnegga for classic Matterhorn reflections in Stellisee.',
        'Reserve Glacier Express panoramic seats months ahead.',
      ],
      localCuisine: ['Valais Cheese Fondue', 'Rosti Alpine Skillet', 'Raclette', 'Swiss Artisan Chocolate'],
      packingList: ['Layered thermal fleece', 'Waterproof hiking boots', 'High-SPF lip balm & glacier sunglasses', 'Power bank (cold drains batteries)'],
      safetyNotes: 'High-altitude trails reach 3,883m; stay hydrated and monitor rapid alpine weather shifts.',
    },
    accommodations: [
      {
        name: 'Matterhorn Timber Chalet Hotel',
        type: 'Hotel',
        pricePerNight: 310,
        rating: 4.9,
        amenities: ['Heated Alpine Spa', 'Matterhorn Balcony', 'Ski Locker Room', 'Breakfast Buffet'],
        distanceFromCenter: '0.3 km from Zermatt Bahnhof',
      },
      {
        name: 'Alpine Eco Basecamp',
        type: 'Eco Lodge',
        pricePerNight: 165,
        rating: 4.7,
        amenities: ['Shared Gourmet Kitchen', 'Sauna', 'Trail Briefing Desk'],
        distanceFromCenter: '0.8 km from center',
      },
    ],
    transportOptions: [
      {
        mode: 'High-Speed Rail',
        provider: 'SBB Swiss Federal Railways',
        estimatedCost: 115,
        duration: '3h 15m from Zurich Airport',
        notes: 'Seamless timed connections via Visp directly into car-free Zermatt.',
      },
      {
        mode: 'Shuttle Bus',
        provider: 'Zermatt E-Taxi & Electric Bus',
        estimatedCost: 14,
        duration: '10m village transfer',
        notes: 'Zero-emission electric vehicles operating across the village.',
      },
    ],
    monthlyTrends: [88, 92, 85, 58, 52, 74, 94, 96, 80, 56, 48, 95],
  },
  {
    name: 'Machu Picchu & Sacred Valley',
    slug: 'machu-picchu-peru',
    country: 'Peru',
    region: 'Americas',
    category: 'Heritage',
    tagline: 'Misty Andean cloud forests guarding the 15th-century Incan citadel.',
    description:
      'High above the Urubamba River, Machu Picchu stands as an architectural marvel of dry-stone engineering aligned with astronomical solstices. Combine the citadel with Cusco’s colonial plazas and Sacred Valley markets.',
    highlights: [
      'Circuit 2 Classic Citadel Terrace Sunrise',
      'Sacred Valley Ollantaytambo Fortress',
      'Vistadome Glass-Roof Train Ride',
      'Pisac Artisan Market & Terraces',
    ],
    bestTimeToVisit: 'April – October (Dry Andean Season)',
    averageCostPerDay: 145,
    currency: 'USD',
    rating: 4.9,
    reviewCount: 1,
    visitorCountMonthly: 58900,
    popularityScore: 96,
    featured: true,
    coordinates: { lat: -13.1631, lng: -72.545 },
    images: ['/images/machu-picchu.jpg'],
    travelGuide: {
      overview:
        'Spend your first 2 days in the lower Sacred Valley (Urubamba or Ollantaytambo at ~2,800m) to acclimatize comfortably before visiting Cusco or hiking mountain circuits.',
      tips: [
        'Book timed entry Circuit tickets and Hiram Bingham/Vistadome trains 6–8 weeks in advance.',
        'Carry your original physical passport—it is mandatory at the citadel gate.',
        'Pack insect repellent for cloud-forest gnats around Aguas Calientes.',
      ],
      localCuisine: ['Lomo Saltado', 'Andean Quinoa Soup', 'Ceviche Classico', 'Coca Leaf Tea'],
      packingList: ['Rain poncho', 'Physical passport', 'Trekking poles with rubber tips', 'Electrolyte packets'],
      safetyNotes: 'Avoid strenuous uphill hikes on Day 1 at altitude; rest and hydrate.',
    },
    accommodations: [
      {
        name: 'Sacred Valley Sanctuary Lodge',
        type: 'Eco Lodge',
        pricePerNight: 195,
        rating: 4.8,
        amenities: ['Riverfront Gardens', 'Organic Andean Dining', 'Oxygen-Enriched Rooms'],
        distanceFromCenter: '1.2 km from Ollantaytambo',
      },
      {
        name: 'Aguas Calientes Boutique Inn',
        type: 'Boutique Stay',
        pricePerNight: 115,
        rating: 4.6,
        amenities: ['Early 5 AM Breakfast Box', 'Hot Springs Access', 'Train Station Pickup'],
        distanceFromCenter: '0.2 km from Machu Picchu Bus Stop',
      },
    ],
    transportOptions: [
      {
        mode: 'High-Speed Rail',
        provider: 'PeruRail Vistadome',
        estimatedCost: 92,
        duration: '1h 45m from Ollantaytambo',
        notes: 'Panoramic windows along the Urubamba canyon.',
      },
      {
        mode: 'Flight',
        provider: 'LATAM Airlines (LIM -> CUZ)',
        estimatedCost: 110,
        duration: '1h 20m from Lima',
        notes: 'Morning flights experience fewer Andean weather delays.',
      },
      {
        mode: 'Shuttle Bus',
        provider: 'Consettur Citadel Shuttle',
        estimatedCost: 24,
        duration: '25m winding ascent',
        notes: 'Round-trip shuttle from Aguas Calientes to citadel entrance.',
      },
    ],
    monthlyTrends: [44, 40, 56, 74, 88, 95, 98, 97, 89, 78, 62, 52],
  },
  {
    name: 'Ubud & Nusa Penida, Bali',
    slug: 'bali-indonesia',
    country: 'Indonesia',
    region: 'Asia',
    category: 'Beach',
    tagline: 'Emerald rice terraces, wellness sanctuaries, and dramatic limestone coves.',
    description:
      'Bali pairs lush highland spirituality in Ubud with world-class coastal cliffs in Uluwatu and Nusa Penida. Visitors enjoy sunrise volcano treks, Balinese temple ceremonies, and restorative eco-resorts.',
    highlights: [
      'Tegalalang Emerald Rice Terraces',
      'Kelingking Cliff & Nusa Penida Snorkeling',
      'Mount Batur Sunrise Volcano Trek',
      'Uluwatu Cliffside Kecak Fire Dance',
    ],
    bestTimeToVisit: 'April – October (Dry Season)',
    averageCostPerDay: 95,
    currency: 'USD',
    rating: 4.7,
    reviewCount: 1,
    visitorCountMonthly: 89400,
    popularityScore: 94,
    featured: false,
    coordinates: { lat: -8.5069, lng: 115.2625 },
    images: ['/images/bali.jpg'],
    travelGuide: {
      overview:
        'Split your stay between Ubud’s jungle canopy (3–4 nights) and coastal Uluwatu or Seminyak (3–4 nights) to minimize island traffic.',
      tips: [
        'Hire a vetted local driver for full-day temple and waterfall loops.',
        'Bring a sarong and sash when entering Hindu temples (many provide rentals at gates).',
        'Book fast boats to Nusa Penida from Sanur Harbor at 7:30 AM for calmer seas.',
      ],
      localCuisine: ['Nasi Campur', 'Babi Guling', 'Smoothie Bowls', 'Balinese Kopi Luwak'],
      packingList: ['Breathable cotton wear', 'Reef-safe sunscreen', 'Temple sarong', 'Dry bag for boat transfers'],
      safetyNotes: 'Drink only bottled/filtered water and wear helmets if riding scooters.',
    },
    accommodations: [
      {
        name: 'Ayung Valley Jungle Canopy Resort',
        type: 'Resort',
        pricePerNight: 185,
        rating: 4.9,
        amenities: ['Infinity Jungle Pool', 'Daily Yoga Shala', 'Spa Pavilion', 'Floating Breakfast'],
        distanceFromCenter: '4.0 km from Ubud Palace',
      },
      {
        name: 'Canggu Surf & Cowork Villa',
        type: 'Villa',
        pricePerNight: 88,
        rating: 4.6,
        amenities: ['Fiber Wi-Fi', 'Surfboard Rack', 'Plunge Pool'],
        distanceFromCenter: '0.7 km from Batu Bolong Beach',
      },
    ],
    transportOptions: [
      {
        mode: 'Private Transfer',
        provider: 'Bali Eco Driver Network',
        estimatedCost: 42,
        duration: 'Full-day 8h charter',
        notes: 'Air-conditioned SUV with English-speaking local guide.',
      },
      {
        mode: 'Ferry',
        provider: 'Sanur Fast Boat Co.',
        estimatedCost: 26,
        duration: '40m to Nusa Penida',
        notes: 'Includes harbor shuttle pickup from South Bali hotels.',
      },
    ],
    monthlyTrends: [64, 62, 68, 76, 84, 92, 98, 99, 90, 82, 71, 80],
  },
  {
    name: 'Marrakech Medina & Atlas',
    slug: 'marrakech-morocco',
    country: 'Morocco',
    region: 'Africa',
    category: 'Cultural',
    tagline: 'Spice-scented souks, tiled courtyard riads, and Atlas Mountain horizons.',
    description:
      'Known as the Red City, Marrakech immerses travelers in centuries-old craft markets, tranquil Majorelle botanical gardens, ornate Bahia Palace mosaics, and sunset mint tea overlooking Jemaa el-Fnaa.',
    highlights: [
      'Jardin Majorelle & YSL Museum',
      'Medina Artisanal Souks & Ben Youssef Madrasa',
      'Agafay Desert & High Atlas Day Excursion',
      'Traditional Courtyard Riad Hammam Spa',
    ],
    bestTimeToVisit: 'March – May & September – November',
    averageCostPerDay: 105,
    currency: 'USD',
    rating: 4.7,
    reviewCount: 1,
    visitorCountMonthly: 49200,
    popularityScore: 89,
    featured: false,
    coordinates: { lat: 31.6295, lng: -7.9811 },
    images: ['/images/marrakech.jpg'],
    travelGuide: {
      overview:
        'Stay inside a restored Medina riad for authentic Moroccan hospitality, and arrange your first airport pickup directly through your riad host since Medina lanes are pedestrian-only.',
      tips: [
        'Explore the souks with an official licensed heritage guide on your first morning.',
        'Carry Moroccan Dirham cash for artisanal stalls and rooftop cafes.',
        'Take a scenic 90-minute excursion into the Ourika Valley in the High Atlas.',
      ],
      localCuisine: ['Slow-Cooked Lamb Tagine', 'Couscous Royale', 'Pastilla', 'Fresh Mint Tea'],
      packingList: ['Modest breathable linen', 'Comfortable closed walking shoes', 'Sun hat', 'Crossbody zippered bag'],
      safetyNotes: 'Confirm taxi meter usage or agree on fixed fares before departure.',
    },
    accommodations: [
      {
        name: 'Riad Dar Zellige Sanctuary',
        type: 'Boutique Stay',
        pricePerNight: 155,
        rating: 4.9,
        amenities: ['Courtyard Plunge Pool', 'Rooftop Breakfast Terrace', 'Hammam Spa'],
        distanceFromCenter: '0.5 km from Jemaa el-Fnaa',
      },
      {
        name: 'Gueliz Modern Palm Hotel',
        type: 'Hotel',
        pricePerNight: 92,
        rating: 4.5,
        amenities: ['Outdoor Pool', 'Airport Shuttle', '24h Concierge'],
        distanceFromCenter: '2.2 km from Medina',
      },
    ],
    transportOptions: [
      {
        mode: 'Private Transfer',
        provider: 'Riad Chauffeur Transfer',
        estimatedCost: 22,
        duration: '20m from RAK Airport',
        notes: 'Includes porter handoff through Medina alleys to riad door.',
      },
      {
        mode: 'High-Speed Rail',
        provider: 'ONCF Al Boraq & Atlas Rail',
        estimatedCost: 28,
        duration: '2h 40m from Casablanca',
        notes: 'Comfortable air-conditioned rail linking major Moroccan cities.',
      },
    ],
    monthlyTrends: [65, 72, 90, 96, 88, 62, 50, 52, 80, 94, 86, 74],
  },
  {
    name: 'Banff & Lake Louise Wilderness',
    slug: 'banff-canada',
    country: 'Canada',
    region: 'Americas',
    category: 'Adventure',
    tagline: 'Turquoise glacial lakes, jagged Rocky peaks, and scenic wildlife corridors.',
    description:
      'Nestled inside Canada’s oldest national park, Banff delivers dramatic glacier-fed waters at Lake Louise and Moraine Lake, panoramic Bow Valley drives, and alpine canoeing beneath snow-dusted summits.',
    highlights: [
      'Moraine Lake & Valley of the Ten Peaks',
      'Lake Louise Canoeing & Plain of Six Glaciers',
      'Icefields Parkway Scenic Drive',
      'Banff Gondola & Upper Hot Springs',
    ],
    bestTimeToVisit: 'June – September (Lakes) & December – March (Snow)',
    averageCostPerDay: 215,
    currency: 'USD',
    rating: 4.8,
    reviewCount: 1,
    visitorCountMonthly: 54300,
    popularityScore: 91,
    featured: false,
    coordinates: { lat: 51.1784, lng: -115.5708 },
    images: ['/images/banff.jpg'],
    travelGuide: {
      overview:
        'Private cars are restricted at Moraine Lake; reserve Parks Canada Roam Transit shuttles as soon as booking windows open.',
      tips: [
        'Arrive before 6:30 AM or use Parks Canada shuttles for Lake Louise access.',
        'Pack bear spray when hiking backcountry trails and hike in groups.',
        'Drive the Icefields Parkway toward Jasper for Peyto Lake and Athabasca Glacier.',
      ],
      localCuisine: ['Alberta Bison Burger', 'Cedar-Plank Wild Salmon', 'Maple Butter Tarts'],
      packingList: ['Windproof down jacket', 'Waterproof trail shoes', 'Parks Canada Discovery Pass', 'Binoculars for wildlife'],
      safetyNotes: 'Maintain 100m distance from bears and 30m from elk at all times.',
    },
    accommodations: [
      {
        name: 'Bow River Alpine Timber Lodge',
        type: 'Eco Lodge',
        pricePerNight: 245,
        rating: 4.8,
        amenities: ['Mountain Hot Tub', 'Fireplace Suites', 'Roam Transit Pass Included'],
        distanceFromCenter: '1.1 km from Banff Ave',
      },
      {
        name: 'Canmore Rockies Base Hostel',
        type: 'Hostel',
        pricePerNight: 72,
        rating: 4.6,
        amenities: ['Chef Kitchen', 'Gear Drying Room', 'Guided Hike Board'],
        distanceFromCenter: '22 km from Banff Town',
      },
    ],
    transportOptions: [
      {
        mode: 'Shuttle Bus',
        provider: 'Brewster Express & Roam Transit',
        estimatedCost: 58,
        duration: '1h 45m from Calgary Airport (YYC)',
        notes: 'Direct coach transfer into Banff town hotels.',
      },
      {
        mode: 'Car Rental',
        provider: 'Rockies AWD Fleet',
        estimatedCost: 78,
        duration: 'Flexible daily rate',
        notes: 'Essential for driving the Icefields Parkway scenic corridor.',
      },
    ],
    monthlyTrends: [55, 58, 60, 52, 68, 90, 100, 99, 86, 62, 48, 72],
  },
  {
    name: 'Jaipur Royal Heritage Circuit',
    slug: 'jaipur-india',
    country: 'India',
    region: 'Asia',
    category: 'Heritage',
    tagline: 'Pink sandstone palaces, hilltop forts, and vibrant Rajasthani craft heritage.',
    description:
      'Rajasthan’s capital dazzles with Amber Fort’s mirrored halls, Hawa Mahal’s honeycomb facade, the astronomical instruments of Jantar Mantar, and richly spiced royal Rajasthani hospitality.',
    highlights: [
      'Amber Fort & Sheesh Mahal Morning Tour',
      'Hawa Mahal & City Palace Courtyard',
      'Jantar Mantar UNESCO Observatory',
      'Johari Bazaar Gem & Block-Print Walk',
    ],
    bestTimeToVisit: 'October – March',
    averageCostPerDay: 85,
    currency: 'USD',
    rating: 4.7,
    reviewCount: 1,
    visitorCountMonthly: 61400,
    popularityScore: 90,
    featured: false,
    coordinates: { lat: 26.9124, lng: 75.7873 },
    images: ['/images/jaipur.jpg'],
    travelGuide: {
      overview:
        'Use the Jaipur Composite Entry Ticket to access Amber Fort, Hawa Mahal, Jantar Mantar, and Nahargarh Fort smoothly without standing in multiple queues.',
      tips: [
        'Visit Amber Fort at 8:00 AM opening before midday desert warmth.',
        'Catch sunset from Nahargarh Fort ramparts overlooking the Pink City.',
        'Book authentic block-printing workshops in Sanganer or Bagru.',
      ],
      localCuisine: ['Dal Baati Churma', 'Pyaz Kachori', 'Ghevar Dessert', 'Masala Chai in Clay Kulhad'],
      packingList: ['Light cotton attire', 'Sunglasses & wide-brim hat', 'Comfortable sandals', 'Light shawl for evenings'],
      safetyNotes: 'Purchase handicrafts at government-certified emporiums or vetted artisan collectives.',
    },
    accommodations: [
      {
        name: 'Samode Haveli Heritage Palace',
        type: 'Boutique Stay',
        pricePerNight: 160,
        rating: 4.9,
        amenities: ['Courtyard Pool', 'Royal Archways', 'Cultural Folk Music Evenings'],
        distanceFromCenter: '1.4 km from Hawa Mahal',
      },
      {
        name: 'C-Scheme Urban Boutique Hotel',
        type: 'Hotel',
        pricePerNight: 68,
        rating: 4.6,
        amenities: ['Rooftop Cafe', 'High-Speed Wi-Fi', 'Travel Desk'],
        distanceFromCenter: '3.0 km from Old City',
      },
    ],
    transportOptions: [
      {
        mode: 'High-Speed Rail',
        provider: 'Vande Bharat / Shatabdi Express',
        estimatedCost: 22,
        duration: '4h 20m from New Delhi',
        notes: 'Comfortable executive chair-car rail with onboard meals.',
      },
      {
        mode: 'Private Transfer',
        provider: 'Rajasthan Heritage Cab Service',
        estimatedCost: 34,
        duration: 'Full-day 8h local sightseeing',
        notes: 'Air-conditioned sedan covering Amber, Nahargarh, and City Palace.',
      },
    ],
    monthlyTrends: [88, 92, 84, 58, 42, 38, 45, 50, 64, 86, 98, 95],
  },
];

async function seedDatabaseIfEmpty() {
  const existingDestinations = await Destination.countDocuments();
  if (existingDestinations > 0) {
    console.log(`[Seed] Database already contains ${existingDestinations} destinations. Skipping seed.`);
    return;
  }

  console.log('[Seed] Initializing TourVista sample dataset...');

  // 1. Create demo Admin + Travelers
  const users = await User.create([
    {
      name: 'Elena Vance (Admin)',
      email: 'admin@tourvista.com',
      password: 'Admin@123',
      role: 'admin',
      phone: '+1-415-555-0101',
      country: 'United States',
      travelPreferences: ['Cultural', 'Heritage', 'Analytics'],
      bio: 'Lead Tourism Operations Director & Data Analyst at TourVista.',
    },
    {
      name: 'Aarav Mehta',
      email: 'traveler@tourvista.com',
      password: 'Travel@123',
      role: 'user',
      phone: '+1-212-555-0188',
      country: 'Canada',
      travelPreferences: ['Mountain', 'Cultural', 'Adventure'],
      bio: 'Avid photographer and slow-travel enthusiast.',
    },
    {
      name: 'Sophia Lindqvist',
      email: 'sophia@example.com',
      password: 'Travel@123',
      role: 'user',
      phone: '+46-70-555-0142',
      country: 'Sweden',
      travelPreferences: ['Beach', 'Heritage'],
      bio: 'Coastal architecture lover and culinary explorer.',
    },
    {
      name: 'Mateo Alvarez',
      email: 'mateo@example.com',
      password: 'Travel@123',
      role: 'user',
      phone: '+34-612-555-019',
      country: 'Spain',
      travelPreferences: ['Adventure', 'Mountain'],
      bio: 'Backcountry hiker and rail traveler.',
    },
  ]);

  const traveler = users[1];
  const sophia = users[2];
  const mateo = users[3];

  // 2. Create Destinations
  const destinations = await Destination.create(DESTINATIONS_SEED);
  const destBySlug = new Map(destinations.map((d) => [d.slug, d]));

  // 3. Create sample Bookings
  await Booking.create([
    {
      bookingReference: 'TV-2026-KYT81',
      user: traveler._id,
      destination: destBySlug.get('kyoto-japan')._id,
      travelerName: traveler.name,
      travelerEmail: traveler.email,
      travelerPhone: traveler.phone,
      checkInDate: new Date('2026-11-12'),
      checkOutDate: new Date('2026-11-17'),
      guests: { adults: 2, children: 0 },
      packageTier: 'Standard',
      accommodationChoice: 'Higashiyama Heritage Ryokan',
      transportChoice: 'JR Tokaido Shinkansen',
      estimatedTotal: 1650,
      specialRequests: 'Prefer quiet garden-facing tatami suite and vegetarian breakfast option.',
      status: 'Confirmed',
      adminNotes: 'Confirmed with Higashiyama Heritage Ryokan.',
    },
    {
      bookingReference: 'TV-2026-SNT42',
      user: traveler._id,
      destination: destBySlug.get('santorini-greece')._id,
      travelerName: traveler.name,
      travelerEmail: traveler.email,
      travelerPhone: traveler.phone,
      checkInDate: new Date('2027-05-18'),
      checkOutDate: new Date('2027-05-23'),
      guests: { adults: 2, children: 0 },
      packageTier: 'Luxury',
      accommodationChoice: 'Imerovigli Azure Cliff Suites',
      transportChoice: 'Aegean Airlines (ATH -> JTR)',
      estimatedTotal: 3795,
      specialRequests: 'Interested in sunset catamaran excursion.',
      status: 'Pending',
    },
    {
      bookingReference: 'TV-2026-ZRM19',
      user: sophia._id,
      destination: destBySlug.get('zermatt-switzerland')._id,
      travelerName: sophia.name,
      travelerEmail: sophia.email,
      travelerPhone: sophia.phone,
      checkInDate: new Date('2026-08-04'),
      checkOutDate: new Date('2026-08-08'),
      guests: { adults: 2, children: 1 },
      packageTier: 'Standard',
      accommodationChoice: 'Matterhorn Timber Chalet Hotel',
      transportChoice: 'SBB Swiss Federal Railways',
      estimatedTotal: 2750,
      status: 'Completed',
      adminNotes: 'Completed trip; high post-trip satisfaction.',
    },
    {
      bookingReference: 'TV-2026-MCH64',
      user: mateo._id,
      destination: destBySlug.get('machu-picchu-peru')._id,
      travelerName: mateo.name,
      travelerEmail: mateo.email,
      travelerPhone: mateo.phone,
      checkInDate: new Date('2026-12-22'),
      checkOutDate: new Date('2026-12-27'),
      guests: { adults: 2, children: 0 },
      packageTier: 'Custom',
      accommodationChoice: 'Sacred Valley Sanctuary Lodge',
      transportChoice: 'PeruRail Vistadome',
      estimatedTotal: 1813,
      specialRequests: 'Early morning Circuit 2 entry requested.',
      status: 'Confirmed',
    },
    {
      bookingReference: 'TV-2026-JPR07',
      user: sophia._id,
      destination: destBySlug.get('jaipur-india')._id,
      travelerName: sophia.name,
      travelerEmail: sophia.email,
      travelerPhone: sophia.phone,
      checkInDate: new Date('2026-12-28'),
      checkOutDate: new Date('2027-01-02'),
      guests: { adults: 2, children: 0 },
      packageTier: 'Luxury',
      accommodationChoice: 'Samode Haveli Heritage Palace',
      transportChoice: 'Vande Bharat / Shatabdi Express',
      estimatedTotal: 1403,
      status: 'Pending',
    },
  ]);

  // 4. Create Visitor Reviews
  await Review.create([
    {
      user: traveler._id,
      destination: destBySlug.get('kyoto-japan')._id,
      rating: 5,
      title: 'Unforgettable autumn mornings in Higashiyama',
      comment:
        'Following the TourVista dawn itinerary saved us from midday crowds at Fushimi Inari. The ICOCA transit notes and ryokan recommendation were spot-on.',
      visitDate: '2026-10',
      travelType: 'Couple',
    },
    {
      user: sophia._id,
      destination: destBySlug.get('kyoto-japan')._id,
      rating: 5,
      title: 'Peaceful bamboo groves and incredible matcha',
      comment:
        'Everything from Shinkansen seat booking advice to local Uji matcha spots made Kyoto effortless to navigate.',
      visitDate: '2026-09',
      travelType: 'Friends',
    },
    {
      user: sophia._id,
      destination: destBySlug.get('santorini-greece')._id,
      rating: 5,
      title: 'Imerovigli sunsets beat the Oia crowds',
      comment:
        'Staying in Imerovigli as suggested in the travel guide gave us peaceful caldera vistas and a gorgeous rim hike straight to Oia.',
      visitDate: '2026-09',
      travelType: 'Couple',
    },
    {
      user: mateo._id,
      destination: destBySlug.get('santorini-greece')._id,
      rating: 4.5,
      title: 'Incredible catamaran sailing day',
      comment:
        'Crystal blue waters around the volcanic hot springs. Shoulder season weather in September was ideal.',
      visitDate: '2026-09',
      travelType: 'Friends',
    },
    {
      user: sophia._id,
      destination: destBySlug.get('zermatt-switzerland')._id,
      rating: 5,
      title: 'Stellisee reflection was pure magic',
      comment:
        'Car-free Zermatt is spotless and SBB train timing worked to the exact minute. Expensive, so the daily cost estimates were super helpful for budgeting.',
      visitDate: '2026-08',
      travelType: 'Family',
    },
    {
      user: mateo._id,
      destination: destBySlug.get('machu-picchu-peru')._id,
      rating: 5,
      title: 'Acclimatizing in Sacred Valley made all the difference',
      comment:
        'Ollantaytambo lodge was serene and the Vistadome rail through the Urubamba canyon felt like a National Geographic film.',
      visitDate: '2026-07',
      travelType: 'Solo',
    },
    {
      user: traveler._id,
      destination: destBySlug.get('bali-indonesia')._id,
      rating: 4.7,
      title: 'Balanced jungle wellness and ocean cliffs',
      comment:
        'Loved splitting time between Ubud rice terraces and Uluwatu cliffs. Early morning ferry to Nusa Penida was totally worth the wake-up.',
      visitDate: '2026-06',
      travelType: 'Couple',
    },
    {
      user: mateo._id,
      destination: destBySlug.get('marrakech-morocco')._id,
      rating: 4.7,
      title: 'Warm hospitality inside the Medina riads',
      comment:
        'Mint tea on the rooftop terrace at dusk while listening to the city below is an experience I will never forget.',
      visitDate: '2026-05',
      travelType: 'Solo',
    },
    {
      user: traveler._id,
      destination: destBySlug.get('banff-canada')._id,
      rating: 4.8,
      title: 'Glacial turquoise lakes beyond any photo',
      comment:
        'Booked the Parks Canada shuttle early per the travel guide and reached Moraine Lake right at sunrise.',
      visitDate: '2026-07',
      travelType: 'Family',
    },
    {
      user: sophia._id,
      destination: destBySlug.get('jaipur-india')._id,
      rating: 4.7,
      title: 'Architectural wonder and vibrant bazaars',
      comment:
        'The composite heritage pass saved huge wait times at Amber Fort and Jantar Mantar. Dal Baati Churma was unforgettable!',
      visitDate: '2026-02',
      travelType: 'Couple',
    },
  ]);

  // 5. Create rich 12-month Tourism Data Collection Records across 2025 & 2026
  const tourismRecords = [];
  const slugs = destinations.map((d) => d.slug);

  for (let month = 1; month <= 12; month += 1) {
    // Rotate 2-3 destinations per month in 2026 for comprehensive monthly series
    for (let offset = 0; offset < 3; offset += 1) {
      const slug = slugs[(month + offset) % slugs.length];
      const dest = destBySlug.get(slug);
      const trendFactor = (dest.monthlyTrends[month - 1] || 75) / 100;
      const domestic = Math.round(dest.visitorCountMonthly * 0.36 * trendFactor);
      const international = Math.round(dest.visitorCountMonthly * 0.64 * trendFactor);
      const stayDays = Number((3.8 + trendFactor * 2.4).toFixed(1));
      const revenue = Math.round((domestic + international) * dest.averageCostPerDay * (stayDays * 0.45));
      const satisfaction = Number(Math.min(98, 86 + dest.rating * 2.1 - (trendFactor > 0.95 ? 1.2 : 0)).toFixed(1));

      tourismRecords.push({
        recordCode: `TR-2026-${String(month).padStart(2, '0')}-${dest.slug.slice(0, 3).toUpperCase()}`,
        destination: dest._id,
        year: 2026,
        month,
        domesticVisitors: domestic,
        internationalVisitors: international,
        avgStayDays: stayDays,
        tourismRevenueUSD: revenue,
        satisfactionIndex: satisfaction,
        peakSeason: trendFactor >= 0.85,
        dataSource: 'TourVista Regional Telemetry & Hospitality Boards',
        notes: trendFactor >= 0.85 ? 'Peak seasonal demand observed.' : 'Balanced shoulder/off-peak visitor flow.',
      });
    }
  }

  // Also add 2025 comparative quarter records
  for (const quarterMonth of [3, 6, 9, 12]) {
    for (const dest of destinations.slice(0, 4)) {
      const trendFactor = (dest.monthlyTrends[quarterMonth - 1] || 70) / 100;
      const domestic = Math.round(dest.visitorCountMonthly * 0.31 * trendFactor);
      const international = Math.round(dest.visitorCountMonthly * 0.56 * trendFactor);
      const stayDays = Number((3.6 + trendFactor * 2.1).toFixed(1));
      const revenue = Math.round((domestic + international) * dest.averageCostPerDay * (stayDays * 0.42));

      tourismRecords.push({
        recordCode: `TR-2025-${String(quarterMonth).padStart(2, '0')}-${dest.slug.slice(0, 3).toUpperCase()}`,
        destination: dest._id,
        year: 2025,
        month: quarterMonth,
        domesticVisitors: domestic,
        internationalVisitors: international,
        avgStayDays: stayDays,
        tourismRevenueUSD: revenue,
        satisfactionIndex: 89.4,
        peakSeason: trendFactor >= 0.85,
        dataSource: 'Annual Tourism Census Archive',
        notes: '2025 baseline benchmark record.',
      });
    }
  }

  await TourismRecord.create(tourismRecords);
  console.log(`[Seed] Seeded ${users.length} users, ${destinations.length} destinations, and ${tourismRecords.length} tourism records.`);
}

module.exports = { seedDatabaseIfEmpty };
