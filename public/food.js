// Restaurants rarely have a photo of their own, so an example dish is shown, and named so nobody takes it for the restaurant.
// The dish is guessed from the restaurant's name, otherwise it is a typical one of the country.
const BY_NAME = [
  [/pizz/i, 'Pizza'], [/sushi/i, 'Sushi'], [/ramen/i, 'Ramen'], [/\bwok\b|chin(a|ese)/i, 'Dim sum'], [/thai/i, 'Pad thai'],
  [/india|curry|tandoor/i, 'Curry'], [/kebab|d[öo]ner/i, 'Doner kebab'], [/burger/i, 'Hamburger'], [/pasta|trattoria|osteria|ristorante/i, 'Pasta'],
  [/parrilla|asador|grill|bbq|barbecue|steak/i, 'Barbecue'], [/seafood|fish|marisc/i, 'Seafood'], [/bakery|boulang|patisserie|pasteler/i, 'Pastry'],
  [/caf[eé]|coffee/i, 'Coffee'], [/seoul|korea/i, 'Bibimbap'], [/vegan|vegetar|salad/i, 'Salad'],
]

const BY_COUNTRY = {
  China: ['Dim sum', 'Peking duck'], 'Hong Kong': ['Dim sum', 'Wonton noodles'], Japan: ['Sushi', 'Ramen', 'Tempura'], Thailand: ['Pad thai', 'Tom yum'],
  Macau: ['Dim sum', 'Egg tart'], 'Saudi Arabia': ['Kabsa', 'Hummus'], Malaysia: ['Nasi lemak', 'Laksa'], 'United Arab Emirates': ['Shawarma', 'Hummus'],
  Vietnam: ['Pho', 'Bánh mì'], 'South Korea': ['Bibimbap', 'Kimchi'], Indonesia: ['Nasi goreng', 'Satay', 'Gado-gado'],
  France: ['Croissant', 'Ratatouille', 'Crêpe'], Spain: ['Paella', 'Tapas'], Turkey: ['Doner kebab', 'Meze'], Italy: ['Pasta', 'Pizza', 'Risotto'],
  'United Kingdom': ['Fish and chips', 'Full breakfast'], Greece: ['Moussaka', 'Souvlaki'], Germany: ['Bratwurst', 'Schnitzel'], Austria: ['Wiener schnitzel', 'Sachertorte'],
  Portugal: ['Pastel de nata', 'Bacalhau'], Netherlands: ['Stroopwafel', 'Bitterballen'],
  'United States': ['Hamburger', 'Barbecue'], Mexico: ['Taco', 'Guacamole'], Canada: ['Poutine', 'Pancake'], Brazil: ['Feijoada', 'Pão de queijo'],
  Argentina: ['Asado', 'Empanada', 'Milanesa'], Chile: ['Empanada', 'Cazuela'], Peru: ['Ceviche', 'Lomo saltado'], Colombia: ['Arepa', 'Bandeja paisa'],
  Morocco: ['Couscous', 'Tagine'], Egypt: ['Kushari', 'Falafel'], Tunisia: ['Couscous', 'Brik'], 'South Africa': ['Bobotie', 'Braai'],
  Australia: ['Meat pie', 'Seafood'], 'New Zealand': ['Meat pie', 'Seafood'],
}

// The same restaurant always gets the same dish.
export function dishFor(name, country) {
  const named = BY_NAME.find(([pattern]) => pattern.test(name))
  if (named) return named[1]
  const list = BY_COUNTRY[country] ?? ['Salad', 'Seafood', 'Pasta']
  return list[[...name].reduce((sum, c) => sum + c.charCodeAt(0), 0) % list.length]
}
