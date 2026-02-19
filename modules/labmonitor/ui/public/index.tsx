import { HeroUIProvider, Image, Navbar, NavbarBrand } from "@heroui/react";
import ReactDOM from "react-dom/client";

import uptilogo from "./assets/uptilogo.png";
import selogo from "./assets/selogo.png"
import ictlogo from "./assets/ictlogo.png"

function App() {
    return (
        <HeroUIProvider>
            <Navbar maxWidth="full" classNames={{
                base: "bg-purple-400 p-0 h-24",
                wrapper: "p-0 m-3 max-w-full",
                content: "p-0 m-0"
            }}>
                <NavbarBrand className="gap-1">
                    <Image className="h-20 p-1 bg-white  border-2 border-white" src={uptilogo} alt="UPTI Logo" />
                    <Image className="h-20 p-1 bg-white  border-2 border-white" src={ictlogo} alt="ICT Logo" />
                    <Image className="h-20 p-1 bg-white  border-2 border-white" src={selogo} alt="SE Logo" />
                </NavbarBrand>
            </Navbar>
            <div>
                <h1>Labmonitor Public Client</h1>
            </div>
        </HeroUIProvider>
    );
}


const root = document.getElementById("root");
ReactDOM.createRoot(root!).render(<App />);
