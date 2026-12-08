import type { CategoryId } from '../data/types';

/** Quita tildes, mayúsculas y espacios de más: "  Plátanos " → "platanos". */
export function normalizeName(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/** Palabras clave (ya normalizadas, en singular o raíz) → categoría. Solo la primera vez: luego manda lo recordado. */
const KEYWORDS: [CategoryId, string[]][] = [
  ['fruta', ['manzana', 'platano', 'naranja', 'pera', 'fresa', 'uva', 'limon', 'melon', 'sandia', 'kiwi', 'aguacate', 'tomate', 'lechuga', 'cebolla', 'ajo', 'patata', 'zanahoria', 'pimiento', 'calabac', 'pepino', 'brocoli', 'espinaca', 'champinon', 'fruta', 'verdura', 'ensalada', 'mandarina', 'pina', 'mango']],
  ['carne', ['pollo', 'ternera', 'cerdo', 'carne', 'pavo', 'jamon', 'chorizo', 'salchicha', 'hamburguesa', 'lomo', 'pescado', 'salmon', 'merluza', 'atun fresco', 'gamba', 'langostino', 'bacalao', 'sepia', 'calamar', 'fiambre', 'embutido']],
  ['lacteos', ['leche', 'yogur', 'queso', 'mantequilla', 'nata', 'huevo', 'kefir', 'cuajada', 'natillas']],
  ['pan', ['pan', 'baguette', 'barra', 'croissant', 'bolleria', 'magdalena', 'tostada', 'bollo']],
  ['despensa', ['arroz', 'pasta', 'macarron', 'espagueti', 'lenteja', 'garbanzo', 'alubia', 'aceite', 'vinagre', 'sal', 'azucar', 'harina', 'cafe', 'te', 'cacao', 'galleta', 'cereal', 'atun', 'tomate frito', 'conserva', 'especia', 'chocolate', 'mermelada', 'miel', 'salsa', 'mayonesa', 'ketchup', 'legumbre', 'avena']],
  ['congelados', ['congelad', 'helado', 'pizza', 'guisante', 'croqueta', 'hielo']],
  ['bebidas', ['agua', 'cerveza', 'vino', 'refresco', 'cola', 'zumo', 'bebida', 'gaseosa', 'tonica']],
  ['limpieza', ['detergente', 'suavizante', 'lejia', 'friegasuelos', 'lavavajillas', 'bayeta', 'estropajo', 'fregona', 'bolsa de basura', 'basura', 'papel de cocina', 'limpiador', 'lavadora', 'quitagrasa', 'ambientador']],
  ['higiene', ['champu', 'gel', 'jabon', 'pasta de dientes', 'dentifrico', 'cepillo', 'desodorante', 'papel higienico', 'compresa', 'tampon', 'colonia', 'crema', 'cuchilla', 'maquinilla', 'algodon', 'toallita', 'panal']],
];

/** Categoría probable por palabras clave del nombre. Las frases largas ganan a las cortas. */
export function guessByKeywords(name: string): CategoryId {
  const n = ` ${normalizeName(name)} `;
  let best: { cat: CategoryId; len: number } | null = null;
  for (const [cat, words] of KEYWORDS) {
    for (const w of words) {
      if (n.includes(` ${w}`) && (!best || w.length > best.len)) best = { cat, len: w.length };
    }
  }
  return best?.cat ?? 'otros';
}
