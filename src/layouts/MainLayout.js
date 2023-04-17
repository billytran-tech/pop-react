import { Navbar } from "../components";

export default function MainLayout({ children }) {
    return (
        <>
            <Navbar />
            {children}
        </>
    );
}
