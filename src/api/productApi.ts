import api from "./axios";
import type {Product}
from "../types/product";

export const getProducts = async() => {

    const response = await api.get < Product[] > ("/products");

    return response.data;
};

export const getProduct = async(uuid : string) => {

    const response = await api.get < Product > (`/products/${uuid}`);

    return response.data;
};