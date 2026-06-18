import api from "./axios";

import type { Address } from "../types/address";

export interface AddressRequest {
    fullName: string;
    mobileNumber: string;
    addressLine1: string;
    addressLine2: string;
    city: string;
    state: string;
    country: string;
    postalCode: string;
    isDefault: boolean;
}

export const getAddresses = async (
    accessToken: string
) => {

    const response =
        await api.get<Address[]>(
            "/addresses",
            {
                headers: {
                    Authorization:
                        `Bearer ${accessToken}`
                }
            }
        );

    return response.data;
};

export const createAddress = async (
    request: AddressRequest,
    accessToken: string
) => {

    const response =
        await api.post(
            "/addresses",
            request,
            {
                headers: {
                    Authorization:
                        `Bearer ${accessToken}`
                }
            }
        );

    return response.data;
};