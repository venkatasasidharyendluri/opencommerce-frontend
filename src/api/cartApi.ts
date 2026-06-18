import api from "./axios";

import type {AddCartItemRequest, CartResponse}
from "../types/cart";

export const addToCart = async(request : AddCartItemRequest, accessToken : string) => {

    const response = await api.post("/cart", request, {
        headers: {
            Authorization: `Bearer ${accessToken}`
        }
    });

    return response.data;
};

export const getCart = async(accessToken : string) => {

    const response = await api.get < CartResponse > ("/cart", {
        headers: {
            Authorization: `Bearer ${accessToken}`
        }
    });

    return response.data;
};
export const updateCartItem = async(itemUuid : string, quantity : number, accessToken : string) => {

    const response = await api.put(`/cart/${itemUuid}`, {
        quantity
    }, {
        headers: {
            Authorization: `Bearer ${accessToken}`
        }
    });

    return response.data;
};

export const removeCartItem = async(itemUuid : string, accessToken : string) => {

    const response = await api.delete(`/cart/${itemUuid}`, {
        headers: {
            Authorization: `Bearer ${accessToken}`
        }
    });

    return response.data;
};