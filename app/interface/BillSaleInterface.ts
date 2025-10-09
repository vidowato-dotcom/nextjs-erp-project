import { UserInterface } from "./UserInterface"

export interface BillSaleInteface {
    id:number
    user : UserInterface
    inputMoney : number
    discount : number
    total : number
    status : string
    createAt : Date
}