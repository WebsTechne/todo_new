import "./index.css";
import { createRoot } from "react-dom/client";
import { StrictMode } from "react";
import { ThemeProvider } from "./components/theme-provider.tsx";
import { Toaster } from "./components/ui/sonner.tsx";
import { BrowserRouter } from "react-router-dom";
import App from "./App.tsx";

createRoot(document.getElementById("root")!).render(
    <ThemeProvider>
        <BrowserRouter>
            <StrictMode>
                <App />
                <Toaster
                    /* richColors */ position="top-right"
                    toastOptions={{ classNames: { toast: "font-work-sans" } }}
                />
            </StrictMode>
        </BrowserRouter>
    </ThemeProvider>,
);
