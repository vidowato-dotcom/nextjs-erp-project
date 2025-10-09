import { StoreInterface } from "./StoreInterface"
import { ProductionInterface } from "./ProductionInterface"

export interface StoreImportInterface {
    id: number
    store: StoreInterface
    production: ProductionInterface
    qty: number
    remark: string
    importDate: Date
}