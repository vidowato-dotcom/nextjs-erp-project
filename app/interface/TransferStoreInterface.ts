import { StoreInterface } from "./StoreInterface"
import { ProductionInterface } from "./ProductionInterface"


export interface TransferStoreInterface {
    id: number
    fromStore: StoreInterface
    toStore: StoreInterface
    production: ProductionInterface
    qty: number
    remark: string
    createAt: string
}