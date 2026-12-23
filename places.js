// Sample data for the demo. Prices (per person) and hours are ROUGH ESTIMATES: check them before real use.
const p = (name, area, price, when, tags, note) => ({ name, area, price, when: when.split(' '), tags: tags.split(' '), note })

export const AREAS = { kota: 'Kota Jogja', utara: 'Sleman (Merapi & Prambanan)', selatan: 'Bantul', timur: 'Gunungkidul' }

export const PLACES = [
  p('Keraton Yogyakarta', 'kota', 20000, 'pagi', 'culture history', "The Sultan's palace, come early."),
  p('Taman Sari', 'kota', 15000, 'pagi siang', 'culture history', 'Former royal bathing garden.'),
  p('Museum Benteng Vredeburg', 'kota', 15000, 'pagi siang', 'history family', 'Museum of the independence struggle.'),
  p('Malioboro', 'kota', 0, 'sore', 'shopping culture', 'Stroll and shop for souvenirs.'),
  p('Alun-Alun Kidul', 'kota', 0, 'sore', 'family culture', 'Evening vibe and the twin banyan trees.'),
  p('Candi Prambanan', 'utara', 50000, 'pagi siang', 'history culture', 'Hindu temple complex.'),
  p('Lava Tour Merapi', 'utara', 125000, 'pagi', 'nature adventure', 'Jeep ride on Merapi slopes (shared).'),
  p('Museum Ullen Sentalu', 'utara', 50000, 'siang', 'culture history', 'Javanese culture museum in Kaliurang.'),
  p('Tebing Breksi', 'utara', 20000, 'siang sore', 'nature family', 'Carved cliffs with a view.'),
  p('Candi Ratu Boko', 'utara', 50000, 'sore', 'history nature', 'Great at sunset.'),
  p('Hutan Pinus Mangunan', 'selatan', 10000, 'pagi siang', 'nature family', 'Cool pine forest.'),
  p('Kebun Buah Mangunan', 'selatan', 10000, 'pagi', 'nature', 'Morning mist views.'),
  p('Desa Wisata Kasongan', 'selatan', 0, 'siang', 'culture shopping', 'Pottery village.'),
  p('Pantai Parangtritis', 'selatan', 15000, 'sore', 'beach nature', 'Sunset on the south coast.'),
  p('Gumuk Pasir Parangkusumo', 'selatan', 20000, 'siang sore', 'nature adventure beach', 'Sand dunes.'),
  p('Goa Pindul', 'timur', 50000, 'pagi', 'nature adventure', 'Cave tubing.'),
  p('Gunung Api Purba Nglanggeran', 'timur', 25000, 'pagi sore', 'nature adventure', 'Easy hike.'),
  p('Pantai Timang', 'timur', 150000, 'siang', 'beach adventure', 'Wooden gondola over the sea.'),
  p('Pantai Indrayanti', 'timur', 15000, 'siang sore', 'beach family', 'White sand.'),
  p('HeHa Sky View', 'timur', 25000, 'sore', 'family', 'City view from a hill.'),
]

export const FOODS = [
  p('Gudeg Yu Djum', 'kota', 35000, 'siang', 'food', 'Jogja jackfruit stew (gudeg).'),
  p('Bakmi Jawa Mbah Gito', 'kota', 35000, 'malam', 'food', 'Noodles cooked over charcoal.'),
  p('Kopi Klotok', 'utara', 30000, 'siang', 'food', 'Home cooking beside rice fields.'),
  p('Jejamuran', 'utara', 45000, 'malam', 'food', 'Mushroom dishes.'),
  p('Sate Klathak Pak Pong', 'selatan', 40000, 'siang', 'food', 'Goat satay on iron skewers.'),
  p('Mangut Lele Mbah Marto', 'selatan', 30000, 'malam', 'food', 'Smoked catfish in spicy broth.'),
  p('Ayam Goreng Mbah Cemplung', 'timur', 40000, 'siang', 'food', 'Fried free-range chicken.'),
  p('Bukit Bintang', 'timur', 35000, 'malam', 'food', 'Dinner above the city lights.'),
]
