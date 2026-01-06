// /src/interfaces.ts

export interface ProductResult {
  productName: string
  foundAs: string
  position: number
  count: number
  type?: string
}

export interface ContextualPhrase {
  type: string
  conjunction: string
  product: string
  phrase: string
  distance: number
  position: number
  conjunctionPosition: number
  productPosition: number
  createdAt: string
  ruleApplied: string
  isValid: boolean
  toppings?: Array<{
    name: string
    foundAs: string
    position: number
  }>
  specifications?: Array<{
    name: string
    foundAs: string
    position: number
  }>
}

export interface RuleResult {
  phrases: ContextualPhrase[]
  rulesApplied: string[]
  showCart?: boolean
  wipeCart?: boolean
  showMenu?: boolean
  existingQuery?: boolean
  queriedProduct?: string
  specificationQuery?: boolean
  queriedSpecification?: string
  deleteProduct?: boolean
  productToDelete?: string
  specificationsToMatch?: string[]
  productNameCompletion?: boolean
  completionProduct?: string
  sendOrder?: boolean
  cancelOrder?: boolean
  showMerchantInfo?: boolean
  categoryQuery?: boolean
  queriedCategory?: string
}

export interface ConversationData {
  phoneNumber: string
  createdAt: string
  lastInteraction: string
  history: MessageHistory[]
  blocked: boolean
  cartContext?: CartContext
}

export interface MessageHistory {
  timestamp: string
  message: string
  type: 'text' | 'audio' | 'location'
  direction: 'incoming' | 'outgoing'
}

export interface CartContext {
  products: Array<{
    name: string
    sentencePosition: number
    foundAs: string
    count: number
  }>
  conjunctions: Array<{
    name: string
    sentencePosition: number
    foundAs: string
    count: number
  }>
  toppings: Array<{
    name: string
    sentencePosition: number
    foundAs: string
    count: number
  }>
  specifications: Array<{
    name: string
    sentencePosition: number
    foundAs: string
    count: number
  }>
  contextual: ContextualPhrase[]
  processedProducts: Array<{
    toppingRequirements: any[]
    availableToppings: any[]
    product: string
    toppings: string[]
    phrase: string
    isComplete: boolean
  }>
  confirmedOrderId?: string
}

export interface ConversationContext {
  phone: string
  cartContext: CartContext
  createdAt: string
  lastActivity: string
}

export interface Category {
  id: string
  name: string
  products: Product[]
}

export interface Product {
  id: string
  name: string
  price: number
  sku: string
  status?: string
  offerDays?: number[]
  channels?: string[]
  toppings: Topping[]
}

export interface Topping {
  id: string
  name: string
  min: number
  max: number
  subtoppings: Subtopping[]
}

export interface Subtopping {
  id: string
  name: string
  sku: string
  price: number
}