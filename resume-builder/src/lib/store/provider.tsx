"use client";

import { useState } from "react";
import { Provider } from "react-redux";
import { store } from "./app.store";

export default function StoreProvider({ children }: { children: React.ReactNode }) {
    const [makeStore] = useState(store);

    return <Provider store={makeStore}>{children}</Provider>;
}