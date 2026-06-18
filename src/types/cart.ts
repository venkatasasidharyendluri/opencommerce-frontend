export interface AddCartItemRequest {
    productUuid : string;
    productName : string;
    productImage : string;
    productPrice : number;
    quantity : number;
}

export interface CartItem {
    uuid : string;
    productUuid : string;
    productName : string;
    productImage : string;
    productPrice : number;
    quantity : number;
    subTotal : number;
}

export interface CartResponse {
    uuid : string;
    userUuid : string;
    items : CartItem[];
}