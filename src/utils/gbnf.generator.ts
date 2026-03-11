export function generateGbnf(menuData: any): string {
  // Inicializamos las reglas raíz
  let gbnf = 'root ::= ws command ws\n';
  gbnf += 'command ::= (quantity ws)? product (ws modify)* (ws "y" ws command)*\n\n';

  // Reglas de utilidades básicas
  gbnf += 'ws ::= [ \\t\\n]*\n';
  gbnf += 'quantity ::= "un" | "una" | "dos" | "tres" | "cuatro" | "cinco"\n\n';

  const productNames: string[] = [];
  const toppingNames: string[] = [];

  // Extraemos los productos y toppings
  let categoriesToScan = [];
  
  if (menuData.categories && Array.isArray(menuData.categories)) {
    categoriesToScan = menuData.categories;
  } else if (menuData.menu && menuData.menu.categories && Array.isArray(menuData.menu.categories)) {
    categoriesToScan = menuData.menu.categories;
  } else if (Array.isArray(menuData)) {
    categoriesToScan = menuData;
  } else if (menuData.menu && Array.isArray(menuData.menu)) {
    categoriesToScan = menuData.menu;
  }
  
  if (categoriesToScan && Array.isArray(categoriesToScan)) {
    categoriesToScan.forEach((cat: any) => {
      if (cat.products && Array.isArray(cat.products)) {
        cat.products.forEach((prod: any) => {
          if (prod.name) {
            const cleanName = prod.name.trim().replace(/['"]/g, '').toLowerCase();
            productNames.push(`"${cleanName}"`);
          }
          if (prod.toppings && Array.isArray(prod.toppings)) {
            prod.toppings.forEach((top: any) => {
              const subItems = top.subToppings || top.subtoppings || top.options || [];
              if (Array.isArray(subItems) && subItems.length > 0) {
                subItems.forEach((sub: any) => {
                  if (sub.name) {
                    const cleanSub = sub.name.trim().replace(/['"]/g, '').toLowerCase();
                    toppingNames.push(`"${cleanSub}"`);
                  }
                });
              } else if (top.name) {
                const cleanTop = top.name.trim().replace(/['"]/g, '').toLowerCase();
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
