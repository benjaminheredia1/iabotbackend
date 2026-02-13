// /src/ruleTypes.ts

export enum RuleType {
  PRODUCT_PROXIMITY = 'product_proximity',
  ENUM_MULTIPLICATION = 'enum_multiplication',
  TOPPING_DISTRIBUTION = 'topping_distribution',
  PRODUCT_NAME_COMPLETION = 'product_name_completion'
}

export interface RuleConfig {
  enabled: boolean
  priority: number
  description: string
}

export type RulesConfiguration = {
  [key in RuleType]: RuleConfig
}