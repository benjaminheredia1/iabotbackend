// /src/core/nlp/dictionaries.ts
import { logger } from '../../utils/logger';

export class NLPDictionaries {
  public conjunctionWords: Map<string, Set<string>> = new Map();
  public existingWords: Map<string, Set<string>> = new Map();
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
    //
    this.initConjunctionWords();
    //
    this.initEnumWords();
    this.initShowWords();
    this.initCartWords();
    this.initWipeWords();
    //
    this.initMenuWords();
    this.initExistingWords();
    this.initConnectionWords();
    this.initAffirmativeWords();
    this.initNegativeWords();
    this.initWantedWords();
    this.initSendOrderWords();
    this.initCancelOrderWords();
    this.initMerchantWords();
  }


  private initCancelOrderWords(): void {
    this.cancelOrderWords.set('cancelar', new Set(['cancelar', 'cancela', 'cancelame', 'kancelar', 'kancela', 'cancelalo', 'cancélalo', 'cancelala', 'cancélala', 'cancelamelo', 'kancelamelo']));
    this.cancelOrderWords.set('vaciar', new Set(['vaciar', 'vaciame', 'vacía', 'vacia', 'vacíame', 'vacíalo']));
    this.cancelOrderWords.set('borrar todo', new Set(['borrar todo', 'borrarlo todo', 'borra todo']));
    this.cancelOrderWords.set('empezar de nuevo', new Set(['empezar de nuevo', 'comenzar de nuevo', 'reiniciar pedido', 'empecemos de nuevo']));
    this.cancelOrderWords.set('quitar todo', new Set(['quitar todo', 'quitarlo todo', 'quita todo', 'eliminar todo']));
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

  private initShowWords(): void {
    this.showWords.set('ver', new Set(['ver']));
    this.showWords.set('mostrar', new Set(['mostrar', 'muéstrame', 'muestrame', 'muestra']));
    this.showWords.set('dame', new Set(['dame']));
    this.showWords.set('enseñame', new Set(['enséñame', 'ensenname', 'ensenme', 'enséname', 'enseñame']));
    this.showWords.set('revisar', new Set(['revisar', 'revisa', 'revisame', 'revísame']));
    this.showWords.set('chequear', new Set(['chequear', 'chequeame', 'chequea', 'chequéame']));
    this.showWords.set('quiero ver', new Set(['quiero ver', 'kiero ver']));
    this.showWords.set('dime', new Set(['dime', 'dímelo']));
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
    this.wantedWords.set('agrega', new Set(['agrega', 'agregame', 'agregar', 'agregalo', 'agrégame', 'agrégalo']));
    this.wantedWords.set('añade', new Set(['añade', 'anade', 'añademe', 'anademe', 'añadir', 'anadir', 'añádeme']));
    this.wantedWords.set('ponme', new Set(['ponme', 'pon', 'ponle', 'ponmelo', 'póngame', 'pongame']));
    this.wantedWords.set('dame', new Set(['dame', 'deme', 'damelo', 'démelo']));
    this.wantedWords.set('tráeme', new Set(['tráeme', 'traeme', 'traiganme', 'traigame', 'traeме']));
    this.wantedWords.set('suma', new Set(['suma', 'sumame', 'sumar', 'súmame']));
    this.wantedWords.set('incluye', new Set(['incluye', 'incluir', 'incluyeme', 'inclúyeme']));
    this.wantedWords.set('me gustaría', new Set(['me gustaria', 'me gustaría', 'me gustaria']));
    this.wantedWords.set('pídeme', new Set(['pideme', 'pídeme', 'pedirme']));
    this.wantedWords.set('quiero pedir', new Set(['quiero pedir', 'kiero pedir']));
  }

  private initCartWords(): void {
    this.cartWords.set('carrito', new Set(['carrito']));
    this.cartWords.set('pedido', new Set(['pedido']));
    this.cartWords.set('carro', new Set(['carro']));
    this.cartWords.set('orden', new Set(['orden', 'ordenn']));
    this.cartWords.set('mi pedido', new Set(['mi pedido']));
    this.cartWords.set('mi carrito', new Set(['mi carrito']));
    this.cartWords.set('mi orden', new Set(['mi orden']));
  }


  private initEnumWords(): void {
    this.enumWords.set('1', new Set(['1', 'uno', 'un', 'una']));
    this.enumWords.set('2', new Set(['2', 'dos']));
    this.enumWords.set('3', new Set(['3', 'tres', 'trs']));
    this.enumWords.set('4', new Set(['4', 'cuatro']));
    this.enumWords.set('5', new Set(['5', 'cinco']));
    this.enumWords.set('6', new Set(['6', 'seis']));
    this.enumWords.set('7', new Set(['7', 'siete']));
    this.enumWords.set('8', new Set(['8', 'ocho']));
    this.enumWords.set('9', new Set(['9', 'nueve']));
    this.enumWords.set('10', new Set(['10', 'diez']));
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
    this.wipeWords.set('quitar', new Set(['quitar', 'quita', 'qita', 'kitame', 'quitame', 'quitalo', 'quítatelo', 'quitamelo', 'quítame']));
    this.wipeWords.set('saca', new Set(['saca', 'sacame', 'sakame', 'sacar', 'sacalo', 'sacamelo']));
    this.wipeWords.set('elimina', new Set(['elimina', 'eliminame', 'eliminar', 'eliminalo', 'eliminamelo']));
    this.wipeWords.set('borra', new Set(['borra', 'borrame', 'borrar', 'borralo', 'borramelo']));
    this.wipeWords.set('limpiar', new Set(['limpiame', 'limpiar', 'limpiate', 'limpiarlo', 'limpia']));
    this.wipeWords.set('remueve', new Set(['remueve', 'remover', 'remueveme', 'removeme', 'remuéveme']));
    this.wipeWords.set('bota', new Set(['bota', 'botame', 'botar', 'botalo', 'bótame', 'bótalo']));
    this.wipeWords.set('retira', new Set(['retira', 'retirame', 'retirar', 'retiralo', 'retírame', 'retíralo']));
    this.wipeWords.set('descarta', new Set(['descarta', 'descartame', 'descartar', 'descártame']));
    this.wipeWords.set('menos', new Set(['menos', 'meno']));
    this.wipeWords.set('no quiero', new Set(['no quiero', 'ya no quiero', 'no quiero más', 'no quiero mas', 'ya no']));
  }
}