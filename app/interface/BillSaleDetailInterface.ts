import { BillSaleInteface } from "./BillSaleInterface"
import { ProductionInterface } from "./ProductionInterface"

export interface BillSaleDetailInterface{
    id : number
    billSale : BillSaleInteface
    production : ProductionInterface
    qty : number
    price : number
}