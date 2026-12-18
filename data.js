// The areas and the sample places on the map. Names, rents and sizes are invented for the mock-up.
// win: the windows of a place in the real-looking picture of the building (street.js); back: true = in the picture of the back.
// map / phone: where the area stands on the drawn map (laptop and phone each have their own layout). p: where a place stands inside its area.
const AREAS = {
  'Ajman': { note: 'United Arab Emirates, by the beach', map: [-13, -9.5], phone: [-3.8, -11.2], places: [
    { kind: 'apartment', name: 'High floor, sea side', beds: 2, furn: true, rent: 'AED 5,200', size: '118 m²', pics: ['balcony', 'living', 'bedroom', 'kitchen'], p: [-1.7, 0.1] },
    { kind: 'apartment', name: 'One bedroom, city side', beds: 1, furn: false, rent: 'AED 3,400', size: '74 m²', pics: ['empty-living', 'empty-room', 'empty-kitchen'], p: [0.4, -0.5] },
    { kind: 'shop', name: 'Shop near the beach', rent: 'AED 6,500', size: '70 m²', pics: ['lobby'], p: [1.9, 0.9] } ] },
  'Al Mabela': { note: 'Muscat, quiet streets and family homes', map: [-9, 2.2], phone: [-4.5, 2.6], places: [
    { kind: 'villa', name: 'Courtyard villa', beds: 4, furn: false, rent: 'OMR 790', size: '285 m²', pics: ['empty-living2', 'empty-kitchen', 'empty-room'], p: [-2, 0.2] },
    { kind: 'apartment', name: 'One bedroom, second floor', beds: 1, furn: true, rent: 'OMR 260', size: '71 m²', pics: ['bedroom2', 'living', 'kitchen'], p: [0.1, -0.4] },
    { kind: 'shop', name: 'Corner shop', rent: 'OMR 450', size: '88 m²', pics: ['lobby'], p: [2, 0.7] } ] },
  'Al Mouj Street': { note: 'Muscat, shopping and city life', map: [0.2, 3.1], phone: [2.6, 5], places: [
    { kind: 'apartment', name: 'Two bedrooms, fifth floor', beds: 2, furn: true, rent: 'OMR 420', size: '112 m²', pics: ['living', 'kitchen', 'bedroom', 'balcony', 'lar-pool'], win: [774, 353, 112, 48] },
    { kind: 'apartment', name: 'One bedroom, fourth floor', beds: 1, furn: true, rent: 'OMR 310', size: '72 m²', pics: ['bedroom2', 'living3', 'kitchen', 'gym'], win: [292, 417, 46, 46] },
    { kind: 'apartment', name: 'Two bedrooms, third floor', beds: 2, furn: false, rent: 'OMR 360', size: '108 m²', pics: ['empty-living', 'empty-room', 'empty-kitchen'], win: [455, 480, 112, 46] },
    { kind: 'apartment', name: 'Three bedrooms, third floor', beds: 3, furn: false, rent: 'OMR 470', size: '138 m²', pics: ['empty-living2', 'empty-kitchen', 'empty-room'], win: [1036, 480, 106, 46] },
    { kind: 'apartment', name: 'Two bedrooms, fifth floor, at the back', beds: 2, furn: true, rent: 'OMR 390', size: '104 m²', pics: ['living3', 'bedroom', 'kitchen', 'gym'], back: true, win: [647, 397, 116, 41] },
    { kind: 'apartment', name: 'One bedroom, third floor, at the back', beds: 1, furn: false, rent: 'OMR 270', size: '68 m²', pics: ['empty-living2', 'empty-room', 'empty-kitchen'], back: true, win: [1080, 523, 112, 38] },
    { kind: 'apartment', no: '609', name: 'Apartment 609, sixth floor', beds: 2, furn: true, rent: 'Apartment 609', price: 'OMR 430', size: '98 m²', pics: ['living'], inside: true, win: [552, 281, 214, 50] }, // our own 3D design of the flat, opens in inside.js
    { kind: 'shop', name: 'Shop on the ground floor', rent: 'OMR 600', size: '64 m²', pics: ['lobby'], win: [318, 690, 170, 64] } ] },
  'Al Mouj': { note: 'Muscat, the marina and the sea', map: [8.6, -4], phone: [4.5, -4.8], places: [
    { kind: 'apartment', name: 'Marina view apartment', beds: 2, furn: true, rent: 'OMR 680', size: '126 m²', pics: ['balcony', 'living', 'bedroom', 'pool'], p: [-2, 0.4] },
    { kind: 'villa', name: 'Garden villa', beds: 3, furn: true, rent: 'OMR 1,250', size: '310 m²', pics: ['pool', 'living', 'dining', 'bedroom'], p: [0.2, 0.9] },
    { kind: 'shop', name: 'Marina office', rent: 'OMR 720', size: '58 m²', pics: ['lobby'], p: [2.1, 0.5] } ] },
  'Muscat Hills': { note: 'Muscat, green golf and open views', map: [12, 4], phone: [3.4, 11.4], places: [
    { kind: 'villa', name: 'Golf villa', beds: 5, furn: false, rent: 'OMR 1,400', size: '420 m²', pics: ['empty-living', 'empty-room', 'empty-kitchen'], p: [-1.9, 0.1] },
    { kind: 'apartment', name: 'Hill view apartment', beds: 2, furn: true, rent: 'OMR 560', size: '121 m²', pics: ['living3', 'kitchen', 'bedroom2', 'gym'], p: [0.3, -0.5] },
    { kind: 'villa', name: 'Corner villa', beds: 4, furn: true, rent: 'OMR 1,150', size: '340 m²', pics: ['dining', 'living3', 'bedroom', 'pool'], p: [2, 0.8] } ] },
};
const HOMES = Object.entries(AREAS).flatMap(([area, a]) => a.places.map((p, i) => Object.assign(p, { area, id: area + '-' + i })));
// The ready WhatsApp message to the sales team. SALES is the Liaqat Residences WhatsApp number; nothing is sent until the visitor presses Send in WhatsApp.
const SALES = '96893912277';
const askText = (h, when) => `Hi, I just checked out your website and saw ${h.no ? 'Apartment ' + h.no : '"' + h.name + '"'} in ${h.area}${h.win ? ', Liaqat Airport Residence' : ''} (${h.beds ? h.beds + (h.beds > 1 ? ' bedrooms, ' : ' bedroom, ') + (h.furn ? 'furnished, ' : 'unfurnished, ') : ''}${h.price || h.rent} a month). I would like to have a viewing${when ? ' on ' + when : ''}, please.`;
const askLink = (h, when) => `https://wa.me/${SALES}?text=${encodeURIComponent(askText(h, when))}`;
