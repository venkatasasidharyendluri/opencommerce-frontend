import api from "./axios";

export const placeOrder = async (
    addressUuid: string,
    accessToken: string
) => {

    const response =
        await api.post(
            "/orders",
            {
                addressUuid
            },
            {
                headers: {
                    Authorization:
                        `Bearer ${accessToken}`
                }
            }
        );

    return response.data;
};


export const getOrders = async (
    accessToken: string
) => {

    const response =
        await api.get(
            "/orders",
            {
                headers: {
                    Authorization:
                        `Bearer ${accessToken}`
                }
            }
        );

    return response.data;
};
export const getOrder = async (
    orderUuid: string,
    accessToken: string
) => {

    const response =
        await api.get(
            `/orders/${orderUuid}`,
            {
                headers: {
                    Authorization:
                        `Bearer ${accessToken}`
                }
            }
        );

    return response.data;
};
export const cancelOrder = async (
    orderUuid: string,
    accessToken: string
) => {

    const response =
        await api.patch(
            `/orders/${orderUuid}/cancel`,
            {},
            {
                headers: {
                    Authorization:
                        `Bearer ${accessToken}`
                }
            }
        );

    return response.data;
};