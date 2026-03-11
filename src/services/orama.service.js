"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OramaMenuService = void 0;
var orama_1 = require("@orama/orama");
var fs = __importStar(require("fs"));
var path = __importStar(require("path"));
var logger_1 = require("../utils/logger");
var OramaMenuService = /** @class */ (function () {
    function OramaMenuService() {
        // Map para guardar instancias de Orama indexadas por locationId (y opcionalmente clientId).
        // Por ejemplo: 'c1_l14' -> Orama instance
        this.instances = new Map();
        // Al inicializar el servicio podemos pre-cargar los json existentes
        this.loadAllMenus();
    }
    /**
     * Escanea el directorio de contextos y carga todos los menús persistidos.
     */
    OramaMenuService.prototype.loadAllMenus = function () {
        var contextsDir = path.join(process.cwd(), 'data', 'contexts');
        if (!fs.existsSync(contextsDir))
            return;
        var files = fs.readdirSync(contextsDir);
        var menuFiles = files.filter(function (f) { return f.startsWith('menu_') && f.endsWith('.json'); });
        for (var _i = 0, menuFiles_1 = menuFiles; _i < menuFiles_1.length; _i++) {
            var file = menuFiles_1[_i];
            // Extraemos identificadores. ej: menu_c1_l14.json -> c1_l14
            var match = file.match(/menu_(.+)\.json/);
            if (match && match[1]) {
                var key = match[1];
                var filePath = path.join(contextsDir, file);
                try {
                    var rawData = fs.readFileSync(filePath, 'utf-8');
                    var menuData = JSON.parse(rawData);
                    this.buildIndexForLocation(key, menuData);
                }
                catch (error) {
                    logger_1.logger.error("[Orama] Error cargando el men\u00FA ".concat(file, ":"), error);
                }
            }
        }
    };
    /**
     * Crea o reconstruye el índice de Orama para un menú específico y lo guarda en caché.
     * Se debe llamar también desde el WebhookController cuando se actualiza un menú.
     */
    OramaMenuService.prototype.buildIndexForLocation = function (key, menuData) {
        return __awaiter(this, void 0, void 0, function () {
            var db, categoriesToScan, _i, categoriesToScan_1, cat, _a, _b, prod, _c, _d, top_1, subItems, _e, subItems_1, sub, err_1;
            return __generator(this, function (_f) {
                switch (_f.label) {
                    case 0:
                        _f.trys.push([0, 17, , 18]);
                        logger_1.logger.info("[Orama] Construyendo \u00EDndice para el men\u00FA: ".concat(key));
                        return [4 /*yield*/, (0, orama_1.create)({
                                schema: {
                                    id: 'string',
                                    name: 'string',
                                    type: 'string', // 'product', 'topping', 'category'
                                    price: 'number',
                                    description: 'string',
                                }
                            })];
                    case 1:
                        db = _f.sent();
                        categoriesToScan = [];
                        if (Array.isArray(menuData.categories)) {
                            categoriesToScan = menuData.categories;
                        }
                        else if (Array.isArray(menuData.menu)) {
                            categoriesToScan = menuData.menu;
                        }
                        else if (menuData.menu && Array.isArray(menuData.menu.categories)) {
                            categoriesToScan = menuData.menu.categories;
                        }
                        if (!Array.isArray(categoriesToScan)) return [3 /*break*/, 16];
                        _i = 0, categoriesToScan_1 = categoriesToScan;
                        _f.label = 2;
                    case 2:
                        if (!(_i < categoriesToScan_1.length)) return [3 /*break*/, 16];
                        cat = categoriesToScan_1[_i];
                        // Insertamos la categoría como entidad reconocible
                        return [4 /*yield*/, (0, orama_1.insert)(db, {
                                id: cat.id ? String(cat.id) : "cat_".concat(Date.now()),
                                name: cat.name || '',
                                type: 'category',
                                price: 0,
                                description: '',
                            })];
                    case 3:
                        // Insertamos la categoría como entidad reconocible
                        _f.sent();
                        if (!(cat.products && Array.isArray(cat.products))) return [3 /*break*/, 15];
                        _a = 0, _b = cat.products;
                        _f.label = 4;
                    case 4:
                        if (!(_a < _b.length)) return [3 /*break*/, 15];
                        prod = _b[_a];
                        // Insertamos el producto principal
                        return [4 /*yield*/, (0, orama_1.insert)(db, {
                                id: String(prod.id),
                                name: prod.name || '',
                                type: 'product',
                                price: prod.price || 0,
                                description: prod.description || '',
                            })];
                    case 5:
                        // Insertamos el producto principal
                        _f.sent();
                        if (!(prod.toppings && Array.isArray(prod.toppings))) return [3 /*break*/, 14];
                        _c = 0, _d = prod.toppings;
                        _f.label = 6;
                    case 6:
                        if (!(_c < _d.length)) return [3 /*break*/, 14];
                        top_1 = _d[_c];
                        subItems = top_1.subToppings || top_1.subtoppings || top_1.options || [];
                        if (!(Array.isArray(subItems) && subItems.length > 0)) return [3 /*break*/, 11];
                        _e = 0, subItems_1 = subItems;
                        _f.label = 7;
                    case 7:
                        if (!(_e < subItems_1.length)) return [3 /*break*/, 10];
                        sub = subItems_1[_e];
                        return [4 /*yield*/, (0, orama_1.insert)(db, {
                                id: String(sub.id || "sub_".concat(Date.now(), "_").concat(Math.random())),
                                name: sub.name || '',
                                type: 'topping',
                                price: sub.price || 0,
                                description: '',
                            })];
                    case 8:
                        _f.sent();
                        _f.label = 9;
                    case 9:
                        _e++;
                        return [3 /*break*/, 7];
                    case 10: return [3 /*break*/, 13];
                    case 11:
                        if (!(top_1.name && top_1.name.toLowerCase() !== "extra" && top_1.name.toLowerCase() !== "opciones")) return [3 /*break*/, 13];
                        return [4 /*yield*/, (0, orama_1.insert)(db, {
                                id: String(top_1.id || "top_".concat(Date.now())),
                                name: top_1.name || '',
                                type: 'topping',
                                price: top_1.price || 0,
                                description: '',
                            })];
                    case 12:
                        _f.sent();
                        _f.label = 13;
                    case 13:
                        _c++;
                        return [3 /*break*/, 6];
                    case 14:
                        _a++;
                        return [3 /*break*/, 4];
                    case 15:
                        _i++;
                        return [3 /*break*/, 2];
                    case 16:
                        // Guardar la instancia compilada en nuestro diccionario Map
                        this.instances.set(key, db);
                        logger_1.logger.info("[Orama] \u00CDndice de memoria listo para ".concat(key, "."));
                        return [3 /*break*/, 18];
                    case 17:
                        err_1 = _f.sent();
                        logger_1.logger.error("[Orama] Fallo construyendo el \u00EDndice para ".concat(key, ":"), err_1);
                        return [3 /*break*/, 18];
                    case 18: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Busca un término hablado dentro del menú específico de un local.
     */
    OramaMenuService.prototype.searchInMenu = function (key_1, term_1) {
        return __awaiter(this, arguments, void 0, function (key, term, disableLog) {
            var db, firstKey, toleranceLevel, results, hit;
            if (disableLog === void 0) { disableLog = false; }
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        db = this.instances.get(key);
                        // Fallback: si no encuentra la key solicitada, intenta usar la primera que encuentre.
                        if (!db && this.instances.size > 0) {
                            firstKey = this.instances.keys().next().value;
                            if (firstKey) {
                                if (!disableLog)
                                    logger_1.logger.warn("[Orama] No se encontr\u00F3 \u00EDndice para key: ".concat(key, ". Cayendo a: ").concat(firstKey));
                                db = this.instances.get(firstKey);
                            }
                        }
                        if (!db) {
                            if (!disableLog)
                                logger_1.logger.warn("[Orama] No se encontr\u00F3 \u00EDndice para key: ".concat(key, ". \u00BFEl t\u00F3tem envi\u00F3 el men\u00FA?"));
                            return [2 /*return*/, null];
                        }
                        toleranceLevel = term.length <= 4 ? 0 : term.length <= 7 ? 1 : 2;
                        return [4 /*yield*/, (0, orama_1.search)(db, {
                                term: term,
                                tolerance: toleranceLevel,
                                limit: 1, // Solo queremos la coincidencia más probable
                                properties: ['name'] // Quitamos description para evitar falsos positivos con palabras de conectores o intenciones
                            })];
                    case 1:
                        results = _a.sent();
                        if (results.hits.length > 0) {
                            hit = results.hits[0];
                            // Incrementamos el score mínimo para evitar coincidencias pobres
                            if (hit.score > 1.5) {
                                return [2 /*return*/, {
                                        id: hit.document.id,
                                        name: hit.document.name,
                                        type: hit.document.type,
                                        price: hit.document.price,
                                        score: hit.score
                                    }];
                            }
                        }
                        return [2 /*return*/, null];
                }
            });
        });
    };
    return OramaMenuService;
}());
exports.OramaMenuService = OramaMenuService;
