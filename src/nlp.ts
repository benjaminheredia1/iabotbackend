// /src/nlp.ts
import { ProductResult } from './interfaces.js'
import { GramarVerification } from './gramarVerification.js'
import Trusthub from 'twilio/lib/rest/Trusthub.js'
export class NLP {
  private productVariations: Map<string, Set<string>> = new Map()
  private secondaryNames: Map<string, Set<string>> = new Map()
  private conjunctionWords: Map<string, Set<string>> = new Map()
  private toppingsVariations: Map<string, Set<string>> = new Map()
  private existingWords: Map<string, Set<string>> = new Map()
  private specificationsVariations: Map<string, Set<string>> = new Map()
  private enumWords: Map<string, Set<string>> = new Map()
  private showWords: Map<string, Set<string>> = new Map()
  private cartWords: Map<string, Set<string>> = new Map()
  private menuWords: Map<string, Set<string>> = new Map()
  private jsonContextFunction: (phone: string, mode: number) => boolean
  private wipeWords: Map<string, Set<string>> = new Map()
  private connectionWords: Map<string, Set<string>> = new Map()
  private affirmativeWords: Map<string, Set<string>> = new Map()
  private negativeWords: Map<string, Set<string>> = new Map()
  private wantedWords: Map<string, Set<string>> = new Map()
  private sendOrderWords: Map<string, Set<string>> = new Map()
  private cancelOrderWords: Map<string, Set<string>> = new Map()
  private merchantWords: Map<string, Set<string>> = new Map()
  private categoryWords: Map<string, Set<string>> = new Map()
  private peopleWords: Map<string, Set<string>> = new Map()
constructor(jsonContextFunction: (phone: string, mode: number) => boolean) {
  this.jsonContextFunction = jsonContextFunction
  this.initializeProductVariations()
  this.initializeConjunctionWords()
  this.initializePeopleWords()
  this.initializeToppingsVariations()
  this.initializeSpecificationsVariations()
  this.initializeEnumWords()
  this.initializeShowWords()    
  this.initializeCartWords()
  this.initializeWipeWords()
  this.initializeSecondaryNames() 
  this.initializeMenuWords()
  this.initializeExistingWords()
  this.initializeConnectionWords()
  this.initializeAffirmativeWords()
  this.initializeNegativeWords()
  this.initializeWantedWords()
  this.initializeSendOrderWords()
  this.initializeCancelOrderWords()
  this.initializeMerchantWords() 
  this.initializeCategoryWords() 
}

// nlp.ts - Método nuevo initializeCancelOrderWords
private initializeCategoryWords() {
  // Mapeo base de categorías con variaciones comunes
  this.categoryWords.set('desayunos', new Set(['desayuno', 'desayunos', 'breakfast']))
  this.categoryWords.set('almuerzos', new Set(['almuerzo', 'almuerzos', 'lunch', 'comida', 'comidas']))
  this.categoryWords.set('bebidas', new Set(['bebida', 'bebidas', 'tomar', 'drink', 'drinks', 'refresco', 'refrescos']))
  this.categoryWords.set('postres', new Set(['postre', 'postres', 'dulce', 'dulces', 'dessert', 'desserts']))
  this.categoryWords.set('entradas', new Set(['entrada', 'entradas', 'aperitivo', 'aperitivos']))
  this.categoryWords.set('platos fuertes', new Set(['plato fuerte', 'platos fuertes', 'plato principal', 'platos principales']))
  this.categoryWords.set('ensaladas', new Set(['ensalada', 'ensaladas', 'salad', 'salads']))
  this.categoryWords.set('sopas', new Set(['sopa', 'sopas', 'soup', 'soups']))
  this.categoryWords.set('hamburguesas', new Set(['hamburguesa', 'hamburguesas', 'burger', 'burgers']))
  this.categoryWords.set('pizzas', new Set(['pizza', 'pizzas']))
  this.categoryWords.set('sandwiches', new Set(['sandwich', 'sandwiches', 'sándwich', 'sándwiches']))
  this.categoryWords.set('pollos', new Set(['pollo', 'pollos', 'chicken']))
  this.categoryWords.set('pastas', new Set(['pasta', 'pastas']))
  this.categoryWords.set('carnes', new Set(['carne', 'carnes', 'meat']))
  this.categoryWords.set('pescados', new Set(['pescado', 'pescados', 'fish']))
  this.categoryWords.set('mariscos', new Set(['marisco', 'mariscos', 'seafood']))
  this.categoryWords.set('vegetarianos', new Set(['vegetariano', 'vegetarianos', 'vegetarian', 'veggie']))
  this.categoryWords.set('veganos', new Set(['vegano', 'veganos', 'vegan']))
  this.categoryWords.set('especiales', new Set(['especial', 'especiales', 'special', 'specials']))
  this.categoryWords.set('combos', new Set(['combo', 'combos', 'promocion', 'promociones', 'promo', 'promos']))
}
private initializeCancelOrderWords() {
  this.cancelOrderWords.set('cancelar', new Set(['cancelar', 'cancela', 'cancelame', 'kancelar', 'kancela', 'cancelalo', 'cancélalo', 'cancelala', 'cancélala', 'cancelamelo', 'kancelamelo']))
}

private initializeExistingWords() {
  this.existingWords.set('hay', new Set(['hay', 'haay', 'hya', 'hayy', 'hyaay', 'hyy', 'ha', 'haaay', 'haey', 'hxy', 'gsy', 'hax', 'hby', 'haj', 'hgy', 'hiy', 'hayu', 'hagy', 'haqy', 'hatz', 'hayt', 'hfy', 'hahy', 'havy', 'hayp', 'hajy', 'haky', 'hany', 'hbey', 'huw', 'hady', 'hahy', 'havy', 'hry', 'haby', 'hany', 'haey', 'haay', 'haky']))
  this.existingWords.set('tienen', new Set(['tienen', 'tienen', 'tieenen', 'tienen', 'tienenn', 'tienenn', 'tieen', 'tienenn', 'tienn', 'tienenn', 'tueben', 'tieden', 'tienwn', 'tienrn', 'tiemen', 'tiemwn', 'tifnen', 'tieenn', 'tineen', 'tienfn', 'tienwn', 'tiemen', 'tiehen', 'tienrn', 'tienrn', 'tiwnen', 'tiemdn', 'tienfn', 'tiemen', 'tiengn', 'tienzn', 'tiemen', 'tienbn', 'tiemen', 'tienwn', 'tienem', 'tienen']))
  this.existingWords.set('tienes', new Set(['tienes', 'tieenes', 'tieness', 'tienes', 'tieness', 'tienses', 'tienes', 'tienes', 'tienes', 'tineas', 'tienws', 'tiwnes', 'tiemes', 'tiejes', 'tienes', 'tienes', 'tienes', 'tiennes', 'tienes', 'tienfs', 'tienes', 'tiemes', 'tienes', 'tiemws', 'tienes', 'tienes', 'tienws', 'tienes', 'tienzs', 'tienbs', 'tienws', 'tiemes', 'tienes', 'tienws', 'tienms', 'tiemes', 'tienws', 'tienes', 'tiemes']))
  this.existingWords.set('tiene', new Set(['tiene', 'tieene', 'tienee', 'tiwnwn','tienee', 'tieene', 'tienee', 'tiwnte', 'tiene', 'tiemne', 'tiene', 'tiene', 'tiene', 'tiene', 'tiene', 'tiene', 'tiene', 'tiene', 'tiene', 'tiene', 'tiene', 'tiene', 'tiene', 'tiene', 'tiene', 'tiene', 'tiene', 'tiene', 'tiene', 'tiene', 'tiene', 'tiene', 'tiene', 'tiene', 'tiene', 'tiene', 'tiene', 'tiene', 'tiene', 'tiene']))
  this.existingWords.set('existe', new Set(['existe', 'exsiste', 'existe', 'exiiste', 'exieste', 'exiszte', 'existe', 'exuste', 'existe', 'existe', 'existe', 'existe', 'existe', 'existe', 'existe', 'existe', 'existe', 'existe', 'existe', 'existe', 'existe', 'existe', 'existe', 'existe', 'existe', 'existe', 'existe', 'existe', 'existe', 'existe', 'existe', 'existe', 'existe', 'existe', 'existe', 'existe', 'existe', 'existe']))
  this.existingWords.set('existen', new Set(['existen', 'exisstenn', 'existen', 'exiisten', 'existen', 'exissten', 'existen', 'existen', 'existen', 'existen', 'existen', 'existen', 'existen', 'existen', 'existen', 'existen', 'existen', 'existen', 'existen', 'existen', 'existen', 'existen', 'existen', 'existen', 'existen', 'existen', 'existen', 'existen', 'existen', 'existen', 'existen', 'existen', 'existen', 'existen', 'existen', 'existen', 'existen', 'existen']))
  this.existingWords.set('venden', new Set(['venden', 'vendenn', 'venden', 'vendenn', 'venden', 'venden', 'venden', 'venden', 'venden', 'venden', 'venden', 'venden', 'venden', 'venden', 'venden', 'venden', 'venden', 'venden', 'venden', 'venden', 'venden', 'venden', 'venden', 'venden', 'venden', 'venden', 'venden', 'venden', 'venden', 'venden', 'venden', 'venden', 'venden', 'venden', 'venden', 'venden', 'venden', 'venden']))
  this.existingWords.set('vende', new Set(['vende', 'vendee', 'vendee', 'vende', 'vende', 'vende', 'vende', 'vende', 'vende', 'vende', 'vende', 'vende', 'vende', 'vende', 'vende', 'vende', 'vende', 'vende', 'vende', 'vende', 'vende', 'vende', 'vende', 'vende', 'vende', 'vende', 'vende', 'vende', 'vende', 'vende', 'vende', 'vende', 'vende', 'vende', 'vende', 'vende', 'vende', 'vende']))
  this.existingWords.set('vendes', new Set(['vendes', 'vendess', 'vendes', 'vendess', 'vendes', 'vendes', 'vendes', 'vendes', 'vendes', 'vendes', 'vendes', 'vendes', 'vendes', 'vendes', 'vendes', 'vendes', 'vendes', 'vendes', 'vendes', 'vendes', 'vendes', 'vendes', 'vendes', 'vendes', 'vendes', 'vendes', 'vendes', 'vendes', 'vendes', 'vendes', 'vendes', 'vendes', 'vendes', 'vendes', 'vendes', 'vendes', 'vendes', 'vendes']))
  this.existingWords.set('hay disponible', new Set(['disponible', 'dispomnible', 'disponibke', 'dispoinible', 'disponibloe', 'disponiblw', 'dispobible', 'disponibld', 'disponibls', 'dispknible', 'disponible', 'disponibls', 'disponibpe', 'disponibke', 'disponible', 'disponibld', 'disponibld', 'disponible', 'disponible', 'disponibla', 'disponibld', 'disponibke', 'disponiboe', 'disponibls', 'disponible', 'disponible', 'disponible', 'disponible', 'disponibld', 'disponible', 'disponibke', 'disponibld', 'disponible', 'disponible', 'disponible', 'disponibls', 'disponible', 'disponible', 'disponible']))
  this.existingWords.set('manejan', new Set(['manejan', 'manejann', 'mannejan', 'manejan', 'manejan', 'manejann', 'manejan', 'manejan', 'manejan', 'manejan', 'manejan', 'manejan', 'manejan', 'manejan', 'manejan', 'manejan', 'manejan', 'manejan', 'manejan', 'manejan', 'manejan', 'manejan', 'manejan', 'manejan', 'manejan', 'manejan', 'manejan', 'manejan', 'manejan', 'manejan', 'manejan', 'manejan', 'manejan', 'manejan', 'manejan', 'manejan', 'manejan', 'manejan']))
  this.existingWords.set('maneja', new Set(['maneja', 'manejja', 'manneja', 'maneja', 'maneja', 'maneja', 'maneja', 'maneja', 'maneja', 'maneja', 'maneja', 'maneja', 'maneja', 'maneja', 'maneja', 'maneja', 'maneja', 'maneja', 'maneja', 'maneja', 'maneja', 'maneja', 'maneja', 'maneja', 'maneja', 'maneja', 'maneja', 'maneja', 'maneja', 'maneja', 'maneja', 'maneja', 'maneja', 'maneja', 'maneja', 'maneja', 'maneja', 'maneja']))
}
private initializeSendOrderWords() {
  this.sendOrderWords.set('confirmar', new Set(['confirmar', 'confirmame', 'confirma', 'konfirmar', 'comfirmar', 'confirmalo', 'konfirma', 'konfirmame', 'confirmamelo', 'comfirma', 'confimar', 'confrimar', 'konfirmalo']))
}
private initializeMerchantWords() {
this.merchantWords.set('sucursal', new Set(['sucursal', 'sucursales', 'tienda', 'tiendas', 'local', 'locales', 'establecimiento', 'establecimientos', 'sede', 'sedes', 'punto', 'puntos', 'ubicacion', 'ubicaciones', 'donde', 'donde estan', 'donde quedan']))
}
private initializeProductVariations() {
  this.productVariations.set('desayuno', new Set(['desayuno','desayunos']))
  this.productVariations.set('combo', new Set(['combo','combos']))
  this.productVariations.set('huevos', new Set(['huevos','huevo']))
  this.productVariations.set('pan', new Set(['pan','panes']))
  this.productVariations.set('pan sirio', new Set(['sirio','sirios','panes','panes']))
  this.productVariations.set('croque', new Set(['croque','croques']))
  this.productVariations.set('croissant', new Set(['croissant','croissants']))
  this.productVariations.set('quiche', new Set(['quiche','quiches']))
  this.productVariations.set('sonso', new Set(['sonso','sonsos']))
  this.productVariations.set('panqueques', new Set(['panqueques','panqueque']))
  this.productVariations.set('tostada', new Set(['tostada','tostadas']))
  this.productVariations.set('torre', new Set(['torre','tores']))
  this.productVariations.set('ensalada', new Set(['ensalada','ensaladas']))
  this.productVariations.set('trio', new Set(['trio','trios']))
  this.productVariations.set('tostada', new Set(['tostada','tostadas']))
  this.productVariations.set('cuscuz', new Set(['cuscuz','cuscus']))
  this.productVariations.set('escondidinho', new Set(['escondidinho','escondidino','escondinho','escondino']))
  this.productVariations.set('arroz internacional', new Set(['arroz','arros','internacional','internacional']))
  this.productVariations.set('tacos lupe', new Set(['tacos','taco','lupe','lupes']))
  this.productVariations.set('galinhada', new Set(['galinhada','galina','galinhas','galinas']))
  this.productVariations.set('torta', new Set(['torta','tortas']))
  this.productVariations.set('pastel', new Set(['pastel','pasteles','pastels']))
  this.productVariations.set('caipirinha', new Set(['caipirinha','caipirinhas']))
  this.productVariations.set('aperol', new Set(['aperol','aperoles','aprol','aperols']))
  this.productVariations.set('mojito', new Set(['mojito','mojitos']))
  this.productVariations.set('mimosa', new Set(['mimosa','mimosas']))
  this.productVariations.set('piña colada', new Set(['piña','piñas','colada','coladas','pina','pinas']))
  this.productVariations.set('falso', new Set(['falso','falsos']))
  this.productVariations.set('jugo', new Set(['suco','sucos','jugo','jugos']))
  this.productVariations.set('limonada', new Set(['limonada','limonadas']))
  this.productVariations.set('agua', new Set(['agua','aguas']))
  this.productVariations.set('fanta', new Set(['fanta','fantas']))
  this.productVariations.set('sprite', new Set(['sprite','sprites']))
  this.productVariations.set('coca cola', new Set(['coca','cocas','cola','colas','cocacola','cocacolas']))
}

  private initializeSecondaryNames() {
    this.secondaryNames.set('guarana', new Set(['guarana', 'guaranas']))
  }

  private initializeShowWords() {
  this.showWords.set('ver', new Set(['ver']))
  this.showWords.set('mostrar', new Set(['mostrar']))
  this.showWords.set('dame', new Set(['dame']))
  }

  private initializeConnectionWords() {
  this.connectionWords.set('con', new Set(['con', 'cons', 'konn', 'kon', 'conn']))
  this.connectionWords.set('mas', new Set(['mas', 'más', 'mass', 'maas']))
  this.connectionWords.set('+', new Set(['mas', 'más', 'mass', 'maas', '+']))
  this.connectionWords.set('de', new Set(['de']))
 }
  private initializeMenuWords() {
  this.menuWords.set('menu', new Set(['menu', 'menú','pedir', 'pedime', 'pedirme','pedido']))
  this.menuWords.set('carta', new Set(['carta']))
  }
private initializeAffirmativeWords() {
  this.affirmativeWords.set('ya', new Set(['ya', 'yaa', 'yha', 'ia']))
  this.affirmativeWords.set('si', new Set(['si', 'sí', 'sii', 'siii', 'sy', 'Sí.', 'siii', 'siy', 'sih', 'sii', 'siy', 'sii', 'sii', 'sii', 'sii', 'sii', 'sii', 'sii', 'sii', 'sii', 'sii', 'sii', 'sii', 'sii', 'sii', 'sii', 'sii', 'sii', 'sii', 'sii', 'sii', 'sii', 'sii', 'sii', 'sii']))
  this.affirmativeWords.set('ok', new Set(['ok', 'oka', 'okay', 'okei', 'okey']))
  this.affirmativeWords.set('bueno', new Set(['bueno', 'buenoo', 'bueno', 'bn']))
  this.affirmativeWords.set('dale', new Set(['dale', 'dalee', 'daleee']))
  this.affirmativeWords.set('claro', new Set(['claro', 'claaro', 'claaro']))
  this.affirmativeWords.set('correcto', new Set(['correcto', 'correctoo', 'correcto']))
  this.affirmativeWords.set('afirmativo', new Set(['afirmativo', 'afirmativoo', 'afirmativo']))
  this.affirmativeWords.set('por supuesto', new Set(['por supuesto', 'porsupuesto', 'porsupuesto', 'por supesto', 'porsupesto']))
  this.affirmativeWords.set('obvio', new Set(['obvio', 'obvioo', 'obvio']))
  this
}
private initializeNegativeWords() {
  this.negativeWords.set('no', new Set(['no', 'noo', 'nooo', 'nno']))
  this.negativeWords.set('nada', new Set(['nada', 'nadaa', 'nadita']))
  this.negativeWords.set('ninguno', new Set(['ninguno', 'ninguna', 'ningun']))
  this.negativeWords.set('tampoco', new Set(['tampoco', 'tanpoco']))
}
private initializeWantedWords() {
  this.wantedWords.set('quiero', new Set(['quiero', 'kiero', 'kero', 'quero']))
  this.wantedWords.set('quieres', new Set(['quieres', 'kieres', 'keres']))
  this.wantedWords.set('deseo', new Set(['deseo', 'deseoo']))
  this.wantedWords.set('quisiera', new Set(['quisiera', 'kisiera']))
  this.wantedWords.set('necesito', new Set(['necesito', 'nesesito', 'nececito']))
}
  private initializeCartWords() {
  this.cartWords.set('carrito', new Set(['carrito']))
  this.cartWords.set('pedido', new Set(['pedido']))
  this.cartWords.set('carro', new Set(['carro']))
  }
  private initializeToppingsVariations() {
    this.toppingsVariations.set('personas', new Set(['personas', 'persona']))
    this.toppingsVariations.set('si', new Set(['si']))
  }
  private initializePeopleWords() {
  this.peopleWords.set('personas', new Set(['personas', 'persona', 'pax']))
  this.peopleWords.set('comensales', new Set(['comensales', 'comensal']))
  this.peopleWords.set('gente', new Set(['gente', 'personas', 'invitados']))
  this.peopleWords.set('porciones', new Set(['porciones', 'porcion', 'raciones']))
  this.peopleWords.set('platos', new Set(['platos', 'plato']))
  this.peopleWords.set('raciones', new Set(['raciones', 'racion']))
  this.peopleWords.set('individuos', new Set(['individuos', 'individuo']))
  this.peopleWords.set('invitados', new Set(['invitados', 'invitado']))
  this.peopleWords.set('clientes', new Set(['clientes', 'cliente']))
  this.peopleWords.set('amigos', new Set(['amigos', 'amigo']))
  this.peopleWords.set('familiares', new Set(['familiares', 'familiar']))
  this.peopleWords.set('acompañantes', new Set(['acompañantes', 'acompañante']))
  this.peopleWords.set('asistentes', new Set(['asistentes', 'asistente']))
  this.peopleWords.set('participantes', new Set(['participantes', 'participante']))
  this.peopleWords.set('usuarios', new Set(['usuarios', 'usuario']))
  this.peopleWords.set('consumidores', new Set(['consumidores', 'consumidor']))
  this.peopleWords.set('compradores', new Set(['compradores', 'comprador']))
  this.peopleWords.set('visitantes', new Set(['visitantes', 'visitante']))
  this.peopleWords.set('huéspedes', new Set(['huéspedes', 'huésped', 'huespedes', 'huesped']))
  this.peopleWords.set('miembros', new Set(['miembros', 'miembro']))
}

  private initializeSpecificationsVariations() {
    this.specificationsVariations.set('crapesse', new Set(['Crapeci.','crapece','crapesse','crapesses','crapeci','crapecis','Crapecis.','Crapeces.']))
    this.specificationsVariations.set('jamon serrano', new Set(['jamon','serrano','jamones','serranos','jamon serrano','jamones serranos']))
    this.specificationsVariations.set('napolitana', new Set(['napolitana','napolitanas']))
    this.specificationsVariations.set('clasica', new Set(['clasica','clasicas']))
    this.specificationsVariations.set('300ml', new Set(['300', '300ml','trescientos','trescientas','tresientos','tresientas','pequeña','pequena','pequeño','pequeno']))
    this.specificationsVariations.set('600ml', new Set(['600', '600ml','seiscientos','seiscientas','seisientos','seisientas']))
    this.specificationsVariations.set('2lt', new Set(['2lt','litros','litro','2l']))
    this.specificationsVariations.set('pomelo', new Set(['pomelo','pomelos']))
    this.specificationsVariations.set('pera', new Set(['pera','peras']))
  }

  private initializeEnumWords() {
    this.enumWords.set('1', new Set(['1','uno']))
    this.enumWords.set('2', new Set(['2','dos','dos']))
    this.enumWords.set('3', new Set(['3','tres','trs']))
    this.enumWords.set('4', new Set(['4','cuatro']))
    this.enumWords.set('5', new Set(['cinco']))
    this.enumWords.set('6', new Set(['seis']))
  }

  private initializeConjunctionWords() {
    this.conjunctionWords.set('para', new Set(['para']))
    this.conjunctionWords.set('el', new Set(['el']))
    this.conjunctionWords.set('+', new Set(['+']))
    this.conjunctionWords.set('la', new Set(['la']))
    this.conjunctionWords.set('los', new Set(['los']))
    this.conjunctionWords.set('las', new Set(['las']))
    //this.conjunctionWords.set('con', new Set(['con']))
    this.conjunctionWords.set('de', new Set(['de']))
    //this.conjunctionWords.set('sin', new Set(['sin']))
    this.conjunctionWords.set('un', new Set(['un']))
    this.conjunctionWords.set('una', new Set(['una']))
    this.conjunctionWords.set('y', new Set(['y']))
    this.conjunctionWords.set('o', new Set(['o']))
  }

private initializeWipeWords() {
  this.wipeWords.set('quitar', new Set(['quitar', 'quita', 'qita', 'kitame', 'quitame']))
  this.wipeWords.set('saca', new Set(['saca', 'sacame', 'sakame', 'sacar']))
  this.wipeWords.set('elimina', new Set(['elimina', 'eliminame', 'eliminar']))
  this.wipeWords.set('borra', new Set(['borra', 'borrame', 'borrar']))
  this.wipeWords.set('remueve', new Set(['remueve', 'removeme', 'remover']))
  this.wipeWords.set('eliminar', new Set(['eliminar']))
  this.wipeWords.set('vaciar', new Set(['vaciar']))
  this.wipeWords.set('sacar', new Set(['sacar','saca', 'sacame', 'sakame', 'sacar','sacalo', 'sákalo','sacala', 'sákala','sacale', 'sakale']))
  this.wipeWords.set('limpiar', new Set(['limpiame','limpiar', 'limpiame', 'limpiate', 'limpiarlo']))
  this.wipeWords.set('borrar', new Set(['borrar', 'borra', 'borrame', 'borrarlo']))
  this.wipeWords.set('eliminar', new Set(['eliminar', 'eliminame', 'eliminarlo']))


}


private searchInVariations(text: string, variationsMap: Map<string, Set<string>>, type: string): ProductResult[] {
    const results: ProductResult[] = []
    const counts: Map<string, number> = new Map()
    
    const words = text.toLowerCase().split(/\s+/)

    // ✅ Primero detectar TODOS los posibles matches
    const allPossibleMatches: Array<{
      mainKey: string
      variation: string
      wordIndex: number
      wordCount: number
    }> = []

    for (const [mainKey, variations] of variationsMap) {
      for (const variation of variations) {
        // Buscar variaciones de 1 palabra
        words.forEach((word, wordIndex) => {
          const cleanWord = word.replace(/[¿?¡!,;:.\n\r\t]/g, '') // ← FIX APLICADO AQUÍ
          
          if (cleanWord === variation.toLowerCase()) {
            allPossibleMatches.push({
              mainKey: mainKey,
              variation: variation,
              wordIndex: wordIndex,
              wordCount: 1
            })
          }
        })
        
        // Buscar variaciones de 2 palabras
        for (let i = 0; i < words.length - 1; i++) {
          const twoWords = `${words[i]} ${words[i + 1]}`.replace(/[¿?¡!,;:.\n\r\t]/g, '') // ← FIX APLICADO AQUÍ
          if (twoWords === variation.toLowerCase()) {
            allPossibleMatches.push({
              mainKey: mainKey,
              variation: variation,
              wordIndex: i,
              wordCount: 2
            })
          }
        }
        
        // Buscar variaciones de 3 palabras
        for (let i = 0; i < words.length - 2; i++) {
          const threeWords = `${words[i]} ${words[i + 1]} ${words[i + 2]}`.replace(/[¿?¡!,;:.\n\r\t]/g, '') // ← FIX APLICADO AQUÍ
          if (threeWords === variation.toLowerCase()) {
            allPossibleMatches.push({
              mainKey: mainKey,
              variation: variation,
              wordIndex: i,
              wordCount: 3
            })
          }
        }
      }
    }

    //  Detectar y unir matches consecutivos del mismo producto
    const consolidatedMatches: typeof allPossibleMatches = []
    const processedIndices = new Set<number>()

    for (let i = 0; i < allPossibleMatches.length; i++) {
      if (processedIndices.has(i)) continue
      
      const currentMatch = allPossibleMatches[i]
      
      // Buscar si hay otro match del mismo producto en la posición siguiente
      const consecutiveMatches = [currentMatch]
      let nextPosition = currentMatch.wordIndex + currentMatch.wordCount
      
      for (let j = i + 1; j < allPossibleMatches.length; j++) {
        if (processedIndices.has(j)) continue
        
        const otherMatch = allPossibleMatches[j]
        
        // Si es el mismo producto y está en la posición consecutiva
        if (otherMatch.mainKey === currentMatch.mainKey && 
            otherMatch.wordIndex === nextPosition) {
          consecutiveMatches.push(otherMatch)
          processedIndices.add(j)
          nextPosition = otherMatch.wordIndex + otherMatch.wordCount
        }
      }
      
      processedIndices.add(i)
      
      // Si encontramos matches consecutivos, crear un match consolidado
      if (consecutiveMatches.length > 1) {
        const totalWordCount = consecutiveMatches.reduce((sum, m) => sum + m.wordCount, 0)
        const startIndex = consecutiveMatches[0].wordIndex
        const consolidatedWords = words.slice(startIndex, startIndex + totalWordCount).join(' ')
        
        console.log(`🔗 NLP.searchInVariations: Consolidating ${consecutiveMatches.length} consecutive matches of "${currentMatch.mainKey}" at positions ${startIndex}-${startIndex + totalWordCount - 1} into single ${totalWordCount}-word match: "${consolidatedWords}"`)
        
        consolidatedMatches.push({
          mainKey: currentMatch.mainKey,
          variation: consolidatedWords,
          wordIndex: startIndex,
          wordCount: totalWordCount
        })
      } else {
        consolidatedMatches.push(currentMatch)
      }
    }

    // ✅ Filtrar matches que son parte de productos más largos
    const filteredMatches: typeof consolidatedMatches = []
    
    for (const match of consolidatedMatches) {
      let isPartOfLongerProduct = false
      
      // Verificar si este match es parte de un producto más largo
      for (const otherMatch of consolidatedMatches) {
        if (match === otherMatch) continue
        
        // Si el otro match es más largo y cubre las mismas posiciones
        if (otherMatch.wordCount > match.wordCount) {
          const matchEndIndex = match.wordIndex + match.wordCount - 1
          const otherMatchEndIndex = otherMatch.wordIndex + otherMatch.wordCount - 1
          
          // Verificar si el match actual está contenido en el otro match
          if (match.wordIndex >= otherMatch.wordIndex && matchEndIndex <= otherMatchEndIndex) {
            isPartOfLongerProduct = true
            console.log(`⚠️ NLP.searchInVariations: "${match.mainKey}" (${match.wordCount} words) is part of longer product "${otherMatch.mainKey}" (${otherMatch.wordCount} words) - skipping shorter match`)
            break
          }
        }
      }
      
      if (!isPartOfLongerProduct) {
        filteredMatches.push(match)
      }
    }

    //  Detectar variaciones ambiguas (misma posición, múltiples productos diferentes)
    const positionGroups = new Map<number, typeof filteredMatches>()
    
    for (const match of filteredMatches) {
      const key = match.wordIndex
      if (!positionGroups.has(key)) {
        positionGroups.set(key, [])
      }
      positionGroups.get(key)!.push(match)
    }

    let finalMatches = [...filteredMatches]

    // Verificar si hay múltiples productos DIFERENTES en la misma posición
    for (const [position, matches] of positionGroups) {
      if (matches.length > 1) {
        const mainKeys = new Set(matches.map(m => m.mainKey))
        
        // Solo es ambiguo si son productos DIFERENTES
        if (mainKeys.size > 1) {
          console.log(`⚠️ NLP.searchInVariations: Ambiguous variation at position ${position}: "${matches[0].variation}" matches ${mainKeys.size} different products: [${Array.from(mainKeys).join(', ')}]`)
          
          // Crear un resultado especial que indica ambigüedad
          const ambiguousMatch = {
            mainKey: `ambiguous:[${Array.from(mainKeys).join('|')}]`,
            variation: matches[0].variation,
            wordIndex: position,
            wordCount: matches[0].wordCount
          }
          
          // Remover los matches individuales del array final
          finalMatches = finalMatches.filter(m => !matches.includes(m))
          
          // Agregar el match ambiguo
          finalMatches.push(ambiguousMatch)
        }
      }
    }

    // ✅ Procesar los matches finales
    for (const match of finalMatches) {
      const currentCount = counts.get(match.mainKey) || 0
      counts.set(match.mainKey, currentCount + 1)
      results.push({
        productName: `${match.mainKey} ${currentCount + 1}`,
        foundAs: match.mainKey,
        position: match.wordIndex,
        count: currentCount + 1,
        type: type
      })
    }

    return results
  }


identifyProd(text: string, phone: string): ProductResult[] {
    this.jsonContextFunction(phone, 2)
    const productResults = this.searchInVariations(text, this.productVariations, 'product')
    const conjunctionResults = this.searchInVariations(text, this.conjunctionWords, 'conjunction')
    const toppingsResults = this.searchInVariations(text, this.toppingsVariations, 'topping')
    const specificationsResults = this.searchInVariations(text, this.specificationsVariations, 'specification')
    const enumResults = this.searchInVariations(text, this.enumWords, 'enum')
    const showResults = this.searchInVariations(text, this.showWords, 'show')      
    const cartResults = this.searchInVariations(text, this.cartWords, 'cart')      
    const wipeResults = this.searchInVariations(text, this.wipeWords, 'wipe')
    const secondaryResults = this.searchInVariations(text, this.secondaryNames, 'secondary')
    const menuResults = this.searchInVariations(text, this.menuWords, 'menu')
    const existingResults = this.searchInVariations(text, this.existingWords, 'existing')
    const connectionResults = this.searchInVariations(text, this.connectionWords, 'connection')
    const affirmativeResults = this.searchInVariations(text, this.affirmativeWords, 'affirmative')
    const negativeResults = this.searchInVariations(text, this.negativeWords, 'negative')
    const wantedResults = this.searchInVariations(text, this.wantedWords, 'wanted')
    const sendOrderResults = this.searchInVariations(text, this.sendOrderWords, 'sendorder')
    const cancelOrderResults = this.searchInVariations(text, this.cancelOrderWords, 'cancelorder')
    const merchantResults = this.searchInVariations(text, this.merchantWords, 'merchant')
    const categoryResults = this.searchInVariations(text, this.categoryWords, 'category') 
    const peopleResults = this.searchInVariations(text, this.peopleWords, 'people')
    const allResults = [...productResults, ...conjunctionResults, ...toppingsResults, ...specificationsResults, ...enumResults, ...showResults, ...cartResults, ...wipeResults, ...secondaryResults, ...menuResults, ...existingResults, ...connectionResults, ...affirmativeResults, ...negativeResults, ...wantedResults, ...sendOrderResults, ...cancelOrderResults, ...merchantResults, ...categoryResults, ...peopleResults]
    
    // ✅ MODIFICADO: Pasar productVariations Y el texto original al constructor
    const gramarVerification = new GramarVerification(this.secondaryNames, this.productVariations, text)
    let allResultsVerified = gramarVerification.enumPeople(allResults)      // ← PRIMERO
   allResultsVerified = gramarVerification.connections(allResultsVerified)
    allResultsVerified = gramarVerification.products(allResultsVerified)
    allResultsVerified = gramarVerification.toppings(allResultsVerified)
    
    console.log(`Products found:`, productResults)
    console.log(`Conjunctions found:`, conjunctionResults)
    console.log(`Toppings found:`, toppingsResults)
    console.log(`Specifications found:`, specificationsResults)
    console.log(`Enums found:`, enumResults)
    console.log(`Show words found:`, showResults)     
    console.log(`Cart words found:`, cartResults)    
    console.log(`Wipe words found:`, wipeResults)
    console.log(`Menu words found:`, menuResults)
    console.log(`Existing words found:`, existingResults)
    console.log(`Connection words found:`, connectionResults)
    console.log(`Affirmative words found:`, affirmativeResults)
    console.log(`Negative words found:`, negativeResults)
    console.log(`Wanted words found:`, wantedResults)
    console.log(`SendOrder words found:`, sendOrderResults)
    console.log(`CancelOrder words found:`, cancelOrderResults)
    console.log(`Merchant words found:`, merchantResults)
    console.log(`Category words found:`, categoryResults) 
    console.log(`People words found:`, peopleResults)
    return allResultsVerified.sort((a, b) => a.position - b.position)
}
/**
 * Verifica si una palabra es una specification
 * @param word - Palabra a verificar
 * @returns true si la palabra existe en specificationsVariations
 */
public isSpecification(word: string): boolean {
  const lowerWord = word.toLowerCase().trim();
  
  for (const [mainKey, variations] of this.specificationsVariations) {
    for (const variation of variations) {
      if (variation.toLowerCase() === lowerWord) {
        console.log(`✅ NLP.isSpecification: "${word}" IS a specification (matches "${variation}" in group "${mainKey}")`);
        return true;
      }
    }
  }
  
  console.log(`❌ NLP.isSpecification: "${word}" is NOT a specification`);
  return false;
}
}