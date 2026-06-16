# opencommerce-frontend

React + TypeScript + Vite frontend for OpenCommerce.

## Login Flow

`LoginPage` is responsible for:

- Email input
- Password input
- Login button click

`authApi.ts` is responsible for:

- Calling the backend authentication API

`AuthContext` is responsible for:

- Authentication state
- Token storage
- Logout

## Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```
