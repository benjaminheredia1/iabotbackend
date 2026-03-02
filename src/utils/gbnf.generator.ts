export function generateGbnf(menuData: any): string {
  // Inicializamos las reglas raíz
  let gbnf = 'root ::= ws command ws\n';
  gbnf += 'command ::= (quantity ws)? product (ws modify)* (ws "y" ws command)*\n\n';

  // Reglas de utilidades básicas
  gbnf += 'ws ::= [ \\t\\n]*\n';
  gbnf += 'quantity ::= "un" | "una" | "dos" | "tres" | "cuatro" | "cinco"\n\n';

  const productNames: string[] = [];
  const toppingNames: string[] = [];

  // Extraemos los productos y toppings (suponiendo que mandan un array de categorías o productos en el payload)
  // Como no conocemos la estructura exacta del payload de 'totem_login', adaptaremos la búsqueda libremente.
  
  // Buscar de forma recursiva todo objeto que tenga "name", y determinar si es producto o subtopping.
  // Según la data real, el arreglo viene en: payload.menu -> products -> toppings -> options (o subtoppings)
  const categoriesToScan = menuData.menu || menuData.categories;
  
  if (categoriesToScan && Array.isArray(categoriesToScan)) {
    categoriesToScan.forEach((cat: any) => {
      if (cat.products && Array.isArray(cat.products)) {
        cat.products.forEach((prod: any) => {
          if (prod.name) {
            // Reemplazamos espacios múltiples o caracteres raros para evitar fallos en GBNF
            const cleanName = prod.name.toLowerCase().trim().replace(/['"]/g, '');
            productNames.push(`"${cleanName}"`);
          }
          if (prod.toppings && Array.isArray(prod.toppings)) {
            prod.toppings.forEach((top: any) => {
              // Si el topping tiene subtoppings (u options)
              // Aquí arreglamos el typo de "subtoppings" a "subToppings"
              const subItems = top.subToppings || top.subtoppings || top.options || [];
              
              if (Array.isArray(subItems) && subItems.length > 0) {
                subItems.forEach((sub: any) => {
                  if (sub.name) {
                    const cleanSub = sub.name.toLowerCase().trim().replace(/['"]/g, '');
                    toppingNames.push(`"${cleanSub}"`);
                  }
                });
              } else if (top.name) { // O si el topping en sí es el modificador y no tiene hijos
                const cleanTop = top.name.toLowerCase().trim().replace(/['"]/g, '');
                // Filtramos palabras genéricas de grupo como "Extra" o "Elije tu salsa"
                if (cleanTop !== "extra" && cleanTop !== "opciones" && cleanTop !== "elige") {
                  toppingNames.push(`"${cleanTop}"`);
                }
              }
            });
          }
        });
      }
    });
  }

  // Filtrar duplicados y limpiar comillas vacías
  const uniqueProducts = [...new Set(productNames)].filter(Boolean);
  const uniqueToppings = [...new Set(toppingNames)].filter(Boolean);

  // Generar la regla 'product'
  if (uniqueProducts.length > 0) {
    gbnf += 'product ::= ' + uniqueProducts.join(' | ') + '\n';
  } else {
    // Fallback si el payload no venía ordenado así
    gbnf += 'product ::= "hamburguesa" | "papas" | "refresco"\n';
  }

  // Generar la regla 'modify' (toppings)
  if (uniqueToppings.length > 0) {
    gbnf += 'modify ::= ("con" | "sin" | "extra") ws (' + uniqueToppings.join(' | ') + ')\n';
  } else {
    gbnf += 'modify ::= ("con" | "sin" | "extra") ws ("queso" | "bacon" | "ketchup")\n';
  }

  return gbnf;
}
