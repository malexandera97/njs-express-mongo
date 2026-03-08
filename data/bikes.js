// Coleccion de bicicletas en memoria
// Ubicaciones cercanas al centro del mapa (Parque Central, Tegucigalpa)

const bikes = [
  {
    id: '001',
    model: 'Trek FX 3',
    brand: 'Trek',
    color: 'Rojo',
    available: true,
    location: {
      description: 'Parque Central, Tegucigalpa',
      lat: 14.1005,
      lng: -87.2063
    }
  },
  {
    id: '002',
    model: 'Giant Escape 3',
    brand: 'Giant',
    color: 'Azul',
    available: true,
    location: {
      description: 'Parque La Merced',
      lat: 14.1035,
      lng: -87.2090
    }
  },
  {
    id: '003',
    model: 'Specialized Sirrus',
    brand: 'Specialized',
    color: 'Verde',
    available: false,
    location: {
      description: 'Boulevard Morazán',
      lat: 14.0990,
      lng: -87.1930
    }
  },
  {
    id: '004',
    model: 'Cannondale Quick 4',
    brand: 'Cannondale',
    color: 'Amarillo',
    available: true,
    location: {
      description: 'Estadio Nacional',
      lat: 14.0922,
      lng: -87.2059
    }
  }
];

module.exports = bikes;
