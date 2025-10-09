import { ProductionInterface } from "./ProductionInterface"

export interface ProductionLossInterface {
    id: number
    production: ProductionInterface
    remark: string
    qty: number
    createAt: Date

}