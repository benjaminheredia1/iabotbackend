// /src/core/nlp/dictionaries.ts
import { logger } from '../../utils/logger';

export class NLPDictionaries {
  public productVariations: Map<string, Set<string>> = new Map();
  public secondaryNames: Map<string, Set<string>> = new Map();
  public conjunctionWords: Map<string, Set<string>> = new Map();
  public toppingsVariations: Map<string, Set<string>> = new Map();
  public existingWords: Map<string, Set<string>> = new Map();
  public specificationsVariations: Map<string, Set<string>> = new Map();
  public enumWords: Map<string, Set<string>> = new Map();
  public showWords: Map<string, Set<string>> = new Map();
  public cartWords: Map<string, Set<string>> = new Map();
  public menuWords: Map<string, Set<string>> = new Map();
  public wipeWords: Map<string, Set<string>> = new Map();
  public connectionWords: Map<string, Set<string>> = new Map();
  public affirmativeWords: Map<string, Set<string>> = new Map();
  public negativeWords: Map<string, Set<string>> = new Map();
  public wantedWords: Map<string, Set<string>> = new Map();
  public sendOrderWords: Map<string, Set<string>> = new Map();
  public cancelOrderWords: Map<string, Set<string>> = new Map();
  public merchantWords: Map<string, Set<string>> = new Map();
  public categoryWords: Map<string, Set<string>> = new Map();
  public peopleWords: Map<string, Set<string>> = new Map();

  constructor() {
    this.initializeAll();
    logger.info('📚 Diccionarios NLP cargados con éxito.');
  }

  private initializeAll(): void {
    this.initProductVariations();
    this.initConjunctionWords();
    this.initPeopleWords();
    this.initToppingsVariations();
    this.initSpecificationsVariations();
    this.initEnumWords();
    this.initShowWords();
    this.initCartWords();
    this.initWipeWords();
    this.initSecondaryNames();
    this.initMenuWords();
    this.initExistingWords();
    this.initConnectionWords();
    this.initAffirmativeWords();
    this.initNegativeWords();
    this.initWantedWords();
    this.initSendOrderWords();
    this.initCancelOrderWords();
    this.initMerchantWords();
    this.initCategoryWords();
  }

  private initCategoryWords(): void {
    this.categoryWords.set('desayunos', new Set(['desayuno', 'desayunos', 'breakfast']));
    this.categoryWords.set('almuerzos', new Set(['almuerzo', 'almuerzos', 'lunch', 'comida', 'comidas']));
    this.categoryWords.set('bebidas', new Set(['bebida', 'bebidas', 'tomar', 'drink', 'drinks', 'refresco', 'refrescos']));
    this.categoryWords.set('postres', new Set(['postre', 'postres', 'dulce', 'dulces', 'dessert', 'desserts']));
    this.categoryWords.set('entradas', new Set(['entrada', 'entradas', 'aperitivo', 'aperitivos']));
    this.categoryWords.set('platos fuertes', new Set(['plato fuerte', 'platos fuertes', 'plato principal', 'platos principales']));
    this.categoryWords.set('ensaladas', new Set(['ensalada', 'ensaladas', 'salad', 'salads']));
    this.categoryWords.set('sopas', new Set(['sopa', 'sopas', 'soup', 'soups']));
    this.categoryWords.set('hamburguesas', new Set(['hamburguesa', 'hamburguesas', 'burger', 'burgers']));
    this.categoryWords.set('pizzas', new Set(['pizza', 'pizzas']));
    this.categoryWords.set('sandwiches', new Set(['sandwich', 'sandwiches', 'sándwich', 'sándwiches']));
    this.categoryWords.set('pollos', new Set(['pollo', 'pollos', 'chicken']));
    this.categoryWords.set('pastas', new Set(['pasta', 'pastas']));
    this.categoryWords.set('carnes', new Set(['carne', 'carnes', 'meat']));
    this.categoryWords.set('pescados', new Set(['pescado', 'pescados', 'fish']));
    this.categoryWords.set('mariscos', new Set(['marisco', 'mariscos', 'seafood']));
    this.categoryWords.set('vegetarianos', new Set(['vegetariano', 'vegetarianos', 'vegetarian', 'veggie']));
    this.categoryWords.set('veganos', new Set(['vegano', 'veganos', 'vegan']));
    this.categoryWords.set('especiales', new Set(['especial', 'especiales', 'special', 'specials']));
    this.categoryWords.set('combos', new Set(['combo', 'combos', 'promocion', 'promociones', 'promo', 'promos']));
  }

  private initCancelOrderWords(): void {
    this.cancelOrderWords.set('cancelar', new Set(['cancelar', 'cancela', 'cancelame', 'kancelar', 'kancela', 'cancelalo', 'cancélalo', 'cancelala', 'cancélala', 'cancelamelo', 'kancelamelo']));
  }

  private initExistingWords(): void {
    this.existingWords.set('hay', new Set(['hay', 'haay', 'hya', 'hayy', 'hyaay', 'hyy', 'ha', 'haaay', 'haey', 'hxy', 'gsy', 'hax', 'hby', 'haj', 'hgy', 'hiy', 'hayu', 'hagy', 'haqy', 'hatz', 'hayt', 'hfy', 'hahy', 'havy', 'hayp', 'hajy', 'haky', 'hany', 'hbey', 'huw', 'hady', 'hahy', 'havy', 'hry', 'haby', 'hany', 'haey', 'haay', 'haky']));
    this.existingWords.set('tienen', new Set(['tienen', 'tieenen', 'tienenn', 'tueben', 'tieden', 'tienwn', 'tiemen', 'tifnen', 'tineen', 'tienfn', 'tiehen', 'tiwnen', 'tiemdn', 'tiengn', 'tienzn', 'tienbn', 'tienem']));
    this.existingWords.set('tienes', new Set(['tienes', 'tieenes', 'tieness', 'tienses', 'tineas', 'tienws', 'tiwnes', 'tiemes', 'tiejes', 'tiennes', 'tienfs', 'tiemws', 'tienzs', 'tienbs', 'tienms']));
    this.existingWords.set('tiene', new Set(['tiene', 'tieene', 'tienee', 'tiwnwn', 'tiwnte', 'tiemne']));
    this.existingWords.set('existe', new Set(['existe', 'exsiste', 'exiiste', 'exieste', 'exiszte', 'exuste']));
    this.existingWords.set('existen', new Set(['existen', 'exisstenn', 'exissten']));
    this.existingWords.set('venden', new Set(['venden', 'vendenn']));
    this.existingWords.set('vende', new Set(['vende', 'vendee']));
    this.existingWords.set('vendes', new Set(['vendes', 'vendess']));
    this.existingWords.set('hay disponible', new Set(['disponible', 'dispomnible', 'disponibke', 'dispoinible', 'disponibloe', 'disponiblw', 'dispobible', 'disponibld', 'disponibls', 'dispknible', 'disponibpe', 'disponibla', 'disponiboe']));
    this.existingWords.set('manejan', new Set(['manejan', 'manejann', 'mannejan']));
    this.existingWords.set('maneja', new Set(['maneja', 'manejja', 'manneja']));
  }

  private initSendOrderWords(): void {
    this.sendOrderWords.set('confirmar', new Set(['confirmar', 'confirmame', 'confirma', 'konfirmar', 'comfirmar', 'confirmalo', 'konfirma', 'konfirmame', 'confirmamelo', 'comfirma', 'confimar', 'confrimar', 'konfirmalo']));
  }

  private initMerchantWords(): void {
    this.merchantWords.set('sucursal', new Set(['sucursal', 'sucursales', 'tienda', 'tiendas', 'local', 'locales', 'establecimiento', 'establecimientos', 'sede', 'sedes', 'punto', 'puntos', 'ubicacion', 'ubicaciones', 'donde', 'donde estan', 'donde quedan']));
  }

  private initProductVariations(): void {
    this.productVariations.set('desayuno', new Set(['desayuno', 'desayunos']));
    this.productVariations.set('combo', new Set(['combo', 'combos']));
    this.productVariations.set('huevos', new Set(['huevos', 'huevo']));
    this.productVariations.set('pan', new Set(['pan', 'panes']));
    this.productVariations.set('pan sirio', new Set(['sirio', 'sirios']));
    this.productVariations.set('croque', new Set(['croque', 'croques']));
    this.productVariations.set('croissant', new Set(['croissant', 'croissants']));
    this.productVariations.set('quiche', new Set(['quiche', 'quiches']));
    this.productVariations.set('sonso', new Set(['sonso', 'sonsos']));
    this.productVariations.set('panqueques', new Set(['panqueques', 'panqueque']));
    this.productVariations.set('tostada', new Set(['tostada', 'tostadas']));
    this.productVariations.set('torre', new Set(['torre', 'tores']));
    this.productVariations.set('ensalada', new Set(['ensalada', 'ensaladas']));
    this.productVariations.set('trio', new Set(['trio', 'trios']));
    this.productVariations.set('cuscuz', new Set(['cuscuz', 'cuscus']));
    this.productVariations.set('escondidinho', new Set(['escondidinho', 'escondidino', 'escondinho', 'escondino']));
    this.productVariations.set('arroz internacional', new Set(['arroz', 'arros', 'internacional']));
    this.productVariations.set('tacos lupe', new Set(['tacos', 'taco', 'lupe', 'lupes']));
    this.productVariations.set('galinhada', new Set(['galinhada', 'galina', 'galinhas', 'galinas']));
    this.productVariations.set('torta', new Set(['torta', 'tortas']));
    this.productVariations.set('pastel', new Set(['pastel', 'pasteles', 'pastels']));
    this.productVariations.set('caipirinha', new Set(['caipirinha', 'caipirinhas']));
    this.productVariations.set('aperol', new Set(['aperol', 'aperoles', 'aprol', 'aperols']));
    this.productVariations.set('mojito', new Set(['mojito', 'mojitos']));
    this.productVariations.set('mimosa', new Set(['mimosa', 'mimosas']));
    this.productVariations.set('piña colada', new Set(['piña', 'piñas', 'colada', 'coladas', 'pina', 'pinas']));
    this.productVariations.set('falso', new Set(['falso', 'falsos']));
    this.productVariations.set('jugo', new Set(['suco', 'sucos', 'jugo', 'jugos']));
    this.productVariations.set('limonada', new Set(['limonada', 'limonadas']));
    this.productVariations.set('agua', new Set(['agua', 'aguas']));
    this.productVariations.set('fanta', new Set(['fanta', 'fantas']));
    this.productVariations.set('sprite', new Set(['sprite', 'sprites']));
    this.productVariations.set('coca cola', new Set(['coca', 'cocas', 'cola', 'colas', 'cocacola', 'cocacolas']));
  }

  private initSecondaryNames(): void {
    this.secondaryNames.set('guarana', new Set(['guarana', 'guaranas']));
  }

  private initShowWords(): void {
    this.showWords.set('ver', new Set(['ver']));
    this.showWords.set('mostrar', new Set(['mostrar']));
    this.showWords.set('dame', new Set(['dame']));
  }

  private initConnectionWords(): void {
    this.connectionWords.set('con', new Set(['con', 'cons', 'konn', 'kon', 'conn']));
    this.connectionWords.set('mas', new Set(['mas', 'más', 'mass', 'maas']));
    this.connectionWords.set('+', new Set(['mas', 'más', 'mass', 'maas', '+']));
    this.connectionWords.set('de', new Set(['de']));
  }

  private initMenuWords(): void {
    this.menuWords.set('menu', new Set(['menu', 'menú', 'pedir', 'pedime', 'pedirme', 'pedido']));
    this.menuWords.set('carta', new Set(['carta']));
  }

  private initAffirmativeWords(): void {
    this.affirmativeWords.set('ya', new Set(['ya', 'yaa', 'yha', 'ia']));
    this.affirmativeWords.set('si', new Set(['si', 'sí', 'sii', 'siii', 'sy', 'siy', 'sih', 'ok', 'oka', 'okay', 'okei', 'okey']));
    this.affirmativeWords.set('bueno', new Set(['bueno', 'buenoo', 'bn']));
    this.affirmativeWords.set('dale', new Set(['dale', 'dalee', 'daleee']));
    this.affirmativeWords.set('claro', new Set(['claro', 'claaro']));
    this.affirmativeWords.set('correcto', new Set(['correcto', 'correctoo']));
    this.affirmativeWords.set('afirmativo', new Set(['afirmativo', 'afirmativoo']));
    this.affirmativeWords.set('por supuesto', new Set(['por supuesto', 'porsupuesto', 'por supesto', 'porsupesto']));
    this.affirmativeWords.set('obvio', new Set(['obvio', 'obvioo']));
  }

  private initNegativeWords(): void {
    this.negativeWords.set('no', new Set(['no', 'noo', 'nooo', 'nno']));
    this.negativeWords.set('nada', new Set(['nada', 'nadaa', 'nadita']));
    this.negativeWords.set('ninguno', new Set(['ninguno', 'ninguna', 'ningun']));
    this.negativeWords.set('tampoco', new Set(['tampoco', 'tanpoco']));
  }

  private initWantedWords(): void {
    this.wantedWords.set('quiero', new Set(['quiero', 'kiero', 'kero', 'quero']));
    this.wantedWords.set('quieres', new Set(['quieres', 'kieres', 'keres']));
    this.wantedWords.set('deseo', new Set(['deseo', 'deseoo']));
    this.wantedWords.set('quisiera', new Set(['quisiera', 'kisiera']));
    this.wantedWords.set('necesito', new Set(['necesito', 'nesesito', 'nececito']));
  }

  private initCartWords(): void {
    this.cartWords.set('carrito', new Set(['carrito']));
    this.cartWords.set('pedido', new Set(['pedido']));
    this.cartWords.set('carro', new Set(['carro']));
  }

  private initToppingsVariations(): void {
    this.toppingsVariations.set('personas', new Set(['personas', 'persona']));
    this.toppingsVariations.set('si', new Set(['si']));
  }

  private initPeopleWords(): void {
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

  private initSpecificationsVariations(): void {
    this.specificationsVariations.set('crapesse', new Set(['crapece', 'crapesse', 'crapeci', 'crapecis']));
    this.specificationsVariations.set('jamon serrano', new Set(['jamon', 'serrano', 'jamon serrano']));
    this.specificationsVariations.set('napolitana', new Set(['napolitana', 'napolitanas']));
    this.specificationsVariations.set('clasica', new Set(['clasica', 'clasicas']));
    this.specificationsVariations.set('300ml', new Set(['300', '300ml', 'pequeña', 'pequena', 'pequeño']));
    this.specificationsVariations.set('600ml', new Set(['600', '600ml', 'seiscientos', 'seisientos']));
    this.specificationsVariations.set('2lt', new Set(['2lt', 'litros', 'litro', '2l']));
  }

  private initEnumWords(): void {
    this.enumWords.set('1', new Set(['1', 'uno']));
    this.enumWords.set('2', new Set(['2', 'dos']));
    this.enumWords.set('3', new Set(['3', 'tres', 'trs']));
    this.enumWords.set('4', new Set(['4', 'cuatro']));
    this.enumWords.set('5', new Set(['cinco']));
    this.enumWords.set('6', new Set(['seis']));
  }

  private initConjunctionWords(): void {
    this.conjunctionWords.set('para', new Set(['para']));
    this.conjunctionWords.set('el', new Set(['el']));
    this.conjunctionWords.set('+', new Set(['+']));
    this.conjunctionWords.set('la', new Set(['la']));
    this.conjunctionWords.set('un', new Set(['un', 'una']));
    this.conjunctionWords.set('y', new Set(['y']));
    this.conjunctionWords.set('o', new Set(['o']));
  }

  private initWipeWords(): void {
    this.wipeWords.set('quitar', new Set(['quitar', 'quita', 'qita', 'kitame', 'quitame']));
    this.wipeWords.set('saca', new Set(['saca', 'sacame', 'sakame', 'sacar', 'sacalo']));
    this.wipeWords.set('elimina', new Set(['elimina', 'eliminame', 'eliminar']));
    this.wipeWords.set('borra', new Set(['borra', 'borrame', 'borrar']));
    this.wipeWords.set('limpiar', new Set(['limpiame', 'limpiar', 'limpiate', 'limpiarlo']));
  }
}