import { ProductionInterface } from "./ProductionInterface"

export interface SalesTempInterface {
    id: number
    production: ProductionInterface
    qty: number
    price: number
    discount: number
    userId: number
}