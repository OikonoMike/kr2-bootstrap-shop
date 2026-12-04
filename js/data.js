const MODELS = [
  {
    id: 'qashqai',
    name: 'Nissan Qashqai',
    monogram: 'NQ',
    klass: 'Кроссовер',
    body: 'suv',
    bodyName: 'SUV',
    drive: 'Передний / полный',
    years: '2013 — н. в.',
    power: [110, 144],
    consumption: [5.6, 7.8],
    usage: ['city', 'mixed'],
    seats: 5,
    reliability: 3,
    service: 'middle',
    engines: [
      { name: '1.2 DIG-T', power: 115, fuel: 'Бензин', consumption: 5.6 },
      { name: '1.6 MPI', power: 117, fuel: 'Бензин', consumption: 6.4 },
      { name: '2.0 MPI', power: 144, fuel: 'Бензин', consumption: 7.0 },
      { name: '2.0 4WD', power: 144, fuel: 'Бензин', consumption: 7.8 },
      { name: '1.5 dCi', power: 110, fuel: 'Дизель', consumption: 5.6 }
    ]
  },
  {
    id: 'polo',
    name: 'Volkswagen Polo',
    monogram: 'VP',
    klass: 'Седан',
    body: 'sedan',
    bodyName: 'Седан',
    drive: 'Передний',
    years: '2010–2020',
    power: [90, 110],
    consumption: [5.5, 6.5],
    usage: ['city', 'mixed'],
    seats: 5,
    reliability: 4,
    service: 'low',
    engines: [
      { name: '1.6 MPI 90', power: 90, fuel: 'Бензин', consumption: 5.5 },
      { name: '1.6 MPI 105', power: 105, fuel: 'Бензин', consumption: 5.9 },
      { name: '1.6 MPI 110', power: 110, fuel: 'Бензин', consumption: 6.5 }
    ]
  },
  {
    id: 'octavia',
    name: 'Skoda Octavia',
    monogram: 'SO',
    klass: 'Лифтбек',
    body: 'liftback',
    bodyName: 'Лифтбек',
    drive: 'Передний',
    years: '2013 — н. в.',
    power: [110, 220],
    consumption: [4.4, 7.3],
    usage: ['city', 'highway', 'mixed'],
    seats: 5,
    reliability: 4,
    service: 'middle',
    engines: [
      { name: '1.6 MPI', power: 110, fuel: 'Бензин', consumption: 6.1 },
      { name: '1.4 TSI', power: 150, fuel: 'Бензин', consumption: 5.3 },
      { name: '1.8 TSI', power: 180, fuel: 'Бензин', consumption: 6.2 },
      { name: '2.0 TSI', power: 220, fuel: 'Бензин', consumption: 6.8 },
      { name: '2.0 TDI', power: 150, fuel: 'Дизель', consumption: 4.4 }
    ]
  },
  {
    id: 'solaris',
    name: 'Hyundai Solaris',
    monogram: 'HS',
    klass: 'Седан',
    body: 'sedan',
    bodyName: 'Седан',
    drive: 'Передний',
    years: '2017 — н. в.',
    note: 'С 2023 года модель выпускается под брендом Solaris как Solaris HS — это тот же автомобиль с другим шильдиком.',
    power: [100, 123],
    consumption: [5.7, 7.2],
    usage: ['city', 'mixed'],
    seats: 5,
    reliability: 5,
    service: 'low',
    engines: [
      { name: '1.4 MPI', power: 100, fuel: 'Бензин', consumption: 5.7 },
      { name: '1.6 MPI', power: 123, fuel: 'Бензин', consumption: 6.3 },
      { name: '1.6 MPI АКПП', power: 123, fuel: 'Бензин', consumption: 7.2 }
    ]
  },
  {
    id: 'sclass',
    name: 'Mercedes-Benz S-class W222',
    monogram: 'MS',
    klass: 'Седан',
    body: 'sedan',
    bodyName: 'Седан',
    drive: 'Задний / полный',
    years: '2013 — н. в.',
    power: [249, 455],
    consumption: [6.9, 11.0],
    usage: ['highway'],
    seats: 5,
    reliability: 3,
    service: 'high',
    engines: [
      { name: 'S350 d', power: 249, fuel: 'Дизель', consumption: 6.9 },
      { name: 'S400', power: 333, fuel: 'Бензин', consumption: 8.6 },
      { name: 'S500', power: 455, fuel: 'Бензин', consumption: 9.1 },
      { name: 'S500 4MATIC', power: 455, fuel: 'Бензин', consumption: 11.0 }
    ]
  },
  {
    id: 'bmw7',
    name: 'BMW 7-серия G11',
    monogram: 'B7',
    klass: 'Седан',
    body: 'sedan',
    bodyName: 'Седан',
    drive: 'Задний / полный',
    years: '2015–2022',
    power: [249, 450],
    consumption: [5.9, 11.5],
    usage: ['highway'],
    seats: 5,
    reliability: 2,
    service: 'high',
    engines: [
      { name: '730d', power: 249, fuel: 'Дизель', consumption: 5.9 },
      { name: '740i', power: 326, fuel: 'Бензин', consumption: 7.5 },
      { name: '750i', power: 450, fuel: 'Бензин', consumption: 9.5 },
      { name: '750i xDrive', power: 450, fuel: 'Бензин', consumption: 11.5 }
    ]
  },
  {
    id: 'logan',
    name: 'Renault Logan',
    monogram: 'RL',
    klass: 'Седан',
    body: 'sedan',
    bodyName: 'Седан',
    drive: 'Передний',
    years: '2014–2022',
    power: [82, 113],
    consumption: [5.8, 7.0],
    usage: ['city', 'mixed'],
    seats: 5,
    reliability: 5,
    service: 'low',
    engines: [
      { name: '1.6 MPI 82', power: 82, fuel: 'Бензин', consumption: 5.8 },
      { name: '1.6 MPI 102', power: 102, fuel: 'Бензин', consumption: 6.4 },
      { name: '1.6 MPI 113', power: 113, fuel: 'Бензин', consumption: 7.0 }
    ]
  },
  {
    id: 'vesta',
    name: 'Lada Vesta Cross',
    monogram: 'LV',
    klass: 'Универсал',
    body: 'wagon',
    bodyName: 'Универсал',
    drive: 'Передний',
    years: '2018 — н. в.',
    power: [106, 122],
    consumption: [6.5, 7.5],
    usage: ['city', 'mixed'],
    seats: 5,
    reliability: 4,
    service: 'low',
    engines: [
      { name: '1.6 21129', power: 106, fuel: 'Бензин', consumption: 6.5 },
      { name: '1.8 21179', power: 122, fuel: 'Бензин', consumption: 7.5 }
    ]
  },
  {
    id: 'gtr',
    name: 'Nissan Skyline GT-R R34',
    monogram: 'R34',
    klass: 'Купе',
    body: 'coupe',
    bodyName: 'Купе',
    drive: 'Полный',
    years: '1999–2002',
    power: [276, 280],
    consumption: [11.8, 13.0],
    usage: ['highway'],
    seats: 4,
    reliability: 3,
    service: 'high',
    engines: [
      { name: 'RB26DETT', power: 280, fuel: 'Бензин', consumption: 11.8 },
      { name: 'RB26DETT N1', power: 276, fuel: 'Бензин', consumption: 13.0 }
    ]
  },
  {
    id: 'prado',
    name: 'Toyota Land Cruiser Prado 100',
    monogram: 'LC',
    klass: 'Внедорожник',
    body: 'suv',
    bodyName: 'Внедорожник',
    drive: 'Полный',
    years: '1998–2009',
    power: [163, 249],
    consumption: [11.0, 16.0],
    usage: ['mixed', 'highway'],
    seats: 7,
    reliability: 5,
    service: 'high',
    engines: [
      { name: '3.0 D-4D', power: 163, fuel: 'Дизель', consumption: 11.0 },
      { name: '4.7 V8', power: 235, fuel: 'Бензин', consumption: 15.0 },
      { name: '4.0 V6', power: 249, fuel: 'Бензин', consumption: 16.0 }
    ]
  },
  {
    id: 'vaz2107',
    name: 'ВАЗ 2107',
    monogram: '07',
    klass: 'Седан',
    body: 'sedan',
    bodyName: 'Седан',
    drive: 'Задний',
    years: '1982–2012',
    power: [64, 75],
    consumption: [7.8, 10.5],
    usage: ['city'],
    seats: 5,
    reliability: 3,
    service: 'low',
    engines: [
      { name: '1.3 2105', power: 64, fuel: 'Бензин', consumption: 7.8 },
      { name: '1.6 2106', power: 75, fuel: 'Бензин', consumption: 10.5 }
    ]
  },
  {
    id: 'zeekr',
    name: 'Zeekr 9X Hyper',
    monogram: 'Z9',
    klass: 'Гибридный SUV',
    body: 'suv',
    bodyName: 'SUV',
    drive: 'Полный',
    years: '2025 — н. в.',
    power: [898, 1400],
    consumption: [2.0, 2.5],
    usage: ['city', 'mixed'],
    seats: 6,
    reliability: 3,
    service: 'high',
    engines: [
      { name: '2.0T PHEV', power: 898, fuel: 'Гибрид', consumption: 2.0 },
      { name: '2.0T PHEV Hyper', power: 1400, fuel: 'Гибрид', consumption: 2.5 }
    ]
  }
];
