import { ProductionInterface } from "./ProductionInterface"


export interface ProductionLogInterface {
    id: number
    production: ProductionInterface
    qty: number
    createAt: Date
    remark: string
}
