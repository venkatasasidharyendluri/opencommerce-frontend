import { BrowserRouter, Route, Routes } from "react-router-dom";
import LoginPage from "../pages/LoginPage";
import HomePage from "../pages/HomePage";

function AppRouter(){
    return(
        <BrowserRouter>
            <Routes>
                <Route path="/"element={<HomePage />}/>
                <Route path ="/login" element={<LoginPage/>} />
            </Routes>
        </BrowserRouter>
    );
}
export default AppRouter;