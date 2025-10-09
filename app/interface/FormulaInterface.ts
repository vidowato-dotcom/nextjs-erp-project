import { MaterialInterface } from "./MaterialInterface"
import { ProductionInterface } from "./ProductionInterface"


export interface FormulaInterface {
    id: number
    qty: number
    unit: string
    material: MaterialInterface
    producion : ProductionInterface
}
