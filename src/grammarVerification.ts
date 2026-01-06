// gramarVerification.ts
import { ProductResult } from './interfaces.js';

export class GramarVerification {
  private secondaryNames: Map<string, Set<string>> = new Map()
  private productVariations: Map<string, Set<string>> = new Map()
  private originalText: string = ''

  constructor(secondaryNames: Map<string, Set<string>>, productVariations: Map<string, Set<string>>, originalText: string) {
    this.secondaryNames = secondaryNames
    this.productVariations = productVariations
    this.originalText = originalText.toLowerCase().trim()
  }

/**
 * Concatena productos que están exactamente al lado (posición adyacente)
 * @param products - Array de productos detectados
 * @returns Array de productos con concatenaciones procesadas
 */
products(products: ProductResult[]): ProductResult[] {
  if (products.length === 0) return products

  // Filtrar solo los productos (type === 'product' o sin type)
  const actualProducts = products
    .filter(p => !p.type || p.type === 'product')
    .sort((a, b) => a.position - b.position)
  const otherItems = products.filter(p => p.type && p.type !== 'product')

  if (actualProducts.length < 2) {
    // Si hay menos de 2 productos, no hay nada que concatenar
    return products
  }

  const processedProducts: ProductResult[] = []
  const usedIndices = new Set<number>()
  let i = 0

  while (i < actualProducts.length) {
    if (usedIndices.has(i)) {
      i++
      continue
    }

    let currentProduct = actualProducts[i]
    usedIndices.add(i)
    let currentEndPosition = currentProduct.position
    let hasChanged = true

    // Seguir concatenando mientras haya productos adyacentes
    while (hasChanged) {
      hasChanged = false
      
      // Buscar el siguiente producto disponible
      for (let j = i + 1; j < actualProducts.length; j++) {
        if (usedIndices.has(j)) continue
        
        const nextProduct = actualProducts[j]
        
        // Verificar si es adyacente al endPosition actual
        if (nextProduct.position === currentEndPosition + 1) {
          // ✅ NO concatenar si son el mismo producto (mismo foundAs)
          if (currentProduct.foundAs === nextProduct.foundAs) {
            console.log(`⚠️ GramarVerification: Skipping concatenation of duplicate "${currentProduct.foundAs}" at positions ${currentProduct.position} and ${nextProduct.position}`)
            usedIndices.add(j) // Marcar como usado para no procesarlo después
            continue
          }
          
          // ✅ NUEVO: Verificar si la concatenación ya existe como producto
          const wouldConcatenate = `${currentProduct.foundAs} ${nextProduct.foundAs}`
          const concatenationExists = this.checkIfProductExists(wouldConcatenate)
          
          if (concatenationExists) {
            console.log(`⚠️ GramarVerification: Product "${wouldConcatenate}" already exists in original text or menu - skipping concatenation`)
            // No concatenar, dejar el producto actual como está y continuar
            break
          }
          
          // Concatenar
          const concatenatedProduct: ProductResult = {
            productName: `${currentProduct.foundAs} ${nextProduct.foundAs}`,
            foundAs: `${currentProduct.foundAs} ${nextProduct.foundAs}`,
            position: currentProduct.position,
            count: 1,
            type: 'product'
          }
          
          currentEndPosition = nextProduct.position
          ;(concatenatedProduct as any).endPosition = currentEndPosition
          
          console.log(`🔗 GramarVerification: Concatenated "${currentProduct.foundAs}" + "${nextProduct.foundAs}" → "${concatenatedProduct.foundAs}"`)
          
          currentProduct = concatenatedProduct
          usedIndices.add(j)
          hasChanged = true
          break // Salir del for para volver a buscar desde el inicio
        }
      }
    }

    processedProducts.push(currentProduct)
    i++
  }

  // Combinar productos procesados con los demás items y ordenar por posición
  const finalResult = [...processedProducts, ...otherItems].sort((a, b) => a.position - b.position)
  
  console.log(`✅ GramarVerification: Processed ${actualProducts.length} products → ${processedProducts.length} products`)
  
  return finalResult
}

  /**
   * Verifica si un producto existe en el texto original o en las variaciones del menú
   * @param productName - Nombre del producto a verificar
   * @returns true si el producto existe
   */
  private checkIfProductExists(productName: string): boolean {
    const lowerProductName = productName.toLowerCase().trim()
    
    // ✅ PASO 1: Verificar PRIMERO si existe en el texto original del usuario
    console.log(`   🔍 Checking if "${lowerProductName}" exists in original text: "${this.originalText}"`)
    
    if (this.originalText.includes(lowerProductName)) {
      console.log(`   ✅ Found "${lowerProductName}" in original text!`)
      return true
    }
    
    // ✅ PASO 2: Si NO está en el texto original, verificar en las variaciones del menú
    console.log(`   🔍 Not found in original text, checking menu variations...`)
    
    // Verificar en cada producto del menú
    for (const [mainKey, variations] of this.productVariations) {
      // Verificar si el nombre del producto principal coincide
      if (mainKey.toLowerCase() === lowerProductName) {
        console.log(`   ✅ Found "${lowerProductName}" as main key in menu: "${mainKey}"`)
        return true
      }
      
      // Verificar si alguna variación coincide
      for (const variation of variations) {
        if (variation.toLowerCase() === lowerProductName) {
          console.log(`   ✅ Found "${lowerProductName}" as variation in menu: "${variation}" (main key: "${mainKey}")`)
          return true
        }
      }
    }
    
    console.log(`   ❌ "${lowerProductName}" not found in original text or menu`)
    return false
  }

  /**
   * Concatena toppings con secondaryNames cuando están adyacentes
   * @param items - Array de todos los items detectados
   * @returns Array con toppings concatenados procesados
   */
  toppings(items: ProductResult[]): ProductResult[] {
    if (items.length === 0) return items

    // Filtrar toppings y secondaryNames
    const actualToppings = items.filter(p => p.type === 'topping')
    const otherItems = items.filter(p => p.type !== 'topping')

    if (actualToppings.length === 0) {
      return items
    }

    const processedToppings: ProductResult[] = []
    const usedPositions = new Set<number>()

    for (const topping of actualToppings) {
      if (usedPositions.has(topping.position)) continue

      // Buscar si hay un secondaryName exactamente en la posición siguiente
      const nextItem = items.find(item => item.position === topping.position + 1)
      
      if (nextItem && this.isSecondaryName(nextItem.foundAs.toLowerCase())) {
        // Concatenar topping con secondaryName
        const concatenatedTopping: ProductResult = {
          productName: `${topping.foundAs} ${nextItem.foundAs}`,
          foundAs: `${topping.foundAs} ${nextItem.foundAs}`,
          position: topping.position,
          count: 1,
          type: 'topping'
        }
        
        console.log(`🔗 GramarVerification.toppings: Concatenated "${topping.foundAs}" + "${nextItem.foundAs}" → "${concatenatedTopping.foundAs}"`)
        
        processedToppings.push(concatenatedTopping)
        usedPositions.add(topping.position)
        usedPositions.add(nextItem.position)
      } else {
        // No hay secondaryName adyacente, agregar el topping tal cual
        processedToppings.push(topping)
        usedPositions.add(topping.position)
      }
    }

    // Filtrar otherItems para excluir los secondaryNames que ya se usaron
    const finalOtherItems = otherItems.filter(item => !usedPositions.has(item.position))

    // Combinar toppings procesados con los demás items y ordenar por posición
    const finalResult = [...processedToppings, ...finalOtherItems].sort((a, b) => a.position - b.position)
    
    console.log(`✅ GramarVerification.toppings: Processed ${actualToppings.length} toppings`)
    
    return finalResult
  }
/**
 * Concatena enums con people words cuando están adyacentes
 * Patrón: Enum + People → "8 personas" o People + Enum → "personas 8"
 * @param items - Array de todos los items detectados
 * @returns Array con enums y people concatenados procesados
 */
enumPeople(items: ProductResult[]): ProductResult[] {
  if (items.length === 0) return items;

  // Filtrar enums y people
  const enums = items.filter(p => p.type === 'enum').sort((a, b) => a.position - b.position);
  const people = items.filter(p => p.type === 'people').sort((a, b) => a.position - b.position);
  const otherItems = items.filter(p => p.type !== 'enum' && p.type !== 'people');

  if (enums.length === 0 || people.length === 0) {
    return items;
  }

  const processedItems: ProductResult[] = [];
  const usedPositions = new Set<number>();

  // Procesar enums buscando people adyacentes
  for (const enumItem of enums) {
    if (usedPositions.has(enumItem.position)) continue;

    // Buscar people exactamente en la posición siguiente (enum + people)
    const nextPeople = people.find(p => p.position === enumItem.position + 1 && !usedPositions.has(p.position));
    
    if (nextPeople) {
      // Concatenar: enum + people → "8 personas"
      const concatenatedItem: ProductResult = {
        productName: `${enumItem.foundAs} ${nextPeople.foundAs}`,
        foundAs: `${enumItem.foundAs} ${nextPeople.foundAs}`,
        position: enumItem.position,
        count: 1,
        type: 'topping' // Marcarlo como topping para que se detecte después
      };
      
      console.log(`🔗 GramarVerification.enumPeople: Concatenated "${enumItem.foundAs}" + "${nextPeople.foundAs}" → "${concatenatedItem.foundAs}"`);
      
      processedItems.push(concatenatedItem);
      usedPositions.add(enumItem.position);
      usedPositions.add(nextPeople.position);
      continue;
    }

    // Buscar people exactamente en la posición anterior (people + enum)
    const prevPeople = people.find(p => p.position === enumItem.position - 1 && !usedPositions.has(p.position));
    
    if (prevPeople) {
      // Concatenar: people + enum → "personas 8"
      const concatenatedItem: ProductResult = {
        productName: `${prevPeople.foundAs} ${enumItem.foundAs}`,
        foundAs: `${prevPeople.foundAs} ${enumItem.foundAs}`,
        position: prevPeople.position,
        count: 1,
        type: 'topping' // Marcarlo como topping para que se detecte después
      };
      
      console.log(`🔗 GramarVerification.enumPeople: Concatenated "${prevPeople.foundAs}" + "${enumItem.foundAs}" → "${concatenatedItem.foundAs}"`);
      
      processedItems.push(concatenatedItem);
      usedPositions.add(enumItem.position);
      usedPositions.add(prevPeople.position);
      continue;
    }

    // No hay people adyacente, agregar el enum tal cual
    processedItems.push(enumItem);
    usedPositions.add(enumItem.position);
  }

  // Agregar people que no se usaron
  const unusedPeople = people.filter(p => !usedPositions.has(p.position));
  processedItems.push(...unusedPeople);

  // Combinar items procesados con los demás items y ordenar por posición
  const finalResult = [...processedItems, ...otherItems].sort((a, b) => a.position - b.position);
  
  console.log(`✅ GramarVerification.enumPeople: Processed ${enums.length} enums + ${people.length} people → ${processedItems.length} items`);
  
  return finalResult;
}
  /**
   * Verifica si una palabra es un secondaryName
   * @param word - Palabra a verificar
   * @returns true si la palabra existe en secondaryNames
   */
  private isSecondaryName(word: string): boolean {
    for (const [key, variations] of this.secondaryNames) {
      for (const variation of variations) {
        if (variation.toLowerCase() === word.toLowerCase()) {
          return true
        }
      }
    }
    return false
  }
  /**
 * Concatena productos cuando están conectados por connection words
 * Patrón: Producto + Connection + Producto → "Producto connection Producto"
 * @param items - Array de todos los items detectados
 * @returns Array con productos concatenados procesados
 */
connections(items: ProductResult[]): ProductResult[] {
  if (items.length === 0) return items

  // Filtrar productos y connections
  const products = items.filter(p => p.type === 'product').sort((a, b) => a.position - b.position)
  const connections = items.filter(p => p.type === 'connection')
  const otherItems = items.filter(p => p.type !== 'product' && p.type !== 'connection')

  if (products.length < 2 || connections.length === 0) {
    return items
  }

  const processedProducts: ProductResult[] = []
  const usedPositions = new Set<number>()

  for (let i = 0; i < products.length; i++) {
    const currentProduct = products[i]
    
    if (usedPositions.has(currentProduct.position)) continue

    // Buscar si hay un connection exactamente en la posición siguiente
    const connection = connections.find(c => c.position === currentProduct.position + 1)
    
    if (connection) {
      // Buscar si hay otro producto después del connection
      const nextProduct = products.find(p => p.position === connection.position + 1)
      
      if (nextProduct) {
        // Concatenar: producto + connection + producto
        const concatenatedProduct: ProductResult = {
          productName: `${currentProduct.foundAs} ${connection.foundAs} ${nextProduct.foundAs}`,
          foundAs: `${currentProduct.foundAs} ${connection.foundAs} ${nextProduct.foundAs}`,
          position: currentProduct.position,
          count: 1,
          type: 'product'
        }
        
        console.log(`🔗 GramarVerification.connections: Concatenated "${currentProduct.foundAs}" + "${connection.foundAs}" + "${nextProduct.foundAs}" → "${concatenatedProduct.foundAs}"`)
        
        processedProducts.push(concatenatedProduct)
        usedPositions.add(currentProduct.position)
        usedPositions.add(connection.position)
        usedPositions.add(nextProduct.position)
        continue
      }
    }
    
    // No hay connection o producto siguiente, agregar el producto tal cual
    processedProducts.push(currentProduct)
    usedPositions.add(currentProduct.position)
  }

  // Filtrar connections que ya se usaron
  const finalConnections = connections.filter(c => !usedPositions.has(c.position))

  // Combinar productos procesados con los demás items y ordenar por posición
  const finalResult = [...processedProducts, ...finalConnections, ...otherItems].sort((a, b) => a.position - b.position)
  
  console.log(`✅ GramarVerification.connections: Processed ${products.length} products → ${processedProducts.length} products`)
  
  return finalResult
}
}