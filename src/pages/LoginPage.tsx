import { useState } from "react";

import { useAuth } from "../context/AuthContext";
import { login as loginApi } from "../api/authApi";

function LoginPage() {

    const [email, setEmail] = useState("");

    const [password, setPassword] = useState("");

    const auth = useAuth();

    const handleLogin = async () => {

        try {

            const response =
                await loginApi({
                    email,
                    password,
                });

            auth.login(
                response.accessToken
            );

            localStorage.setItem(
                "refreshToken",
                response.refreshToken
            );

            console.log(
                "Login Success"
            );

        } catch (error) {

            console.error(error);

        }
    };

    return (
        <div>

            <h1>OpenCommerce LoginPage</h1>

            <div>

                <label>Email</label>

                <br />

                <input
                    type="email"
                    value={email}
                    onChange={(event) =>
                        setEmail(
                            event.target.value
                        )
                    }
                />

            </div>

            <br />

            <div>

                <label>Password</label>

                <br />

                <input
                    type="password"
                    value={password}
                    onChange={(event) =>
                        setPassword(
                            event.target.value
                        )
                    }
                />

            </div>

            <br />

            <button
                onClick={handleLogin}
            >
                Login
            </button>

        </div>
    );
}

export default LoginPage;